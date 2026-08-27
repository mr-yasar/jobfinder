import { useState, useEffect, useCallback } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { C, font } from '../lib/theme'

const localIcons = {
  dashboard: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  jobs: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 7V5a2 2 0 00-2 2h-4a2 2 0 00-2 2v2"/>
    </svg>
  ),
  compare: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>
    </svg>
  ),
  tracker: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  ),
  alerts: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
    </svg>
  ),
  kanban: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18" />
    </svg>
  ),
  company: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22V18H15V22M8 6H10M14 6H16M8 10H10M14 10H16M8 14H10M14 14H16" />
    </svg>
  ),
  analyzer: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
    </svg>
  ),
  ats: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </svg>
  ),
  quality: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  roast: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/>
    </svg>
  ),
  plan: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M9 16l2 2 4-4"/>
    </svg>
  ),
  trending: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 6l-9.5 9.5-5-5L1 18M17 6h6v6"/>
    </svg>
  ),
  followUp: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
    </svg>
  ),
  thankYou: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
    </svg>
  ),
  builder: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
  ),
  cover: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/>
    </svg>
  ),
  tailor: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/>
    </svg>
  ),
  pitch: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 11h20M2 17h20M5 5h14a2 2 0 012 2v2H3V7a2 2 0 012-2z"/>
    </svg>
  ),
  cert: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2.5 3 6 3s6-1 6-3v-5"/>
    </svg>
  ),
  outreach: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
    </svg>
  ),
  mock: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v1a7 7 0 01-14 0v-1M12 19v4M8 23h8"/>
    </svg>
  ),
  linkedinScore: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>
    </svg>
  ),
  salary: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
    </svg>
  ),
  progress: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10M12 20V4M6 20v-6"/>
    </svg>
  ),
  networking: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
    </svg>
  ),
  assistant: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/>
    </svg>
  ),
  copilot: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
  ),
  report: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
    </svg>
  ),
  profile: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  premium: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  ),
  about: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
    </svg>
  ),
  settings: (color) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  )
}

const sections = [
  { label: 'OVERVIEW', items: [
    { path: '/', label: 'Dashboard', icon: localIcons.dashboard },
  ]},
  { label: 'DISCOVER', items: [
    { path: '/jobs', label: 'Jobs', icon: localIcons.jobs },
    { path: '/compare', label: 'Compare', icon: localIcons.compare },
    { path: '/tracker', label: 'Tracker', icon: localIcons.tracker },
    { path: '/job-alerts', label: 'Job Alerts', icon: localIcons.alerts },
    { path: '/kanban', label: 'Kanban Board', icon: localIcons.kanban },
    { path: '/company-research', label: 'Company Intel', icon: localIcons.company },
  ]},
  { label: 'TOOLS', items: [
    { path: '/jd-analyzer', label: 'JD Analyzer', icon: localIcons.analyzer },
    { path: '/ats-checker', label: 'ATS Score', icon: localIcons.ats },
    { path: '/resume-quality', label: 'Resume Quality', icon: localIcons.quality },
    { path: '/resume-roast', label: 'Resume Roast', icon: localIcons.roast },
    { path: '/daily-plan', label: 'Daily Plan', icon: localIcons.plan },
    { path: '/skills-trending', label: 'Skills Trending', icon: localIcons.trending },
    { path: '/follow-up', label: 'Follow-ups', icon: localIcons.followUp },
    { path: '/thank-you', label: 'Thank You Notes', icon: localIcons.thankYou },
  ]},
  { label: 'BUILD', items: [
    { path: '/resume-builder', label: 'Resume Builder', icon: localIcons.builder },
    { path: '/cover-letter', label: 'Cover Letter', icon: localIcons.cover },
    { path: '/tailor-resume', label: 'Tailor Resume', icon: localIcons.tailor },
    { path: '/elevator-pitch', label: 'Elevator Pitch', icon: localIcons.pitch },
    { path: '/certifications', label: 'Certifications', icon: localIcons.cert },
    { path: '/linkedin-outreach', label: 'LinkedIn Outreach', icon: localIcons.outreach },
  ]},
  { label: 'PREPARE', items: [
    { path: '/mock-interview', label: 'Mock Interview', icon: localIcons.mock },
    { path: '/linkedin-score', label: 'LinkedIn Score', icon: localIcons.linkedinScore },
    { path: '/salary-benchmark', label: 'Salary Data', icon: localIcons.salary },
    { path: '/career-progress', label: 'Progress', icon: localIcons.progress },
    { path: '/networking', label: 'Networking', icon: localIcons.networking },
    { path: '/career-assistant', label: 'AI Assistant', icon: localIcons.assistant },
    { path: '/ai-copilot', label: 'AI Copilot', icon: localIcons.copilot },
    { path: '/weekly-report', label: 'Weekly Report', icon: localIcons.report },
  ]},
  { label: '', items: [
    { path: '/profile', label: 'Profile', icon: localIcons.profile },
    { path: '/premium', label: 'Pricing', icon: localIcons.premium },
    { path: '/about', label: 'About Us', icon: localIcons.about },
    { path: '/settings', label: 'Settings', icon: localIcons.settings },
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
          {sections.map((section, si) => {
            const isSectionActive = section.items.some(item => {
              if (item.path === '/') return location.pathname === '/'
              return location.pathname.startsWith(item.path)
            })

            return (
              <div key={si}>
                {section.label && !collapsed && (
                  <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em', padding: '14px 12px 5px', textTransform: 'uppercase' }}>{section.label}</div>
                )}
                <div className={!collapsed && isSectionActive ? 'sidebar-section-glow' : ''}>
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
                          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{item.icon(isActive ? '#60A5FA' : '#8B93A1')}</span>
                          {!collapsed && <span>{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
                {si < sections.length - 1 && !collapsed && <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '4px 12px' }} />}
              </div>
            )
          })}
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
