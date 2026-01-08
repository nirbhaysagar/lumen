const BASE_URL = 'http://localhost:3000';

async function run() {
    try {
        console.log('1. Creating Context...');
        const ctxRes = await fetch(`${BASE_URL}/api/contexts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Debug Context' })
        });
        const ctx = await ctxRes.json();
        console.log('Context ID:', ctx.id);

        console.log('2. Adding Event...');
        const evRes = await fetch(`${BASE_URL}/api/contexts/${ctx.id}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'CAPTURE',
                payload: { text: 'Debug Text' }
            })
        });

        const text = await evRes.text();
        console.log('Status:', evRes.status);
        console.log('Response Body:', text);

    } catch (e) {
        console.error(e);
    }
}

run();
