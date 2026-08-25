import { NavLink } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { C, font, icons } from '../lib/theme'

const nav = [
  { path: '/', label: 'Dashboard', icon: icons.dashboard },
  { path: '/jobs', label: 'Jobs', icon: icons.jobs },
  { path: '/tracker', label: 'Tracker', icon: icons.tracker },
  { path: '/compare', label: 'Compare', icon: icons.compare },
  { path: '/jd-analyzer', label: 'JD Analyzer', icon: icons.jd },
  { path: '/daily-plan', label: 'Daily Plan', icon: icons.plan },
  { path: '/profile', label: 'Profile', icon: icons.profile },
  { path: '/about', label: 'About Us', icon: icons.about },
  { path: '/settings', label: 'Settings', icon: icons.trash },
]

export default function Layout({ children, user }) {
  const { signOut } = useAuth()

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }} className="app-layout">
      <aside style={{ width: 210, background: C.sidebar, position: 'fixed', height: '100vh', display: 'flex', flexDirection: 'column', zIndex: 20 }} className="app-sidebar">
        <div style={{ padding: '22px 18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 7, background: `linear-gradient(135deg, ${C.teal}, #0A837E)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(15,107,102,0.3)' }}>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: 'white' }}>J</span>
            </div>
            <div>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: 'white', letterSpacing: '-0.02em' }}>JobFit</span>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: C.teal, letterSpacing: '-0.02em' }}>AI</span>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto' }}>
          {nav.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                borderRadius: 6, fontSize: 13, fontWeight: 500, textDecoration: 'none',
                color: isActive ? 'white' : C.subtle,
                background: isActive ? 'rgba(15,107,102,0.18)' : 'transparent',
                marginBottom: 2, transition: 'all 0.1s',
              })}>
              {item.icon(isActive => isActive ? C.teal : C.subtle)}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 24, height: 24, borderRadius: 5, background: C.teal, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'white' }}>
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
            </div>
          </div>
          <button onClick={signOut} style={{ width: '100%', padding: '6px 0', borderRadius: 5, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: C.subtle, fontSize: 11, fontWeight: 500, cursor: 'pointer', transition: 'all 0.1s' }}
            onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.color = 'white' }}
            onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = C.subtle }}>
            Sign out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, marginLeft: 210, padding: '28px 36px', maxWidth: 1100 }} className="app-main">
        {children}
      </main>
    </div>
  )
}
