import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params

        // Fetch the event and its relationships
        const event = await prisma.event.findUnique({
            where: { id },
            include: {
                parentDependencies: {
                    include: {
                        parentEvent: true
                    }
                },
                childDependencies: {
                    include: {
                        childEvent: true
                    }
                }
            }
        })

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        return NextResponse.json({
            event: {
                id: event.id,
                type: event.type,
                payload: event.payload,
                timestamp: event.timestamp,
                actor: event.actor
            },
            parents: event.parentDependencies.map(d => ({
                eventId: d.parentEvent.id,
                reason: d.reason,
                type: d.parentEvent.type
            })),
            children: event.childDependencies.map(d => ({
                eventId: d.childEvent.id,
                reason: d.reason,
                type: d.childEvent.type
            }))
        })
    } catch (error) {
        console.error('Failed to fetch event graph:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
