import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/prisma'
import Groq from 'groq-sdk'
import { randomUUID } from 'crypto' // Node.js crypto for UUID

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export async function POST(req: Request) {
    console.log('🎙️ Audio Upload Request Received')

    try {
        const formData = await req.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const filename = `${Date.now()}-${randomUUID()}.webm` // Assume WebM from browser

        // 1. Ensure upload dir exists
        const uploadDir = path.join(process.cwd(), 'public', 'uploads')
        await mkdir(uploadDir, { recursive: true })

        // 2. Save File locally (MVP only - Production would use S3)
        const filepath = path.join(uploadDir, filename)
        await writeFile(filepath, buffer)

        const publicUrl = `/uploads/${filename}`
        console.log(`   ✅ File saved: ${publicUrl}`)

        // 3. Create AUDIO Event (The Truth)
        const audioEvent = await prisma.event.create({
            data: {
                type: 'AUDIO',
                payload: {
                    url: publicUrl,
                    mimeType: file.type || 'audio/webm',
                    size: file.size
                },
                actor: 'user',
                timestamp: new Date()
            }
        })
        console.log(`   ✅ Event Created: ${audioEvent.id} (AUDIO)`)

        // 4. Async Transcription (Triggered here, but we wait for simplicity in V1)
        // ideally this is a background job context, but for MVP we do it inline to ensure result availability
        console.log('   🔄 Starting Transcription...')

        // Create a temporary file path readable by Groq SDK (It needs a ReadStream or File object, 
        // strictly standard File in strict env, but 'fs.createReadStream' works in Node)
        // Actually Groq SDK in Node accepts fs.createReadStream

        const { createReadStream } = await import('fs')

        const transcription = await groq.audio.transcriptions.create({
            file: createReadStream(filepath),
            model: 'whisper-large-v3',
            response_format: 'json',
            language: 'en', // auto-detect is fine too, but en for now
            temperature: 0.0
        })

        const text = transcription.text
        console.log(`   ✅ Transcribed: "${text.substring(0, 50)}..."`)

        // 5. Create TRANSCRIPT Event (Derived)
        const transcriptEvent = await prisma.event.create({
            data: {
                type: 'TRANSCRIPT',
                payload: {
                    text: text,
                    sourceEventId: audioEvent.id,
                    confidence: 1.0 // Groq doesn't give confidence in simple JSON mode easily
                },
                actor: 'system', // System created this
                timestamp: new Date()
            }
        })

        // Link them functionally? No, the sourceEventId in payload is the link for now.
        // We could use EventDependency if we had it robustly, but payload ref is fine for Phase 5.

        return NextResponse.json({
            audioCallback: audioEvent,
            transcriptCallback: transcriptEvent
        })

    } catch (error) {
        console.error('❌ Upload/Transcribe Failed:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
