'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import TimelineFeed from '@/components/TimelineFeed'
import ThinkingSurface from '@/components/ThinkingSurface'
import UniversalInput from '@/components/UniversalInput'

interface ClientContextPageProps {
    context: any
    initialEvents: any[]
    onAddEvent: (contextId: string, text: string) => Promise<void>
}

export default function ClientContextPage({ context, initialEvents, onAddEvent }: ClientContextPageProps) {
    const router = useRouter()

    // Filter out Chat noise (AI responses and User Chat Queries)
    // We only want "Manual Memories" in the left pane.
    const memoryEvents = initialEvents.filter((e: any) =>
        e.type !== 'DERIVED' &&
        e.payload?.source !== 'chat'
    )

    return (
        <div style={{ display: 'flex', height: '100%', gap: '20px' }}>
            {/* LEFT PANE: MEMORY */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                paddingRight: '20px',
            }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>
                    {context.name} <span style={{ color: 'gray', fontWeight: 400 }}>Memory</span>
                </h2>

                {/* Manual Memory Input */}
                <div style={{ marginBottom: '20px' }}>
                    <UniversalInput onCapture={async (text) => {
                        await onAddEvent(context.id, text)
                        router.refresh()
                    }} />
                </div>

                <TimelineFeed initialEvents={memoryEvents} />
            </div>

            {/* RIGHT PANE: THINKING */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingLeft: '20px' }}>
                {/* Header moved inside ThinkingSurface for dynamic labeling */}
                <ThinkingSurface contextId={context.id} />
            </div>
        </div>
    )
}
