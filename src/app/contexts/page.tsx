'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import TopBar from '@/components/TopBar'

interface Context {
    id: string
    name: string
    description: string | null
    itemCount: number
}

export default function ContextListPage() {
    const [contexts, setContexts] = useState<Context[]>([])
    const [newName, setNewName] = useState('')
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchContexts()
    }, [])

    const fetchContexts = async () => {
        try {
            const res = await fetch('/api/contexts')
            if (res.ok) {
                const data = await res.json()
                setContexts(data)
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName.trim()) return

        const res = await fetch('/api/contexts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName })
        })

        if (res.ok) {
            setNewName('')
            fetchContexts()
        }
    }

    return (
        <main>
            <TopBar />

            <div style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '20px' }}>Thinking Spaces</h1>

                {/* Create Form */}
                <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '40px' }}>
                    <input
                        type="text"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        placeholder="New Context Name..."
                        style={{
                            flex: 1,
                            padding: '12px',
                            fontSize: '16px',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px'
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            padding: '0 24px',
                            background: 'black',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Create
                    </button>
                </form>

                {/* List */}
                {isLoading ? (
                    <div>Loading...</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {contexts.map(ctx => (
                            <Link
                                key={ctx.id}
                                href={`/contexts/${ctx.id}`}
                                style={{
                                    padding: '20px',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '4px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 500 }}>{ctx.name}</div>
                                    {ctx.description && <div style={{ fontSize: '14px', color: 'gray' }}>{ctx.description}</div>}
                                </div>
                                <div style={{ fontSize: '12px', color: 'gray' }}>
                                    {ctx.itemCount} Events
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </main>
    )
}
