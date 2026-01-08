const BASE_URL = 'http://localhost:3000';

async function seed() {
    console.log('🌱 Seeding Repetition...');

    // 1. Create Context
    const ctxRes = await fetch(`${BASE_URL}/api/contexts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Signal Test Context' })
    });
    const ctx = await ctxRes.json();
    console.log('Context:', ctx.id);

    // 2. Add 3 similar events
    const texts = [
        'I really need to fix my sleep schedule.',
        'My sleep schedule is broken, need to fix it.',
        'Fixing my sleep schedule is a priority.'
    ];

    for (const text of texts) {
        // Correct endpoint: /api/contexts/:id/events creates a link.
        // But we want to simulate USER INPUT via 'Thinking Surface' or 'Universal Input' which usually hits /api/chat or similar.
        // However, /api/contexts/:id/events POST can create a CAPTURE event if payload is provided.
        // Looking at route.ts: "if (body.type === 'CAPTURE') ... prisma.event.create ..."

        await fetch(`${BASE_URL}/api/contexts/${ctx.id}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'CAPTURE', payload: { text: text }, actor: 'user' })
        });
        console.log('Added:', text);
    }
}

seed();
