'use client'

import { useState } from 'react'
import AddToProjectDialog from './AddToProjectDialog'

interface EventItem {
    id: string
    type: string
    payload: any
    timestamp: string | Date
}

interface TimelineFeedProps {
    initialEvents: EventItem[]
}

export default function TimelineFeed({ initialEvents }: TimelineFeedProps) {
    const [projectDialogEventId, setProjectDialogEventId] = useState<string | null>(null)

    return (
        <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
                {initialEvents.map((event) => {
                    const date = new Date(event.timestamp)

                    const handleAddToProject = () => {
                        setProjectDialogEventId(event.id)
                    }

                    // --- 1. CAPTURE (Text) ---
                    if (event.type === 'CAPTURE') {
                        const text = (event.payload as any)?.text || JSON.stringify(event.payload)
                        return (
                            <FeedItem key={event.id} date={date} onLink={handleAddToProject}>
                                <div style={{
                                    fontSize: '16px',
                                    lineHeight: '1.6',
                                    color: 'var(--text-primary)',
                                    whiteSpace: 'pre-wrap'
                                }}>
                                    {text}
                                </div>
                            </FeedItem>
                        )
                    }

                    // --- 2. AUDIO (Player) ---
                    if (event.type === 'AUDIO') {
                        const url = (event.payload as any)?.url
                        return (
                            <FeedItem key={event.id} date={date} onLink={handleAddToProject}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span>🎤 Voice Note</span>
                                    </div>
                                    <audio controls src={url} style={{ width: '100%', height: '32px' }} />
                                </div>
                            </FeedItem>
                        )
                    }

                    // --- 3. TRANSCRIPT (Derived Text) ---
                    if (event.type === 'TRANSCRIPT') {
                        const text = (event.payload as any)?.text
                        return (
                            <FeedItem key={event.id} date={date} isDerived onLink={handleAddToProject}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{
                                        fontSize: '11px',
                                        textTransform: 'uppercase',
                                        color: 'var(--text-tertiary)',
                                        fontWeight: 600,
                                        letterSpacing: '0.05em'
                                    }}>
                                        Derived from Audio
                                    </div>
                                    <div style={{
                                        fontSize: '15px',
                                        lineHeight: '1.6',
                                        color: 'var(--text-secondary)', // Slightly lighter than primary
                                        fontStyle: 'italic'
                                    }}>
                                        "{text}"
                                    </div>
                                </div>
                            </FeedItem>
                        )
                    }

                    // Fallback for others
                    return null
                })}
            </div>

            <AddToProjectDialog
                eventId={projectDialogEventId || ''}
                isOpen={!!projectDialogEventId}
                onClose={() => setProjectDialogEventId(null)}
            />
        </>
    )
}

function FeedItem({ children, date, isDerived = false, onLink }: { children: React.ReactNode, date: Date, isDerived?: boolean, onLink?: () => void }) {
    return (
        <div className="group" style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            opacity: isDerived ? 0.8 : 1,
            paddingLeft: isDerived ? '12px' : '0',
            borderLeft: isDerived ? '2px solid var(--border-color)' : 'none',
            position: 'relative'
        }}>
            {children}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '20px' }}>
                {!isDerived && (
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
                )}

                {/* Pin/Link Action - Styled to be subtle */}
                {onLink && (
                    <button
                        onClick={onLink}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '16px',
                            padding: '4px',
                            opacity: 0.2, // Very subtle by default
                            transition: 'opacity 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.2'}
                        title="Save to Project"
                    >
                        📌
                    </button>
                )}
            </div>
        </div>
    )
}
