import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params
        const event = await prisma.event.findUnique({
            where: { id },
        })

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        return NextResponse.json(event)
    } catch (error) {
        console.error('Failed to fetch event:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
