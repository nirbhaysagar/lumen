'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
    role: 'user' | 'ai'
    content: string
}

interface ThinkingSurfaceProps {
    contextId: string
}

export default function ThinkingSurface({ contextId }: ThinkingSurfaceProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isThinking, setIsThinking] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // Scroll to bottom on new message
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isThinking) return

        const userMsg = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: userMsg }])
        setIsThinking(true)

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contextId, message: userMsg })
            })

            if (res.ok) {
                const data = await res.json()
                setMessages(prev => [...prev, { role: 'ai', content: data.reply }])
            } else {
                setMessages(prev => [...prev, { role: 'ai', content: '[Error: Failed to think]' }])
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'ai', content: '[Error: Connection failed]' }])
        } finally {
            setIsThinking(false)
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Message List */}
            <div
                ref={scrollRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                    marginBottom: '20px'
                }}
            >
                {messages.length === 0 && (
                    <div style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', marginTop: '20px' }}>
                        Ready to reason. Input context is loaded.
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'
                    }}>
                        <div style={{
                            fontSize: '11px',
                            color: 'var(--text-tertiary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            {msg.role === 'user' ? 'You' : 'Lumen'}
                        </div>
                        <div style={{
                            maxWidth: '90%',
                            fontSize: '15px',
                            lineHeight: '1.6',
                            color: 'var(--text-primary)',
                            whiteSpace: 'pre-wrap',
                            textAlign: msg.role === 'user' ? 'right' : 'left'
                        }}>
                            {msg.content}
                        </div>
                    </div>
                ))}

                {isThinking && (
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Thinking...</div>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask or reason..."
                    style={{
                        width: '100%',
                        padding: '16px',
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        fontSize: '16px',
                        fontFamily: 'inherit'
                    }}
                />
            </form>
        </div>
    )
}
