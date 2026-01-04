import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lume',
  description: 'Zero-friction capture.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <div className="lume-container">
          {children}
        </div>
      </body>
    </html>
  )
}
