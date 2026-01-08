import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET: Reconstruct Memory (Fetch Events)
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params // Context ID

        // Verify context exists
        const context = await prisma.context.findUnique({ where: { id } })
        if (!context) return NextResponse.json({ error: 'Context not found' }, { status: 404 })

        // Fetch Linked Events (via Join Table)
        // Order by Event's timestamp (Chronological Truth)
        const contextItems = await prisma.contextItem.findMany({
            where: { contextId: id },
            include: { event: true },
            orderBy: {
                event: { timestamp: 'asc' } // Oldest to Newest for reading
            }
        })

        // Flatten to just Event objects
        const events = contextItems.map(item => item.event)

        return NextResponse.json(events)
    } catch (error) {
        console.error('Failed to fetch context memory:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST: Add Event to Context
// Mode A: Link { eventId }
// Mode B: Create { type, payload } (Implicit Link)
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await (params) // Context ID
        const body = await req.json()

        // Verify context exists
        const context = await prisma.context.findUnique({ where: { id } })
        if (!context) return NextResponse.json({ error: 'Context not found' }, { status: 404 })

        let targetEventId = body.eventId

        // Mode B: Create new event first
        if (!targetEventId && body.type && body.payload) {
            const newEvent = await prisma.event.create({
                data: {
                    type: body.type,  // Should be 'CAPTURE' usually
                    payload: body.payload,
                    actor: 'user', // Default to user for manual adds
                    timestamp: new Date()
                }
            })
            targetEventId = newEvent.id
        }

        if (!targetEventId) {
            return NextResponse.json({ error: 'Invalid Payload: Provide eventId OR type/payload' }, { status: 400 })
        }

        // Link it (Idempotent-ish check prevents duplicates via logic not just DB constraint if we want friendly error)
        // We rely on DB Unique constraint to throw if duplicate, catch simple error
        try {
            await prisma.contextItem.create({
                data: {
                    contextId: id,
                    eventId: targetEventId
                }
            })
        } catch (e: any) {
            if (e.code === 'P2002') {
                // Already linked, just return success/event
                return NextResponse.json({ message: 'Already linked', eventId: targetEventId })
            }
            throw e
        }

        return NextResponse.json({ success: true, eventId: targetEventId }, { status: 201 })

    } catch (error) {
        console.error('Failed to add event to context:', error)
        return NextResponse.json({ error: (error as Error).message }, { status: 500 })
    }
}
