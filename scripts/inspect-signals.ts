import prisma from '../src/lib/prisma'

async function inspect() {
    console.log('🕵️  Signal Inspection (Silent Mode)\n');

    const signals = await prisma.signal.findMany({
        include: {
            evidence: {
                include: { event: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    if (signals.length === 0) {
        console.log('No signals found.');
        return;
    }

    console.log(`Found ${signals.length} signals:\n`);

    for (const s of signals) {
        console.log(`🔴 [${s.type}] Confidence: ${s.confidence}`);
        console.log(`   ID: ${s.id}`);
        console.log(`   Created: ${s.createdAt.toLocaleString()}`);
        console.log(`   Evidence (${s.evidence.length} events):`);

        s.evidence.forEach(e => {
            const payload: any = e.event.payload;
            const text = payload.text ? payload.text.replace(/\n/g, ' ') : '[No Text]';
            console.log(`      - [${e.event.timestamp.toISOString()}] "${text.substring(0, 60)}${text.length > 60 ? '...' : ''}"`);
        });
        console.log('');
    }
}

inspect()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
