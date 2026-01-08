import prisma from '../src/lib/prisma'

function getBigrams(str: string): Set<string> {
    const bigrams = new Set<string>();
    const words = str.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2);
    for (let i = 0; i < words.length - 1; i++) {
        bigrams.add(`${words[i]} ${words[i + 1]}`);
    }
    return bigrams;
}

function jaccard(a: Set<string>, b: Set<string>): number {
    if (a.size === 0 || b.size === 0) return 0;
    const intersection = new Set([...a].filter(x => b.has(x)));
    const union = new Set([...a, ...b]);
    return intersection.size / union.size;
}

async function run() {
    console.log('🔄 Starting Repetition Detector (Silent Mode)...');

    // 1. Fetch Candidates (Last 200 events)
    // EXCLUSION: Only CAPTURE, Only User. No STRATEGY/DERIVED.
    const events = await prisma.event.findMany({
        where: {
            type: 'CAPTURE',
            actor: 'user',
            // Hard logic: Exclude anything that might be 'STRATEGY' if we used that type
            // But strict MVP says only process CAPTURE.
        },
        orderBy: { timestamp: 'desc' },
        take: 200
    });

    console.log(`📊 Scanned ${events.length} user events.`);

    // 2. Pairwise Clustering (Naive O(N^2) but fine for N=200)
    const clusters: string[][] = [];
    const visited = new Set<string>();

    for (let i = 0; i < events.length; i++) {
        if (visited.has(events[i].id)) continue;

        const payloadA: any = events[i].payload;
        if (!payloadA.text) continue;

        // Double check Hard Exclusion for Strategy Mode inputs (tagged in payload)
        if (payloadA.mode === 'strategy') {
            continue; // IGNORE STRATEGY INPUTS
        }

        const bigramsA = getBigrams(payloadA.text);
        if (bigramsA.size < 2) continue; // Skip very short phrases

        const cluster = [events[i].id];

        for (let j = i + 1; j < events.length; j++) {
            if (visited.has(events[j].id)) continue;

            const payloadB: any = events[j].payload;
            if (!payloadB.text) continue;
            if (payloadB.mode === 'strategy') continue; // IGNORE

            const bigramsB = getBigrams(payloadB.text);
            const sim = jaccard(bigramsA, bigramsB);

            if (sim > 0.1) { // Log potential matches for debug
                console.log(`      Comparing: "${payloadA.text.substr(0, 20)}..." vs "${payloadB.text.substr(0, 20)}..." -> Sim: ${sim.toFixed(2)}`);
            }

            if (sim > 0.3) { // Threshold: 30% overlap (relaxed for MVP test)
                cluster.push(events[j].id);
            }
        }

        if (cluster.length >= 3) {
            clusters.push(cluster);
            cluster.forEach(id => visited.add(id));
        }
    }

    // 3. Signal Generation
    console.log(`👀 Found ${clusters.length} potential patterns.`);

    for (const cluster of clusters) {
        console.log(`   🔁 Repetition Signal Candidate (Count: ${cluster.length})`);

        // Check if signal exists for these events? 
        // For MVP 4.0, we just create the signal to prove we can.
        // In prod, we'd dedupe against existing SignalEvidence.

        // Create Signal
        const signal = await prisma.signal.create({
            data: {
                type: 'REPETITION',
                confidence: 0.8,
                contextId: null
            }
        });

        // Link Evidence
        for (const eventId of cluster) {
            await prisma.signalEvidence.create({
                data: {
                    signalId: signal.id,
                    eventId: eventId
                }
            });
        }
        console.log(`      ✅ Created Signal: ${signal.id}`);
    }
}

run()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
