'use client'

import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'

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
    const [isStrategyMode, setIsStrategyMode] = useState(false)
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
                body: JSON.stringify({
                    contextId,
                    message: userMsg,
                    mode: isStrategyMode ? 'strategy' : 'observer'
                })
            })

            const data = await res.json()
            if (res.ok) {
                setMessages(prev => [...prev, { role: 'ai', content: data.reply }])
            } else {
                setMessages(prev => [...prev, { role: 'ai', content: data.reply || '[Error: Failed to think]' }])
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'ai', content: '[Error: Connection failed]' }])
        } finally {
            setIsThinking(false)
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
            {/* Header / Mode Toggle */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--border-color)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        margin: 0,
                        color: isStrategyMode ? 'var(--strategy-accent)' : 'var(--text-primary)',
                        transition: 'color 0.3s ease'
                    }}>
                        {isStrategyMode ? 'Strategy Surface' : 'Thinking Surface'}
                    </h2>
                    {isStrategyMode && (
                        <span style={{
                            fontSize: '10px',
                            background: 'var(--strategy-bg)',
                            color: 'var(--strategy-accent)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 600
                        }}>BETA</span>
                    )}
                </div>

                <button
                    onClick={() => setIsStrategyMode(!isStrategyMode)}
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--border-color)',
                        fontSize: '13px',
                        cursor: 'pointer',
                        color: isStrategyMode ? 'var(--strategy-accent)' : 'var(--text-secondary)',
                        fontWeight: 500,
                        padding: '6px 12px',
                        borderRadius: '20px', // Pill shape
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = isStrategyMode ? 'var(--strategy-accent)' : 'var(--text-primary)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                    <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: isStrategyMode ? 'var(--strategy-accent)' : '#ccc',
                        transition: 'background-color 0.3s ease'
                    }} />
                    {isStrategyMode ? 'Strategist Active' : 'Observer Mode'}
                </button>
            </div>

            {/* Message List */}
            <div
                ref={scrollRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '32px', // More breathing room
                    marginBottom: '24px',
                    padding: '0 8px', // Prevent scrollbar cover
                    scrollBehavior: 'smooth'
                }}
            >
                {messages.length === 0 && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '60%',
                        opacity: 0.6,
                        color: 'var(--text-tertiary)',
                        gap: '12px'
                    }}>
                        <div style={{ fontSize: '24px' }}>
                            {isStrategyMode ? '🔮' : '👁️'}
                        </div>
                        <div style={{ fontSize: '14px', maxWidth: '300px', textAlign: 'center' }}>
                            {isStrategyMode
                                ? "Strategist ready. I will propose grounded options."
                                : "Observer ready. I will reflect and summarize."}
                        </div>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        animation: 'fadeIn 0.3s ease-out forwards',
                        maxWidth: '85%',
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}>
                        <style>{`
                            @keyframes fadeIn {
                                from { opacity: 0; transform: translateY(10px); }
                                to { opacity: 1; transform: translateY(0); }
                            }
                        `}</style>

                        {/* Avatar / Role Label */}
                        <div style={{
                            fontSize: '11px',
                            color: 'var(--text-tertiary)',
                            fontWeight: 600,
                            letterSpacing: '0.05em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}>
                            {msg.role === 'user' ? 'YOU' : 'LUMEN'}
                        </div>

                        {/* Content Bubble/Block */}
                        <div style={{
                            fontSize: '15px',
                            lineHeight: '1.6',
                            color: 'var(--text-primary)',
                            background: msg.role === 'user' ? '#f4f4f5' : 'transparent', // Zinc-100 for User
                            padding: msg.role === 'user' ? '12px 16px' : '0',
                            borderRadius: '12px',
                            borderTopRightRadius: msg.role === 'user' ? '2px' : '12px',
                            borderTopLeftRadius: msg.role === 'ai' ? '2px' : '12px',
                        }}>
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => <p style={{ marginBottom: '0.8em', lastChild: { marginBottom: 0 } } as any}>{children}</p>,
                                    ul: ({ children }) => <ul style={{ paddingLeft: '20px', marginBottom: '1em' }}>{children}</ul>,
                                    ol: ({ children }) => <ol style={{ paddingLeft: '20px', marginBottom: '1em' }}>{children}</ol>,
                                    li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
                                    code: ({ children }) => <code style={{ background: '#f4f4f5', padding: '2px 4px', borderRadius: '4px', fontSize: '13px', fontFamily: 'monospace' }}>{children}</code>,
                                    pre: ({ children }) => <pre style={{ background: '#f4f4f5', padding: '16px', borderRadius: '8px', overflowX: 'auto', marginBottom: '1em', border: '1px solid var(--border-color)' }}>{children}</pre>,
                                    strong: ({ children }) => <strong style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{children}</strong>
                                }}
                            >
                                {msg.content}
                            </ReactMarkdown>
                        </div>
                    </div>
                ))}

                {isThinking && (
                    <div style={{
                        alignSelf: 'flex-start',
                        color: 'var(--text-tertiary)',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginTop: '8px'
                    }}>
                        <div className="spinner" style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid var(--border-color)', borderTopColor: 'var(--text-secondary)', animation: 'spin 1s linear infinite' }} />
                        <span>Processing context...</span>
                        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                    </div>
                )}
            </div>

            {/* Input Omnibar */}
            <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={isStrategyMode ? "Explore possibilities..." : "Type to reflect..."}
                    style={{
                        width: '100%',
                        padding: '16px 20px',
                        paddingRight: '48px',
                        border: isStrategyMode ? '1px solid var(--strategy-border)' : '1px solid var(--border-color)',
                        borderRadius: '100px', // Full pill shape
                        fontSize: '15px',
                        fontFamily: 'inherit',
                        backgroundColor: 'var(--bg-surface)',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                        transition: 'all 0.2s ease',
                        outline: 'none'
                    }}
                    onFocus={e => {
                        e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'
                        e.target.style.borderColor = isStrategyMode ? 'var(--strategy-accent)' : 'var(--text-secondary)'
                    }}
                    onBlur={e => {
                        e.target.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'
                        e.target.style.borderColor = isStrategyMode ? 'var(--strategy-border)' : 'var(--border-color)'
                    }}
                />

                {/* Submit Arrow (Visual only, Enter submits) */}
                <div style={{
                    position: 'absolute',
                    right: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: input.trim() ? (isStrategyMode ? 'var(--strategy-accent)' : 'var(--text-primary)') : 'var(--border-color)',
                    transition: 'color 0.2s ease',
                    pointerEvents: 'none'
                }}>
                    →
                </div>
            </form>
        </div>
    )
}
