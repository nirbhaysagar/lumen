'use client'

import { useState } from 'react'
import TimelineFeed from '@/components/TimelineFeed'
import ThinkingSurface from '@/components/ThinkingSurface'
import UniversalInput from '@/components/UniversalInput'

interface ClientContextPageProps {
    context: any
    initialEvents: any[]
    onAddEvent: (contextId: string, text: string) => Promise<void>
}

export default function ClientContextPage({ context, initialEvents, onAddEvent }: ClientContextPageProps) {

    return (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', paddingBottom: '20px' }}>
            {/* LEFT PANE: MEMORY */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                paddingRight: '20px',
                borderRight: '1px solid var(--border-color)'
            }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>
                    {context.name} <span style={{ color: 'gray', fontWeight: 400 }}>Memory</span>
                </h2>

                {/* Manual Memory Input */}
                <div style={{ marginBottom: '20px' }}>
                    <UniversalInput onCapture={async (text) => await onAddEvent(context.id, text)} />
                </div>

                <TimelineFeed initialEvents={initialEvents} />
            </div>

            {/* RIGHT PANE: THINKING */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingLeft: '20px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>
                    Thinking Surface
                </h2>
                <ThinkingSurface contextId={context.id} />
            </div>
        </div>
    )
}
