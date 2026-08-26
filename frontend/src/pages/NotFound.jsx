import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 40 }}>
      <div style={{ fontSize: 72, fontWeight: 800, color: '#2563EB', lineHeight: 1, marginBottom: 8 }}>404</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Page Not Found</div>
      <div style={{ fontSize: 14, color: '#64748B', marginBottom: 24, maxWidth: 360 }}>
        The page you're looking for doesn't exist or has been moved.
      </div>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 8, background: '#2563EB', color: 'white', fontWeight: 600, fontSize: 14, textDecoration: 'none', transition: 'background 150ms ease' }}
        onMouseEnter={e => e.currentTarget.style.background = '#1D4ED8'}
        onMouseLeave={e => e.currentTarget.style.background = '#2563EB'}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        Back to Dashboard
      </Link>
    </div>
  )
}
