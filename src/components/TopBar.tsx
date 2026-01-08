import Link from 'next/link'

export default function TopBar() {
    return (
        <header style={{
            padding: '20px 0',
            marginBottom: '40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        }}>
            <Link href="/" style={{
                fontWeight: 600,
                fontSize: '14px',
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)'
            }}>
                LUME
            </Link>

            <div style={{ display: 'flex', gap: '20px' }}>
                <Link href="/contexts" style={{
                    fontSize: '14px',
                    color: 'var(--text-tertiary)',
                    textDecoration: 'none'
                }}>
                    Projects
                </Link>
            </div>
        </header>
    )
}
