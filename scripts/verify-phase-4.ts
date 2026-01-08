import prisma from '../src/lib/prisma'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec);

async function verify() {
    console.log('🧪 Starting Phase 4.0 Verification (Silent Observation)...');

    // 1. Setup Data
    const contextName = `Signal Test ${Date.now()}`;
    console.log(`1️⃣  Creating Context: "${contextName}"`);

    const context = await prisma.context.create({
        data: { name: contextName }
    });

    const texts = [
        "I need to drink more water.",
        "Reminder to drink more water today.",
        "Drink water, stay hydrated."
    ];

    console.log('2️⃣  Seeding 3 Repetitive Events...');
    for (const text of texts) {
        const event = await prisma.event.create({
            data: {
                type: 'CAPTURE',
                payload: { text, source: 'verification' },
                actor: 'user',
                timestamp: new Date()
            }
        });
        await prisma.contextItem.create({
            data: { contextId: context.id, eventId: event.id }
        });
    }

    // 2. Run Detector
    console.log('3️⃣  Running Repetition Detector Job...');
    try {
        const { stdout, stderr } = await execAsync('npx tsx scripts/detect-repetition.ts', { cwd: process.cwd() });
        console.log('   Job Output:', stdout.trim().split('\n').slice(-3).join('\n   ')); // Last 3 lines
        if (stderr) console.warn('   Job Stderr:', stderr);
    } catch (e) {
        console.error('   ❌ Job Failed:', e);
        process.exit(1);
    }

    // 3. Verify Signal in DB
    console.log('4️⃣  Verifying Database Signals...');
    const signal = await prisma.signal.findFirst({
        where: { type: 'REPETITION' },
        orderBy: { createdAt: 'desc' },
        include: { evidence: true }
    });

    if (signal) {
        console.log(`   ✅ Signal Found: ${signal.id}`);
        console.log(`   Confidence: ${signal.confidence}`);
        console.log(`   Evidence Count: ${signal.evidence.length}`);

        if (signal.evidence.length >= 3) {
            console.log('   🎉 Verification PASSED: Signal created from repetitive data.');
        } else {
            console.warn('   ⚠️ Signal found but evidence count mismatched.');
        }

    } else {
        console.error('   ❌ No Signal found. Detector failed to identify repetition.');
        process.exit(1);
    }
}

verify()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());
