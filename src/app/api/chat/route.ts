import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
    try {
        const { contextId, message } = await req.json()

        if (!contextId || !message) {
            return NextResponse.json({ error: 'Missing contextId or message' }, { status: 400 })
        }

        // 1. Capture User Thought (Immutable Truth)
        const userEvent = await prisma.event.create({
            data: {
                type: 'CAPTURE',
                payload: { text: message },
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

        // 3. Assemble Context (Stateless Reconstruction)
        // Fetch last 10 items to prove we "remember"
        const recentItems = await prisma.contextItem.findMany({
            where: { contextId },
            include: { event: true },
            orderBy: { event: { timestamp: 'asc' } }, // Chronological
            take: -10 // Last 10
        })

        const contextText = recentItems
            .map(item => {
                const payload: any = item.event.payload
                return `${item.event.actor}: ${payload.text}`
            })
            .join('\n')

        // 4. Intelligence (Mocked for Plumbing Verification)
        // We prove we see the context by explicitly mentioning the count or content.
        const aiResponseText = `[Lumen Memory Link Established]
I am a stateless agent.
I see ${recentItems.length} memories in this context.
Your message: "${message}"

Context Snippet:
${contextText.substring(0, 100)}...

(Phase 3 Complete: I know what you said and what happened before.)`

        // 5. Capture AI Response (Derived)
        const aiEvent = await prisma.event.create({
            data: {
                type: 'DERIVED',
                payload: { text: aiResponseText },
                actor: 'ai',
                timestamp: new Date()
            }
        })

        // 6. Link AI Response to Context
        await prisma.contextItem.create({
            data: {
                contextId,
                eventId: aiEvent.id
            }
        })

        return NextResponse.json({ reply: aiResponseText })

    } catch (error) {
        console.error('Chat error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
