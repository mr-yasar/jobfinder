import { useState, useEffect, useCallback } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { C, font, icons } from '../lib/theme'

const sections = [
  { label: 'OVERVIEW', items: [
    { path: '/', label: 'Dashboard', icon: icons.dashboard },
  ]},
  { label: 'DISCOVER', items: [
    { path: '/jobs', label: 'Jobs', icon: icons.jobs },
    { path: '/compare', label: 'Compare', icon: icons.compare },
    { path: '/tracker', label: 'Tracker', icon: icons.tracker },
    { path: '/job-alerts', label: 'Job Alerts', icon: icons.plan },
    { path: '/kanban', label: 'Kanban Board', icon: icons.tracker },
    { path: '/company-research', label: 'Company Intel', icon: icons.about },
  ]},
  { label: 'TOOLS', items: [
    { path: '/jd-analyzer', label: 'JD Analyzer', icon: icons.jd },
    { path: '/ats-checker', label: 'ATS Score', icon: icons.ats },
    { path: '/resume-quality', label: 'Resume Quality', icon: icons.upload },
    { path: '/resume-roast', label: 'Resume Roast', icon: icons.trash },
    { path: '/daily-plan', label: 'Daily Plan', icon: icons.plan },
    { path: '/skills-trending', label: 'Skills Trending', icon: icons.plan },
    { path: '/follow-up', label: 'Follow-ups', icon: icons.plan },
    { path: '/thank-you', label: 'Thank You Notes', icon: icons.coverLetter },
  ]},
  { label: 'BUILD', items: [
    { path: '/resume-builder', label: 'Resume Builder', icon: icons.upload },
    { path: '/cover-letter', label: 'Cover Letter', icon: icons.coverLetter },
    { path: '/tailor-resume', label: 'Tailor Resume', icon: icons.tailor },
    { path: '/elevator-pitch', label: 'Elevator Pitch', icon: icons.about },
    { path: '/certifications', label: 'Certifications', icon: icons.about },
    { path: '/linkedin-outreach', label: 'LinkedIn Outreach', icon: icons.about },
  ]},
  { label: 'PREPARE', items: [
    { path: '/mock-interview', label: 'Mock Interview', icon: icons.jd },
    { path: '/linkedin-score', label: 'LinkedIn Score', icon: icons.about },
    { path: '/salary-benchmark', label: 'Salary Data', icon: icons.about },
    { path: '/career-progress', label: 'Progress', icon: icons.plan },
    { path: '/networking', label: 'Networking', icon: icons.about },
    { path: '/career-assistant', label: 'AI Assistant', icon: icons.about },
    { path: '/ai-copilot', label: 'AI Copilot', icon: icons.jd },
    { path: '/weekly-report', label: 'Weekly Report', icon: icons.plan },
  ]},
  { label: '', items: [
    { path: '/profile', label: 'Profile', icon: icons.profile },
    { path: '/premium', label: 'Pricing', icon: icons.premium },
    { path: '/about', label: 'About Us', icon: icons.about },
    { path: '/settings', label: 'Settings', icon: icons.trash },
  ]},
]

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

export default function Layout({ children, user }) {
  const { signOut } = useAuth()
  const location = useLocation()
  const isMobile = useIsMobile()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Auto-collapse on mobile
  useEffect(() => {
    if (isMobile) setCollapsed(true)
  }, [isMobile])

  // Close mobile sidebar on navigation
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const toggleSidebar = useCallback(() => {
    if (isMobile) setMobileOpen(prev => !prev)
    else setCollapsed(prev => !prev)
  }, [isMobile])

  const sidebarWidth = collapsed ? 60 : 220

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }} className="app-layout">
      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 19, backdropFilter: 'blur(2px)',
          }}
          className="sidebar-overlay"
        />
      )}

      {/* Mobile hamburger */}
      {isMobile && !mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          style={{
            position: 'fixed', top: 12, left: 12, zIndex: 30,
            width: 40, height: 40, borderRadius: 10,
            background: C.paper, border: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
          className="mobile-hamburger"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="2" strokeLinecap="round">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
      )}

      <aside
        style={{
          width: isMobile ? 240 : sidebarWidth,
          background: 'linear-gradient(180deg, #0F172A 0%, #1A1F2E 100%)',
          position: 'fixed',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 20,
          transition: isMobile
            ? (mobileOpen ? 'transform 200ms cubic-bezier(0.4,0,0.2,1)' : 'none')
            : 'width 200ms cubic-bezier(0.4,0,0.2,1)',
          borderRight: '1px solid rgba(255,255,255,0.04)',
          transform: isMobile ? (mobileOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
        }}
        className="app-sidebar"
      >
        {/* Logo */}
        <div style={{ padding: collapsed ? '16px 12px 14px' : '18px 18px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(37,99,235,0.3)', flexShrink: 0, transition: 'all 200ms ease' }}>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 16, color: 'white' }}>J</span>
            </div>
            {!collapsed && (
              <div style={{ animation: 'fadeIn 200ms ease-out' }}>
                <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 16, color: 'white', letterSpacing: '-0.02em' }}>JobFit</span>
                <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 16, color: '#60A5FA', letterSpacing: '-0.02em' }}>AI</span>
              </div>
            )}
            <button
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
              aria-expanded={!collapsed}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 4, borderRadius: 4, transition: 'all 150ms ease', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={e => e.currentTarget.style.color = 'white'}
              onMouseLeave={e => e.currentTarget.style.color = '#64748B'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {collapsed ? <><path d="M9 18l6-6-6-6"/></> : <><path d="M15 18l-6-6 6-6"/></>}
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" style={{ flex: 1, padding: '6px 6px', overflowY: 'auto', overflowX: 'hidden' }}>
          {sections.map((section, si) => (
            <div key={si}>
              {section.label && !collapsed && (
                <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em', padding: '14px 12px 5px', textTransform: 'uppercase' }}>{section.label}</div>
              )}
              {section.items.map(item => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: collapsed ? '8px 10px' : '7px 12px',
                    fontSize: 12.5, fontWeight: 500, textDecoration: 'none',
                    color: isActive ? 'white' : '#8B93A1',
                    marginBottom: 1,
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    borderRadius: 6,
                    transition: 'background 150ms ease',
                  })}
                  title={collapsed ? item.label : undefined}>
                  {({ isActive }) => (
                    <>
                      <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{item.icon(isActive ? '#2563EB' : '#8B93A1')}</span>
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
              {si < sections.length - 1 && !collapsed && <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '4px 12px' }} />}
            </div>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: collapsed ? '10px 8px 12px' : '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0 }}>
              {user.email?.[0]?.toUpperCase() || '?'}
            </div>
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
              </div>
            )}
          </div>
          <button onClick={signOut}
            style={{
              width: '100%', padding: '6px 0',
              borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
              background: 'transparent', color: '#6B7280', fontSize: 11, fontWeight: 500,
              cursor: 'pointer', transition: 'all 150ms ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'white' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6B7280' }}>
            {collapsed ? '✕' : 'Sign out'}
          </button>
        </div>
      </aside>

      <main style={{
        flex: 1,
        marginLeft: isMobile ? 0 : sidebarWidth,
        padding: isMobile ? '16px' : '24px 32px',
        maxWidth: 1100,
        transition: isMobile ? 'none' : 'margin-left 200ms cubic-bezier(0.4,0,0.2,1)',
        paddingTop: isMobile ? 60 : 24,
      }} className="app-main">
        {children}
      </main>
    </div>
  )
}
