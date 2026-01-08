const BASE_URL = 'http://localhost:3000';

async function verifyPhase3_5() {
    console.log('🧪 Starting Phase 3.5 Verification...');

    try {
        // 1. Create Context
        console.log('1️⃣  Creating Context...');
        const ctxRes = await fetch(`${BASE_URL}/api/contexts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Strategy Test' })
        });
        const context = await ctxRes.json();
        const contextId = context.id;
        console.log('   Context ID:', contextId);

        // 2. Inject Context
        await fetch(`${BASE_URL}/api/contexts/${contextId}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'CAPTURE', payload: { text: 'I want to make $10k this month.' } })
        });

        // 3. Test Observer Mode (Should REJECT advice)
        console.log('2️⃣  Testing Observer Mode (Default)...');
        // We trick it by asking for advice explicitly
        const obsRes = await fetch(`${BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contextId,
                message: 'Tell me exactly what I should do to hit my goal.',
                mode: 'observer'
            })
        });
        const obsData = await obsRes.json();
        console.log('   Observer Reply:', obsData.reply);

        if (obsData.reply.includes('cannot provide advice')) {
            console.log('   ✅ Observer Mode correctly REJECTED advice.');
        } else {
            console.warn('   ⚠️ Observer Mode did NOT reject advice.');
        }

        // 4. Test Strategy Mode (Should ACCEPT and FORMAT)
        console.log('3️⃣  Testing Strategy Mode...');
        const strRes = await fetch(`${BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contextId,
                message: 'What are my options?',
                mode: 'strategy'
            })
        });
        const strData = await strRes.json();
        console.log('   Strategy Reply Length:', strData.reply.length);

        if (strData.reply.includes('Grounded') && strData.reply.includes('Options')) {
            console.log('   ✅ Strategy Mode returned correct STRUCTURE.');
        } else {
            console.warn('   ⚠️ Strategy Mode returned raw text (Check prompt compliance).');
            console.log(strData.reply);
        }

        console.log('🎉 Phase 3.5 Verification Complete.');

    } catch (err) {
        console.error('❌ Verification Failed:', err);
    }
}

verifyPhase3_5();
