import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// POST /api/events
// Capture Truth (Immutable)
export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { type, payload, actor } = body

        if (!type || !payload) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Phase 1 Invariant: Append Only. No checks for duplicates (yet).
        const event = await prisma.event.create({
            data: {
                type,
                payload,
                actor: actor || 'user',
                timestamp: new Date(),
            },
        })

        return NextResponse.json(event, { status: 201 })
    } catch (error) {
        console.error('Failed to capture event:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// GET /api/events
// Replay Timeline
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const cursor = searchParams.get('cursor')
        const updateHeader = searchParams.get('update') // just for consistency if needed

        const events = await prisma.event.findMany({
            take: 20,
            skip: cursor ? 1 : 0,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: {
                timestamp: 'desc', // Recent first for feed, 'asc' for strict replay
            },
        })

        return NextResponse.json(events)
    } catch (error) {
        console.error('Failed to fetch timeline:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
