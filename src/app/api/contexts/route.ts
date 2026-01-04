import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
    try {
        const contexts = await prisma.context.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { items: true }
                }
            }
        })

        const payload = contexts.map(c => ({
            id: c.id,
            name: c.name,
            description: c.description,
            itemCount: c._count.items,
            createdAt: c.createdAt
        }))

        return NextResponse.json(payload)
    } catch (error) {
        console.error('Failed to list contexts:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { name, description } = body

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 })
        }

        const context = await prisma.context.create({
            data: {
                name,
                description: description || null
            }
        })

        return NextResponse.json(context, { status: 201 })
    } catch (error) {
        console.error('Failed to create context:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
