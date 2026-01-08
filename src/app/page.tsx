import prisma from '@/lib/prisma'
import TopBar from '@/components/TopBar'
import ClientHome from '@/components/ClientHome'
import { revalidatePath } from 'next/cache'

// Server Action
async function captureThought(text: string) {
  'use server'
  if (!text) return

  await prisma.event.create({
    data: {
      type: 'CAPTURE',
      payload: { text },
      actor: 'user',
      timestamp: new Date()
    }
  })

  revalidatePath('/')
}

async function getRecentEvents() {
  const events = await prisma.event.findMany({
    take: 50,
    orderBy: { timestamp: 'desc' } // Newest first for Feed
  })

  return events.map(e => ({
    id: e.id,
    type: e.type,
    payload: e.payload,
    timestamp: e.timestamp.toISOString()
  }))
}

export default async function Home() {
  const events = await getRecentEvents()

  return (
    <main className="lume-container">
      <TopBar />
      <ClientHome
        initialEvents={events}
        onCaptureAction={captureThought}
      />
    </main>
  )
}
