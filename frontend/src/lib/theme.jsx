export const C = {
  paper: '#FAFAF8',
  ink: '#1B1F23',
  teal: '#0F6B66',
  tealLight: '#E8F5F4',
  indigo: '#3B4B6B',
  indigoLight: '#E8ECF1',
  amber: '#C97A2B',
  amberLight: '#FDF3E7',
  rust: '#B04632',
  rustLight: '#F9EDEB',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  muted: '#6B7280',
  subtle: '#9CA3AF',
  faint: '#D1D5DB',
  superDream: { bg: '#FEE2E2', fg: '#991B1B', border: '#FECACA' },
  dream: { bg: '#FEF3C7', fg: '#92400E', border: '#FDE68A' },
  elite: { bg: '#D1FAE5', fg: '#065F46', border: '#A7F3D0' },
  sidebar: '#141820',
  sidebarHover: '#1C2130',
}

export const font = {
  display: '"Space Grotesk", system-ui, sans-serif',
  body: '"Inter", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
}

export const css = {
  card: {
    background: 'white',
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: 20,
  },
  divider: {
    height: 1,
    background: C.border,
    margin: '20px 0',
  },
  sectionTitle: {
    fontFamily: font.display,
    fontSize: 14,
    fontWeight: 600,
    color: C.ink,
    marginBottom: 12,
    letterSpacing: '-0.01em',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: 600,
    color: C.subtle,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: `1px solid ${C.border}`,
    borderRadius: 6,
    fontSize: 14,
    fontFamily: font.body,
    color: C.ink,
    background: 'white',
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  btn: {
    primary: {
      background: C.teal,
      color: 'white',
      padding: '10px 20px',
      borderRadius: 6,
      border: 'none',
      fontSize: 13,
      fontWeight: 600,
      fontFamily: font.body,
      cursor: 'pointer',
    },
    secondary: {
      background: C.indigo,
      color: 'white',
      padding: '10px 20px',
      borderRadius: 6,
      border: 'none',
      fontSize: 13,
      fontWeight: 600,
      fontFamily: font.body,
      cursor: 'pointer',
    },
  },
  tag: (bg, fg, border) => ({
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 8px',
    borderRadius: 4,
    fontSize: 11,
    fontWeight: 600,
    fontFamily: font.mono,
    background: bg,
    color: fg,
    border: border ? `1px solid ${border}` : 'none',
  }),

  // --- Shared Layout Patterns ---
  pageHeader: {
    marginBottom: 8,
    animation: 'fadeInUp 400ms ease-out',
  },
  pageTitle: {
    fontFamily: font.display,
    fontSize: 28,
    fontWeight: 700,
    color: '#0F172A',
    letterSpacing: '-0.02em',
  },
  pageSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  truncate: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  monoValue: {
    fontFamily: font.mono,
    fontSize: 11,
    fontWeight: 600,
    color: C.ink,
  },
  tableHeader: {
    fontSize: 10,
    fontWeight: 700,
    color: C.subtle,
    letterSpacing: '0.08em',
  },
  skillMatched: {
    fontSize: 9,
    fontWeight: 600,
    padding: '2px 5px',
    borderRadius: 3,
    background: C.tealLight,
    color: C.teal,
    fontFamily: font.mono,
  },
  skillMissing: {
    fontSize: 9,
    fontWeight: 600,
    padding: '2px 5px',
    borderRadius: 3,
    background: C.rustLight,
    color: C.rust,
    fontFamily: font.mono,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: C.muted,
    marginBottom: 6,
    display: 'block',
  },
  flexRow: (gap = 8) => ({
    display: 'flex',
    alignItems: 'center',
    gap,
  }),
  cardHover: {
    transition: 'transform 200ms ease, box-shadow 300ms ease',
  },
  cardSection: {
    background: 'white',
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
}

// SVG icons as components
export const icons = {
  dashboard: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  jobs: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
    </svg>
  ),
  jd: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>
    </svg>
  ),
  plan: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M9 16l2 2 4-4"/>
    </svg>
  ),
  profile: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  upload: (color = C.muted) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>
    </svg>
  ),
  edit: (color = C.muted) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  arrow: (color = C.muted) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>
    </svg>
  ),
  tracker: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  ),
  compare: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>
    </svg>
  ),
  download: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>
    </svg>
  ),
  trash: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
    </svg>
  ),
  about: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
    </svg>
  ),
  ats: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  ),
  coverLetter: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/>
    </svg>
  ),
  tailor: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
  ),
  premium: (color = C.muted) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  ),
}
