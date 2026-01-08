import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import Groq from 'groq-sdk'

// Initialize Groq Client
// Note: Next.js reads .env automatically.
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const ADVISORY_REGEX = /\b(you should|I recommend|best way|consider doing|next step)\b/i;

export async function POST(req: NextRequest) {
    try {
        const { contextId, message, mode = 'observer' } = await req.json() // mode: 'observer' (default) | 'strategy'

        if (!contextId || !message) {
            return NextResponse.json({ error: 'Missing contextId or message' }, { status: 400 })
        }

        if (!process.env.GROQ_API_KEY) {
            return NextResponse.json({ error: 'Server Missing GROQ_API_KEY' }, { status: 500 })
        }

        const isStrategy = mode === 'strategy';

        // 1. Capture User Thought
        // Strategy inputs are technically "captured" too, unless we want them ephemeral.
        // For now, let's treat input as CAPTURE but output as STRATEGY if in strategy mode.
        const userEvent = await prisma.event.create({
            data: {
                type: 'CAPTURE',
                payload: { text: message, source: 'chat', mode },
                actor: 'user',
                timestamp: new Date()
            }
        })

        // 2. Link User Thought to Context
        await prisma.contextItem.create({
            data: {
                contextId,
                eventId: userEvent.id
            }
        })

        // 3. Assemble Context
        const recentItems = await prisma.contextItem.findMany({
            where: { contextId },
            include: { event: true },
            orderBy: { event: { timestamp: 'asc' } },
            take: -100
        })

        const contextHistory = recentItems.map(item => {
            const payload: any = item.event.payload
            return `[${item.event.timestamp.toISOString()}] ${item.event.actor.toUpperCase()}: ${payload.text}`
        }).join('\n')

        // 4. Select System Prompt
        let systemPrompt = '';

        if (isStrategy) {
            systemPrompt = `You are Lumen, acting in STRATEGY MODE.
You are assisting with strategy exploration.
Your role is to propose multiple possible options, NOT a single recommendation.
Your output is speculative, not factual observation.

CONTEXT LOG:
---
${contextHistory}
---

INSTRUCTIONS:
1. STRICT FORMATTING REQUIRED. Your response MUST follow this exact structure:

**Grounded in your context:**
- (List observed facts from the log)

**AI-generated strategy options:**
- (Option A)
- (Option B)
- (Option C)

**Assumptions:**
- (List explicit assumptions you are making)

2. RULES:
- Do NOT say "best", "recommend", "should", or "optimal".
- Do NOT give a preamble or conclusion. Just the structure.
- Do NOT infer intent beyond what is stated.
- Keep options distinct and speculative.
`;
        } else {
            // Default: Observer Mode (Strict Phase 3)
            systemPrompt = `You are Lumen, a stateless OBSERVER.
You help the user think by reflecting, summarizing, and pointing out gaps.
You have NO memory of your own. You rely entirely on the CONTEXT LOG.

CONTEXT LOG:
---
${contextHistory}
---

INSTRUCTIONS:
1. Answer strictly based on the log.
2. Be concise, neutral, and calm.
3. FORBIDDEN: Do not give advice, make plans, suggesting steps, or say "you should".
4. If asked for advice, politely refuse and ask for clarification of facts.
5. Do not act like a generic chatbot.
`;
        }

        const MODEL = 'llama-3.3-70b-versatile';
        const PROMPT_VERSION = isStrategy ? 'v1.1-strategist' : 'v1.1-observer';

        // 5. Intelligence (Groq Inference)
        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: message }
            ],
            model: MODEL,
            // Strategy needs a LITTLE creativity, Observer needs ZERO.
            temperature: isStrategy ? 0.3 : 0,
            max_tokens: 1024,
        });

        const aiResponseText = completion.choices[0]?.message?.content || "(No response from AI)";

        // 6. Guardrails (Observer Mode ONLY)
        if (!isStrategy) {
            if (ADVISORY_REGEX.test(aiResponseText)) {
                // Reject the response
                return NextResponse.json({
                    reply: "[SYSTEM] I cannot provide advice or plans in Observer Mode. Please switch to Strategy Mode if you want to explore options."
                });
            }
        }

        // 7. Capture AI Response
        const aiEvent = await prisma.event.create({
            data: {
                type: isStrategy ? 'STRATEGY' : 'DERIVED', // Type differentiation
                payload: {
                    text: aiResponseText,
                    meta: {
                        model: MODEL,
                        provider: 'groq',
                        promptVersion: PROMPT_VERSION,
                        contextCount: recentItems.length,
                        sourceEventIds: recentItems.map(i => i.eventId),
                        mode: mode
                    }
                },
                actor: 'ai',
                timestamp: new Date()
            }
        })

        // 8. Link to Context
        await prisma.contextItem.create({
            data: {
                contextId,
                eventId: aiEvent.id
            }
        })

        return NextResponse.json({ reply: aiResponseText })

    } catch (error: any) {
        console.error('Chat error:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}
