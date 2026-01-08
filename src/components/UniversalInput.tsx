'use client'

import { useState, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import AudioRecorder from './AudioRecorder'

interface UniversalInputProps {
    onCapture: (text: string) => Promise<void>
}

export default function UniversalInput({ onCapture }: UniversalInputProps) {
    const [input, setInput] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const router = useRouter()

    const handleKeyDown = async (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            const text = input.trim()
            if (!text || isSaving) return

            setIsSaving(true)
            await onCapture(text)
            setInput('')
            setIsSaving(false)
        }
    }

    const handleAudioUploadComplete = () => {
        router.refresh()
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Capture a thought..."
                disabled={isSaving}
                autoFocus
                style={{
                    width: '100%',
                    padding: '12px 0',
                    border: 'none',
                    fontSize: '18px',
                    outline: 'none',
                    background: 'transparent',
                    fontFamily: 'inherit',
                    color: isSaving ? 'var(--text-tertiary)' : 'var(--text-primary)'
                }}
            />

            <AudioRecorder onUploadComplete={handleAudioUploadComplete} />
        </div>
    )
}
