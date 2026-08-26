import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { C, font } from '../lib/theme'

export default function PublicLayout({ children }) {
  const { user, signOut } = useAuth()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 30,
        background: 'rgba(250,250,248,0.85)', backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 28px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 30, height: 30, borderRadius: 7, background: `linear-gradient(135deg, ${C.teal}, #0A837E)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(15,107,102,0.3)' }}>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: 'white' }}>J</span>
            </div>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 17, letterSpacing: '-0.02em' }}>
              <span style={{ color: C.ink }}>JobFit</span><span style={{ color: C.teal }}>AI</span>
            </span>
          </Link>
          <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Link to="/about" style={{ fontSize: 13, fontWeight: 500, color: C.muted, textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.target.style.color = C.ink} onMouseLeave={e => e.target.style.color = C.muted}>About</Link>
            {user ? (
              <>
                <Link to="/" style={{ fontSize: 13, fontWeight: 500, color: C.muted, textDecoration: 'none' }}
                  onMouseEnter={e => e.target.style.color = C.ink} onMouseLeave={e => e.target.style.color = C.muted}>Dashboard</Link>
                <button onClick={signOut} style={{ padding: '6px 16px', borderRadius: 6, border: `1px solid ${C.border}`, background: 'white', color: C.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Sign out</button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/signin" style={{ padding: '6px 16px', borderRadius: 6, border: `1px solid ${C.border}`, background: 'white', color: C.muted, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
                <Link to="/signup" style={{ padding: '6px 16px', borderRadius: 6, background: C.teal, color: 'white', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>Get started</Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main style={{ flex: 1 }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: '28px 0', background: '#FAFAF8' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: C.subtle }}>
            © 2026 JobFit AI. Built for job seekers who want clarity, not volume.
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/about" style={{ fontSize: 12, color: C.subtle, textDecoration: 'none' }}>About</Link>
            <Link to="/signin" style={{ fontSize: 12, color: C.subtle, textDecoration: 'none' }}>Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
