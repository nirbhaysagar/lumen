'use client'

import { useEffect, useState } from 'react'

interface EventItem {
    id: string
    payload: any
    timestamp: string | Date
}

interface TimelineFeedProps {
    initialEvents: EventItem[]
}

export default function TimelineFeed({ initialEvents }: TimelineFeedProps) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {initialEvents.map((event) => {
                const text = (event.payload as any)?.text || JSON.stringify(event.payload)
                const date = new Date(event.timestamp)

                return (
                    <div key={event.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{
                            fontSize: '16px',
                            lineHeight: '1.6',
                            color: 'var(--text-primary)',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {text}
                        </div>

                        {/* Added suppressHydrationWarning to handle server/client timezone mismatch */}
                        <div
                            style={{
                                fontSize: '12px',
                                color: 'var(--text-tertiary)'
                            }}
                            suppressHydrationWarning
                        >
                            {date.toLocaleString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: 'numeric'
                            })}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
