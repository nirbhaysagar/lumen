'use client'

import { useState, useRef, useEffect } from 'react'

interface AudioRecorderProps {
    onUploadComplete: () => void
}

export default function AudioRecorder({ onUploadComplete }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [duration, setDuration] = useState(0)

    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    // Format duration mm:ss (or just seconds for short)
    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60)
        const s = sec % 60
        return `${m}:${s < 10 ? '0' : ''}${s}`
    }

    const startRecording = async () => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                mediaRecorderRef.current = new MediaRecorder(stream)
                chunksRef.current = []

                mediaRecorderRef.current.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        chunksRef.current.push(e.data)
                    }
                }

                mediaRecorderRef.current.onstop = handleStop

                mediaRecorderRef.current.start()
                setIsRecording(true)
                setDuration(0)

                timerRef.current = setInterval(() => {
                    setDuration(prev => prev + 1)
                }, 1000)

            } catch (err) {
                console.error('Mic access denied:', err)
                alert('Microphone access is required.')
            }
        }
    }

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop()
            setIsRecording(false)
            if (timerRef.current) clearInterval(timerRef.current)
            // Cleanup stream tracks
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
        }
    }

    const handleStop = async () => {
        setIsUploading(true)
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })

        const formData = new FormData()
        formData.append('file', blob, 'recording.webm')

        try {
            const res = await fetch('/api/audio/upload', {
                method: 'POST',
                body: formData
            })

            if (res.ok) {
                console.log('Audio uploaded successfully')
                onUploadComplete()
            } else {
                console.error('Upload failed')
            }
        } catch (err) {
            console.error('Upload error', err)
        } finally {
            setIsUploading(false)
            setDuration(0)
        }
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
            {!isRecording && !isUploading && (
                <button
                    onClick={startRecording}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        fontSize: '20px',
                        cursor: 'pointer',
                        padding: '8px',
                        borderRadius: '50%',
                        transition: 'background 0.2s',
                        color: 'var(--text-secondary)'
                    }}
                    title="Hold to Record (Tap for now)"
                >
                    🎙️
                </button>
            )}

            {isRecording && (
                <button
                    onClick={stopRecording}
                    style={{
                        background: '#fee2e2', // Red 100
                        border: '1px solid #ef4444', // Red 500
                        color: '#b91c1c', // Red 700
                        fontSize: '14px',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: 600,
                        animation: 'pulse 2s infinite'
                    }}
                >
                    <div style={{ width: '8px', height: '8px', background: '#b91c1c', borderRadius: '50%' }} />
                    {formatTime(duration)} • Tap to Stop
                    <style>{`@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }`}</style>
                </button>
            )}

            {isUploading && (
                <div style={{
                    fontSize: '13px',
                    color: 'var(--text-tertiary)',
                    padding: '8px',
                    fontStyle: 'italic'
                }}>
                    Transcribing...
                </div>
            )}
        </div>
    )
}
