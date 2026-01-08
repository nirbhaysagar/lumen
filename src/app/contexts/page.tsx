'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import TopBar from '@/components/TopBar'

interface Context {
    id: string
    name: string
    description: string | null
    itemCount: number
    type: 'USER' | 'INFERRED'
    isPinned: boolean
}

export default function ContextListPage() {
    const [contexts, setContexts] = useState<Context[]>([])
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

    return (
        <main className="lume-container">
            <TopBar />

            <div style={{ marginBottom: '80px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 600, letterSpacing: '-0.02em' }}>Projects</h1>
                    {/* Placeholder for potential sort/filter actions */}
                </div>

                <CreateProjectInput onCreated={fetchContexts} />

                {/* List */}
                {isLoading ? (
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Loading projects...</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

                        {/* Pinned / Manual Projects */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {contexts.filter(c => c.type !== 'INFERRED').map(ctx => (
                                <ProjectCard key={ctx.id} ctx={ctx} />
                            ))}
                            {contexts.length === 0 && (
                                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-tertiary)', background: 'var(--bg-surface)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                                    No projects yet. Create one to start focusing your thoughts.
                                </div>
                            )}
                        </div>

                        {/* Inferred Projects (If any) */}
                        {contexts.some(c => c.type === 'INFERRED') && (
                            <div style={{ marginTop: '10px' }}>
                                <h2 style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Suggested Lenses</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {contexts.filter(c => c.type === 'INFERRED').map(ctx => (
                                        <ProjectCard key={ctx.id} ctx={ctx} isInferred />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    )
}

function CreateProjectInput({ onCreated }: { onCreated: () => void }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [newName, setNewName] = useState('')
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isExpanded && inputRef.current) {
            inputRef.current.focus()
        }
    }, [isExpanded])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName.trim()) return

        const res = await fetch('/api/contexts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName })
        })

        if (res.ok) {
            setNewName('')
            setIsExpanded(false)
            onCreated()
        }
    }

    if (!isExpanded) {
        return (
            <button
                onClick={() => setIsExpanded(true)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '16px 20px',
                    borderRadius: '12px',
                    border: '1px dashed var(--border-color)',
                    background: 'transparent',
                    color: 'var(--text-tertiary)',
                    cursor: 'pointer',
                    fontSize: '15px',
                    marginBottom: '32px',
                    transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--text-secondary)'
                    e.currentTarget.style.color = 'var(--text-secondary)'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                    e.currentTarget.style.color = 'var(--text-tertiary)'
                }}
            >
                <span style={{ fontSize: '18px' }}>+</span>
                Create New Project
            </button>
        )
    }

    return (
        <form onSubmit={handleSubmit} style={{ marginBottom: '32px', position: 'relative' }}>
            <input
                ref={inputRef}
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Project Name..."
                onBlur={() => !newName && setIsExpanded(false)}
                style={{
                    width: '100%',
                    padding: '16px 20px',
                    paddingRight: '100px', // Space for button
                    fontSize: '16px',
                    border: '1px solid black',
                    borderRadius: '12px',
                    outline: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                }}
            />
            <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '8px' }}>
                <button
                    type="submit"
                    onMouseDown={(e) => e.preventDefault()} // Prevent blur
                    style={{
                        padding: '8px 16px',
                        background: 'black',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 500
                    }}
                >
                    Create
                </button>
            </div>
        </form>
    )
}

function ProjectCard({ ctx, isInferred }: { ctx: Context, isInferred?: boolean }) {
    const [isHovered, setIsHovered] = useState(false)

    return (
        <Link
            href={`/contexts/${ctx.id}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                display: 'block',
                textDecoration: 'none',
                color: 'inherit'
            }}
        >
            <div style={{
                padding: '20px 24px',
                border: isHovered
                    ? '1px solid var(--border-hover)'
                    : isInferred ? '1px dashed var(--border-color)' : '1px solid var(--border-color)',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'var(--bg-surface)',
                boxShadow: isHovered ? '0 4px 12px rgba(0,0,0,0.04)' : 'none',
                transform: isHovered ? 'translateY(-1px)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

                    {/* Icon Placeholder */}
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        backgroundColor: isInferred ? 'var(--bg-color)' : '#f4f4f5', // zinc-100
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        color: 'var(--text-secondary)'
                    }}>
                        {isInferred ? '✨' : '📂'}
                    </div>

                    <div>
                        <div style={{
                            fontWeight: 600,
                            fontSize: '16px',
                            color: 'var(--text-primary)',
                            marginBottom: '2px'
                        }}>
                            {ctx.name}
                        </div>
                        {ctx.description ? (
                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>{ctx.description}</div>
                        ) : (
                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Project</div>
                        )}
                    </div>
                </div>

                <div style={{
                    fontSize: '13px',
                    color: 'var(--text-tertiary)',
                    fontWeight: 500,
                    backgroundColor: 'var(--bg-color)',
                    padding: '4px 10px',
                    borderRadius: '100px'
                }}>
                    {ctx.itemCount}
                </div>
            </div>
        </Link>
    )
}
