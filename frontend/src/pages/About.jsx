import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { aboutData } from '../data/aboutData'

const TABS = [
  { key: 'company', label: 'Company' },
  { key: 'project', label: 'Project' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'mission', label: 'Mission & Vision' },
]

// Premium dark palette for leadership section
const L = {
  bg: '#0C1222',
  card: '#111B2E',
  cardHover: '#162035',
  accent: '#00D4AA',
  accentDim: 'rgba(0,212,170,0.12)',
  gold: '#F0C040',
  text: '#E8ECF1',
  textDim: '#8892A4',
  border: 'rgba(255,255,255,0.06)',
  glow: '0 0 40px rgba(0,212,170,0.08)',
}

function LeaderAvatar({ src, name, size = 120 }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
  if (src) {
    return (
      <div style={{ position: 'relative', width: size, height: size }}>
        <img src={src} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${L.accent}30` }} />
        <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: `2px solid ${L.accent}15`, pointerEvents: 'none' }} />
      </div>
    )
  }
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div style={{
        width: size, height: size, borderRadius: '50%',
        background: `linear-gradient(135deg, ${L.accent}30, #3B4B6B40)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: `3px solid ${L.accent}20`,
        boxShadow: L.glow,
      }}>
        <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: size * 0.32, color: L.accent }}>{initials}</span>
      </div>
      <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: `1px solid ${L.accent}10`, pointerEvents: 'none' }} />
    </div>
  )
}

function LeaderSocial({ href, label, icon }) {
  if (!href || href.startsWith('[FILL')) return null
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={label}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 14px', borderRadius: 20,
        fontSize: 11, fontWeight: 600, color: L.accent,
        background: L.accentDim, border: `1px solid ${L.accent}20`,
        textDecoration: 'none', transition: 'all 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = L.accent + '25'; e.currentTarget.style.borderColor = L.accent + '40' }}
      onMouseLeave={e => { e.currentTarget.style.background = L.accentDim; e.currentTarget.style.borderColor = L.accent + '20' }}>
      {icon} {label}
    </a>
  )
}

function CompanyTab() {
  const d = aboutData.company
  const isPlaceholder = d.name.startsWith('[FILL')
  return (
    <div>
      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, #0A837E)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 12px rgba(15,107,102,0.2)' }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 26, color: 'white' }}>J</span>
          </div>
          <div>
            <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: isPlaceholder ? C.subtle : C.ink }}>{isPlaceholder ? 'Company Name' : d.name}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{d.tagline}</div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 0 }}>{d.description}</p>
      </div>

      <div style={{ ...css.card, marginBottom: 16, borderLeft: `3px solid ${C.teal}` }}>
        <div style={css.statLabel}>What We Do</div>
        <p style={{ fontSize: 13, color: C.ink, lineHeight: 1.7, margin: 0 }}>{d.whatWeDo}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[
          ['Industry', d.industry],
          ['Founded', d.founded],
        ].map(([k, v]) => (
          <div key={k} style={{ ...css.card }}>
            <div style={css.statLabel}>{k}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ ...css.card, marginTop: 16 }}>
        <div style={css.sectionTitle}>Problems We Solve</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {d.problems.map((p, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ fontFamily: font.mono, fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: C.rustLight, color: C.rust, flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
              <span style={{ fontSize: 13, color: C.muted, lineHeight: 1.5 }}>{p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProjectTab() {
  const d = aboutData.project
  return (
    <div>
      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={{ fontFamily: font.display, fontSize: 18, fontWeight: 700, color: C.ink, marginBottom: 8 }}>{d.name}</div>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 12 }}>{d.overview}</p>
        <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.7 }}>{d.solution}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={{ ...css.card, borderLeft: `3px solid ${C.teal}` }}>
          <div style={css.statLabel}>Purpose</div>
          <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.6 }}>{d.purpose}</div>
        </div>
        <div style={{ ...css.card, borderLeft: `3px solid ${C.rust}` }}>
          <div style={css.statLabel}>Problem Statement</div>
          <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.6 }}>{d.problemStatement}</div>
        </div>
      </div>

      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={css.sectionTitle}>Key Features</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
          {d.features.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 10px', borderRadius: 4, background: C.paper }}>
              <span style={{ color: C.teal, fontSize: 12, flexShrink: 0, marginTop: 1 }}>✓</span>
              <span style={{ fontSize: 12, color: C.ink, lineHeight: 1.4 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={css.sectionTitle}>Target Users</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {d.targetUsers.map((u, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 10px', borderRadius: 4, background: C.paper }}>
              <span style={{ fontFamily: font.mono, fontSize: 10, fontWeight: 700, color: C.indigo, width: 20 }}>{i + 1}.</span>
              <span style={{ fontSize: 12, color: C.muted }}>{u}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...css.card }}>
        <div style={css.sectionTitle}>Tech Stack</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {Object.entries(d.techStack).map(([cat, items]) => (
            <div key={cat}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.teal, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{cat}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {items.map(item => (
                  <span key={item} style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: C.tealLight, color: C.teal, fontFamily: font.mono }}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function LeadershipTab() {
  const leaders = aboutData.leadership
  return (
    <div style={{
      margin: '0 -36px',
      padding: '40px 36px',
      background: `linear-gradient(165deg, ${L.bg} 0%, #0E1628 40%, #111D32 100%)`,
      borderRadius: 0,
      minHeight: 400,
    }}>
      {/* Section header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 40, height: 1, background: `linear-gradient(90deg, transparent, ${L.accent})` }} />
          <span style={{ fontFamily: font.mono, fontSize: 10, fontWeight: 700, color: L.accent, letterSpacing: '0.15em', textTransform: 'uppercase' }}>The People Behind</span>
          <div style={{ width: 40, height: 1, background: `linear-gradient(90deg, ${L.accent}, transparent)` }} />
        </div>
        <h2 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: L.text, letterSpacing: '-0.02em', margin: 0 }}>
          Leadership
        </h2>
      </div>

      {/* Leader cards */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${leaders.length}, 1fr)`, gap: 24, maxWidth: 900, margin: '0 auto' }}>
        {leaders.map((person, i) => {
          const isPlaceholder = person.name.startsWith('[FILL')
          return (
            <div key={i} style={{
              background: L.card,
              border: `1px solid ${L.border}`,
              borderRadius: 16,
              padding: '36px 28px 28px',
              textAlign: 'center',
              transition: 'all 0.25s ease',
              position: 'relative',
              overflow: 'hidden',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = L.cardHover; e.currentTarget.style.borderColor = L.accent + '20'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = L.card; e.currentTarget.style.borderColor = L.border; e.currentTarget.style.transform = 'translateY(0)' }}>

              {/* Subtle corner accent */}
              <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${L.accent}08, transparent 70%)`, pointerEvents: 'none' }} />

              {/* Avatar */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                <LeaderAvatar src={person.photo} name={isPlaceholder ? String(i + 1) : person.name} size={110} />
              </div>

              {/* Name */}
              <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: isPlaceholder ? L.textDim : L.text, marginBottom: 4 }}>
                {isPlaceholder ? `[Founder ${i + 1}]` : person.name}
              </div>

              {/* Role */}
              <div style={{ fontSize: 12, fontWeight: 600, color: L.accent, marginBottom: 4, letterSpacing: '0.02em' }}>
                {isPlaceholder ? 'Position' : person.role}
              </div>

              {/* Tagline */}
              {!isPlaceholder && person.tagline && (
                <div style={{ fontSize: 11, color: L.textDim, fontStyle: 'italic', marginBottom: 16 }}>
                  {person.tagline}
                </div>
              )}

              {/* Divider */}
              <div style={{ width: 40, height: 2, background: `linear-gradient(90deg, transparent, ${L.accent}40, transparent)`, margin: '0 auto 16px' }} />

              {/* Bio */}
              <p style={{ fontSize: 12, color: L.textDim, lineHeight: 1.6, marginBottom: 16, minHeight: 40 }}>
                {isPlaceholder ? 'Bio details coming soon.' : person.bio}
              </p>

              {/* Stats row */}
              {!isPlaceholder && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 16 }}>
                  {person.experience && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: font.mono, fontSize: 14, fontWeight: 700, color: L.gold }}>{person.experience}</div>
                      <div style={{ fontSize: 9, color: L.textDim, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2 }}>Experience</div>
                    </div>
                  )}
                  {person.education && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: font.mono, fontSize: 11, fontWeight: 600, color: L.text, maxWidth: 100, lineHeight: 1.3 }}>{person.education}</div>
                      <div style={{ fontSize: 9, color: L.textDim, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2 }}>Education</div>
                    </div>
                  )}
                </div>
              )}

              {/* Skills */}
              {!isPlaceholder && person.skills && person.skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center', marginBottom: 16 }}>
                  {person.skills.map(s => (
                    <span key={s} style={{
                      fontSize: 10, fontWeight: 600, padding: '3px 10px', borderRadius: 12,
                      background: L.accentDim, color: L.accent,
                      border: `1px solid ${L.accent}15`,
                      fontFamily: font.mono,
                    }}>{s}</span>
                  ))}
                </div>
              )}

              {/* Highlights */}
              {!isPlaceholder && person.highlights && person.highlights.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  {person.highlights.map((h, j) => (
                    <div key={j} style={{ fontSize: 11, color: L.textDim, padding: '4px 0', display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                      <span style={{ color: L.accent, fontSize: 8 }}>◆</span> {h}
                    </div>
                  ))}
                </div>
              )}

              {/* Social links */}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 'auto' }}>
                <LeaderSocial href={person.linkedin} label="LinkedIn" icon="in" />
                <LeaderSocial href={person.github} label="GitHub" icon="GH" />
                <LeaderSocial href={person.portfolio} label="Portfolio" icon="↗" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MissionTab() {
  const d = aboutData.company
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ ...css.card, borderTop: `3px solid ${C.teal}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Our Mission</div>
          <p style={{ fontSize: 14, color: C.ink, lineHeight: 1.7, fontWeight: 500 }}>{d.mission}</p>
        </div>
        <div style={{ ...css.card, borderTop: `3px solid ${C.indigo}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Our Vision</div>
          <p style={{ fontSize: 14, color: C.ink, lineHeight: 1.7, fontWeight: 500 }}>{d.vision}</p>
        </div>
      </div>

      <div style={{ ...css.card, marginTop: 20 }}>
        <div style={css.sectionTitle}>Organization Structure</div>
        <OrgChart />
      </div>
    </div>
  )
}

function OrgChart() {
  const org = aboutData.orgStructure
  return (
    <div style={{ padding: '16px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
        <OrgNode title={org.title} color={C.teal} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
        <div style={{ width: 2, height: 24, background: C.border }} />
      </div>
      {org.children.map((child, i) => (
        <div key={i}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
            <OrgNode title={child.title} subtitle={child.subtitle} color={C.indigo} />
          </div>
        </div>
      ))}
    </div>
  )
}

function OrgNode({ title, subtitle, color }) {
  return (
    <div style={{
      padding: '10px 24px',
      borderRadius: 6,
      background: color + '10',
      border: `1px solid ${color}30`,
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 13, fontWeight: 700, color, fontFamily: font.display }}>{title}</div>
      {subtitle && <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{subtitle}</div>}
    </div>
  )
}

const TAB_COMPONENTS = {
  company: CompanyTab,
  project: ProjectTab,
  leadership: LeadershipTab,
  mission: MissionTab,
}

export default function About() {
  const [activeTab, setActiveTab] = useState('company')
  const TabContent = TAB_COMPONENTS[activeTab]

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>About Us</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Who we are, what we built, and why it matters</p>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: `2px solid ${C.border}`, paddingBottom: 0 }}>
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 18px', borderRadius: '6px 6px 0 0', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
              background: activeTab === tab.key ? 'white' : 'transparent',
              color: activeTab === tab.key ? C.teal : C.muted,
              borderBottom: activeTab === tab.key ? `2px solid white` : '2px solid transparent',
              marginBottom: activeTab === tab.key ? -2 : 0,
              transition: 'all 0.15s',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      <TabContent />
    </div>
  )
}
