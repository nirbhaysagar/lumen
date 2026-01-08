'use client'

import { useState, useEffect } from 'react'

interface Project {
    id: string
    name: string
    type: 'USER' | 'INFERRED'
}

interface AddToProjectDialogProps {
    eventId: string
    isOpen: boolean
    onClose: () => void
}

export default function AddToProjectDialog({ eventId, isOpen, onClose }: AddToProjectDialogProps) {
    const [projects, setProjects] = useState<Project[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (isOpen) {
            fetchProjects()
        }
    }, [isOpen])

    const fetchProjects = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/contexts')
            if (res.ok) {
                const data = await res.json()
                setProjects(data.filter((p: Project) => p.type === 'USER')) // Only show User projects for now
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleSave = async () => {
        if (!selectedProjectId) return

        setIsSaving(true)
        try {
            const res = await fetch(`/api/contexts/${selectedProjectId}/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId }) // Linking existing event
            })

            if (res.ok) {
                alert('Saved to Project') // UX Improvement: Toast later
                onClose()
            } else {
                alert('Failed to save')
            }
        } catch (e) {
            console.error(e)
            alert('Error saving')
        } finally {
            setIsSaving(false)
        }
    }

    if (!isOpen) return null

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '8px',
                width: '400px',
                maxWidth: '90%'
            }}>
                <h2 style={{ fontSize: '18px', marginBottom: '16px', fontWeight: 600 }}>Add to Project</h2>

                {isLoading ? (
                    <div>Loading projects...</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
                        {projects.length === 0 && <div style={{ color: 'gray' }}>No projects found. Create one first.</div>}

                        {projects.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelectedProjectId(p.id)}
                                style={{
                                    padding: '12px',
                                    border: selectedProjectId === p.id ? '2px solid black' : '1px solid var(--border-color)',
                                    borderRadius: '4px',
                                    textAlign: 'left',
                                    background: 'var(--bg-surface)',
                                    cursor: 'pointer'
                                }}
                            >
                                {p.name}
                            </button>
                        ))}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={onClose} style={{ padding: '8px 16px', border: 'none', background: 'transparent', cursor: 'pointer' }}>Cancel</button>
                    <button
                        onClick={handleSave}
                        disabled={!selectedProjectId || isSaving}
                        style={{
                            padding: '8px 16px',
                            background: 'black',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            opacity: (!selectedProjectId || isSaving) ? 0.5 : 1
                        }}
                    >
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    )
}
