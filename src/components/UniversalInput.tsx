'use client'

import { useState, useRef, useEffect } from 'react'

interface UniversalInputProps {
    onCapture: (text: string) => Promise<void>
}

export default function UniversalInput({ onCapture }: UniversalInputProps) {
    const [value, setValue] = useState('')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    // Auto-resize
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
        }
    }, [value])

    const handleKeyDown = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()

            const textToCapture = value.trim()
            if (!textToCapture) return

            // Optimistic Clear (Principle: Zero Friction)
            setValue('')

            // Fire and forget (from UI perspective)
            // Any error handling should be silent retry or subtle indicator, 
            // but for MVP we assume success to keep flow.
            await onCapture(textToCapture)
        }
    }

    return (
        <div style={{ marginBottom: '60px' }}>
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type anything..."
                autoFocus
                style={{
                    width: '100%',
                    border: 'none',
                    resize: 'none',
                    outline: 'none',
                    fontSize: '18px', // Slightly larger than body
                    fontFamily: 'inherit',
                    color: 'var(--text-primary)',
                    background: 'transparent',
                    padding: 0,
                    margin: 0,
                    minHeight: '28px',
                    overflow: 'hidden'
                }}
            />
        </div>
    )
}
