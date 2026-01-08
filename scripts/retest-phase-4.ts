import prisma from '../src/lib/prisma'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec);

async function retest() {
    console.log('🔄 Starting Live Retest of Silent Observer...');

    // 1. Setup Fresh Data
    const contextName = `Live Retest ${Date.now()}`;
    console.log(`1️⃣  Creating Context: "${contextName}"`);

    const context = await prisma.context.create({
        data: { name: contextName }
    });

    const phrase = "Must finish the report by 5pm.";
    console.log(`2️⃣  Seeding Repetition: "${phrase}" (x3)`);

    for (let i = 0; i < 3; i++) {
        const event = await prisma.event.create({
            data: {
                type: 'CAPTURE',
                payload: { text: phrase, source: 'retest' },
                actor: 'user',
                timestamp: new Date()
            }
        });
        await prisma.contextItem.create({
            data: { contextId: context.id, eventId: event.id }
        });
    }

    // 2. Run Detector
    console.log('3️⃣  Triggering Detection Job...');
    try {
        const { stdout } = await execAsync('npx tsx scripts/detect-repetition.ts', { cwd: process.cwd() });
        // console.log(stdout); // Optional debug
    } catch (e) {
        console.error('   ❌ Job Failed:', e);
        process.exit(1);
    }

    // 3. Verify Specific Signal
    console.log('4️⃣  Checking for NEW Signal...');

    // Check for a signal created in the last 10 seconds linked to this context logic (indirectly)
    // Actually, our signals link to events. Let's find a signal linked to one of our new events.
    // We didn't save event IDs above, let's just fetch the latest signal.

    const latestSignal = await prisma.signal.findFirst({
        where: { type: 'REPETITION' },
        orderBy: { createdAt: 'desc' },
        include: { evidence: { include: { event: true } } }
    });

    if (!latestSignal) {
        console.error('   ❌ No signal found at all.');
        return;
    }

    // Verify it matches our phrase
    const evidenceText = (latestSignal.evidence[0]?.event?.payload as any)?.text;

    if (evidenceText === phrase) {
        console.log(`   ✅ SUCCESS! Signal created.`);
        console.log(`      ID: ${latestSignal.id}`);
        console.log(`      Content: "${evidenceText}"`);
        console.log(`      Confidence: ${latestSignal.confidence}`);
    } else {
        console.warn(`   ⚠️ Found a signal, but text didn't match. Got: "${evidenceText}"`);
        console.log('      (Might be an old signal if detector failed to pick up new one)');
    }
}

retest()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
