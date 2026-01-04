import prisma from '@/lib/prisma'
import TopBar from '@/components/TopBar'
import ClientContextPage from './ClientContextPage'
import { revalidatePath } from 'next/cache'

interface PageProps {
    params: { id: string }
}

// Server Action to add Event to Context (Stateless Chat logic will use API route, 
// but manual entry uses this).
async function addEventToContext(contextId: string, text: string) {
    'use server'
    if (!text) return

    // Create Event
    const event = await prisma.event.create({
        data: {
            type: 'CAPTURE',
            payload: { text },
            actor: 'user',
            timestamp: new Date()
        }
    })

    // Link to Context
    await prisma.contextItem.create({
        data: {
            contextId,
            eventId: event.id
        }
    })

    revalidatePath(`/contexts/${contextId}`)
}

async function getContextData(id: string) {
    const context = await prisma.context.findUnique({ where: { id } })
    if (!context) return null

    const items = await prisma.contextItem.findMany({
        where: { contextId: id },
        include: { event: true },
        orderBy: { event: { timestamp: 'desc' } } // Newest first for Feed
    })

    return {
        context,
        events: items.map(item => ({
            id: item.event.id,
            payload: item.event.payload,
            timestamp: item.event.timestamp.toISOString()
        }))
    }
}

export default async function ContextDetailPage({ params }: PageProps) {
    const { id } = await params
    const data = await getContextData(id)

    if (!data) return <div>Context not found</div>

    return (
        <main style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <TopBar />
            <ClientContextPage
                context={data.context}
                initialEvents={data.events}
                onAddEvent={addEventToContext}
            />
        </main>
    )
}
