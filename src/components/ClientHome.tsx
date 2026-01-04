'use client'

import UniversalInput from './UniversalInput'
import TimelineFeed from './TimelineFeed'
import { useRouter } from 'next/navigation'

// We need to define the props that came from server
import { Event } from '@prisma/client' // Use Prisma types if available, or loose types

interface ClientHomeProps {
    initialEvents: any[] // simplifying for MVP
    onCaptureAction: (text: string) => Promise<void>
}

export default function ClientHome({ initialEvents, onCaptureAction }: ClientHomeProps) {
    const router = useRouter()

    const handleCapture = async (text: string) => {
        // 1. Call Server Action
        await onCaptureAction(text)

        // 2. Refresh Server Data (The server action revalidatePath might satisfy this, 
        // but router.refresh() ensures client sees it if needed)
        // router.refresh() 
    }

    return (
        <>
            <UniversalInput onCapture={handleCapture} />
            <TimelineFeed initialEvents={initialEvents} />
        </>
    )
}
