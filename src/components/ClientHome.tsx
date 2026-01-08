'use client'

import UniversalInput from './UniversalInput'
import TimelineFeed from './TimelineFeed'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'

interface ClientHomeProps {
    initialEvents: any[]
    onCaptureAction: (text: string) => Promise<void>
}

export default function ClientHome({ initialEvents, onCaptureAction }: ClientHomeProps) {
    const router = useRouter()
    const [isFocused, setIsFocused] = useState(false)

    const handleCapture = async (text: string) => {
        await onCaptureAction(text)
        router.refresh()
    }

    return (
        <div style={{ paddingBottom: '100px' }}>
            {/* Input Section */}
            <div style={{
                marginBottom: '60px',
                marginTop: '40px',
                transform: isFocused ? 'translateY(-10px)' : 'none',
                transition: 'all 0.4s ease'
            }}>
                <div
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    style={{
                        backgroundColor: 'var(--bg-surface)',
                        padding: '8px 24px',
                        borderRadius: '16px',
                        boxShadow: isFocused ? '0 10px 30px -10px rgba(0,0,0,0.1)' : '0 1px 2px rgba(0,0,0,0.05)',
                        border: isFocused ? '1px solid black' : '1px solid var(--border-color)',
                        transition: 'all 0.2s ease'
                    }}
                >
                    <UniversalInput onCapture={handleCapture} />
                </div>
                <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '13px', color: 'var(--text-tertiary)', opacity: 0.6 }}>
                    Capture freely. Thoughts are private until you share them.
                </div>
            </div>

            {/* History Section */}
            <div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '24px',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '16px'
                }}>
                    <h2 style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    }}>
                        Recent History
                    </h2>
                    <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '10px', background: 'var(--bg-color)', color: 'var(--text-tertiary)' }}>
                        {initialEvents.length}
                    </span>
                </div>

                {initialEvents.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-tertiary)' }}>
                        <div style={{ fontSize: '24px', marginBottom: '16px', opacity: 0.3 }}>🍃</div>
                        <p>No thoughts captured yet.</p>
                        <p style={{ fontSize: '13px', marginTop: '8px' }}>Type above or use the mic to start.</p>
                    </div>
                ) : (
                    <TimelineFeed initialEvents={initialEvents} />
                )}
            </div>

            {/* Floating Projects Link (Mobile friendly) */}
            <div style={{ position: 'fixed', bottom: '24px', right: '24px' }}>
                <Link href="/contexts" style={{
                    width: '56px', height: '56px',
                    borderRadius: '50%',
                    backgroundColor: 'black',
                    color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                    textDecoration: 'none',
                    fontSize: '24px'
                }}>
                    📂
                </Link>
            </div>
        </div>
    )
}
