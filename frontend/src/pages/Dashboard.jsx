import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { C, font, css } from '../lib/theme'
import { apiFetch, safeUrl } from '../lib/api'
import FitDial from '../components/FitDial'
import { SkeletonDashboard } from '../components/Skeleton'


const TN_CITIES = ['chennai','coimbatore','madurai','trichy','salem','tirunelveli','erode','vellore','hosur','namakkal','karur','chengalpattu']
const SOUTH_CITIES = ['bangalore','bengaluru','mysore','kochi','thiruvananthapuram','trivandrum','hyderabad','visakhapatnam','vijayawada','secunderabad','warangal','mangalore','hubli']
const INDIA_CITIES = ['delhi','noida','mumbai','pune','kolkata','jaipur','lucknow','chandigarh','ahmedabad','indore','bhopal']

function classifyJob(job) {
  const loc = (job.location || '').toLowerCase()
  if (TN_CITIES.some(c => loc.includes(c))) return 'tamilnadu'
  if (SOUTH_CITIES.some(c => loc.includes(c)) || INDIA_CITIES.some(c => loc.includes(c)) || loc.includes('india')) return 'india'
  return 'remote'
}

const TIER_COLORS = {
  super_dream: { bg: '#FEE2E2', fg: '#991B1B', label: 'SUPER DREAM' },
  dream: { bg: '#FEF3C7', fg: '#92400E', label: 'DREAM' },
}

function JobRow({ job }) {
  const tier = TIER_COLORS[job.company_tier]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid #F1F5F9', transition: 'all 150ms ease', cursor: 'default', borderRadius: 4 }}
      onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.transform = 'translateX(2px)' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateX(0)' }}>
      <div style={{ flexShrink: 0 }}><FitDial score={job.fit.score} size={38} showDisclaimer={false} showLabel={false} variant="default" /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', ...css.truncate, marginBottom: 1 }}>
          {job.url ? <a href={safeUrl(job.url)} target="_blank" rel="noopener noreferrer" style={{ color: '#0F172A', textDecoration: 'none', transition: 'color 150ms' }}
            onMouseEnter={e => e.target.style.color = '#2563EB'}
            onMouseLeave={e => e.target.style.color = '#0F172A'}>{job.title}</a> : job.title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#64748B' }}>
          <span>{job.company}</span>
          {job.salary_min > 0 && <span style={{ fontFamily: font.mono, fontWeight: 600, color: '#0F172A' }}>{job.salary_min}–{job.salary_max} LPA</span>}
        </div>
      </div>
      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
        <FitDial score={job.fit.score} size={42} showDisclaimer={false} showLabel={false} variant="badge" />
        {tier && <span style={{ fontSize: 7, fontWeight: 700, padding: '1px 4px', borderRadius: 2, background: tier.bg, color: tier.fg, letterSpacing: '0.03em' }}>{tier.label}</span>}
      </div>
    </div>
  )
}

function JobColumn({ title, icon, count, jobs, color, linkHref, animDelay = 0 }) {
  return (
    <div style={{
      ...css.card, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column',
      animation: `fadeInUp 600ms ease-out ${animDelay}ms both`,
      transition: 'transform 200ms ease, box-shadow 300ms ease',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
      <div style={{ padding: '14px 16px', borderBottom: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <div>
            <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{title}</div>
            <div style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>{count} jobs found</div>
          </div>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, animation: 'pulse 2s infinite' }} />
      </div>
      <div style={{ flex: 1, overflow: 'auto', maxHeight: 360 }}>
        {jobs.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 8, animation: 'float 3s ease-in-out infinite' }}>📋</div>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>No jobs in this region yet</div>
          </div>
        ) : jobs.map((job, i) => <JobRow key={job.id || i} job={job} />)}
      </div>
      <div style={{ padding: '10px 16px', borderTop: `1px solid ${C.border}`, textAlign: 'center' }}>
        <Link to={linkHref} style={{ fontSize: 11, fontWeight: 600, color, textDecoration: 'none' }}>View all {title.toLowerCase()} jobs →</Link>
      </div>
    </div>
  )
}

function FactorBar({ label, score, color }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 11, color: '#64748B' }}>{label}</span>
        <span style={{ ...css.monoValue }}>{score}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: '#E2E8F0', overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${score}%`, borderRadius: 3,
          background: `linear-gradient(90deg, ${color}, ${color}CC)`,
          transition: 'width 800ms cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: `0 0 8px ${color}30`,
        }} />
      </div>
    </div>
  )
}

function ScoreHistoryChart({ history }) {
  if (!history || history.length < 2) {
    return (
      <div style={{ padding: '32px 20px', textAlign: 'center', background: C.paper, borderRadius: 6 }}>
        <div style={{ fontSize: 20, marginBottom: 6, opacity: 0.2 }}>📈</div>
        <div style={{ fontSize: 12, color: C.subtle }}>Score history will appear after 2+ snapshots. Scores are recorded when you visit the dashboard.</div>
      </div>
    )
  }
  const maxScore = 100
  const w = 500, h = 120, pad = 30
  const xStep = (w - pad * 2) / (history.length - 1)
  const toY = (s) => h - pad - ((s || 0) / maxScore) * (h - pad * 2)

  const readinessPath = history.map((p, i) => `${i === 0 ? 'M' : 'L'}${pad + i * xStep},${toY(p.readiness_score)}`).join(' ')
  const opportunityPath = history.map((p, i) => `${i === 0 ? 'M' : 'L'}${pad + i * xStep},${toY(p.opportunity_score)}`).join(' ')

  return (
    <div style={{ padding: '16px 20px', background: C.paper, borderRadius: 6 }}>
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, fontSize: 11 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: C.teal, borderRadius: 2, display: 'inline-block' }} /> Readiness</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: C.indigo, borderRadius: 2, display: 'inline-block' }} /> Opportunity</span>
        <span style={{ marginLeft: 'auto', color: C.subtle, fontSize: 10 }}>{history.length} snapshots</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 140 }}>
        {[0, 25, 50, 75, 100].map(s => (
          <g key={s}>
            <line x1={pad} y1={toY(s)} x2={w - pad} y2={toY(s)} stroke={C.borderLight} strokeWidth={1} />
            <text x={pad - 4} y={toY(s) + 3} textAnchor="end" fill={C.subtle} fontSize={8} fontFamily="var(--font-mono)">{s}</text>
          </g>
        ))}
        <path d={readinessPath} fill="none" stroke={C.teal} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        <path d={opportunityPath} fill="none" stroke={C.indigo} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {history.map((p, i) => (
          <g key={i}>
            <circle cx={pad + i * xStep} cy={toY(p.readiness_score)} r={3} fill={C.teal} />
            <circle cx={pad + i * xStep} cy={toY(p.opportunity_score)} r={3} fill={C.indigo} />
          </g>
        ))}
      </svg>
    </div>
  )
}

function ProfileCompletion({ profile }) {
  const fields = [
    { key: 'target_role', label: 'Target role', weight: 25 },
    { key: 'skills', label: 'Skills', weight: 30, check: v => Array.isArray(v) && v.length > 0 },
    { key: 'experience_level', label: 'Experience', weight: 15 },
    { key: 'location', label: 'Location', weight: 10 },
    { key: 'education', label: 'Education', weight: 10 },
    { key: 'github', label: 'GitHub/Portfolio', weight: 10, check: v => v && v.length > 5 },
  ]
  let score = 0
  const missing = []
  for (const f of fields) {
    const val = profile?.[f.key]
    const filled = f.check ? f.check(val) : val && val.length > 0
    if (filled) score += f.weight
    else missing.push(f.label)
  }
  const color = score >= 80 ? '#059669' : score >= 50 ? '#D97706' : '#DC2626'

  return (
    <div style={{ ...css.card, marginBottom: 20, borderLeft: `3px solid ${color}`, animation: 'fadeInUp 500ms ease-out 100ms both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>Profile Completeness</div>
        <span style={{ fontFamily: font.mono, fontSize: 13, fontWeight: 700, color }}>{score}%</span>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
        <div style={{
          height: '100%', width: `${score}%`, borderRadius: 4,
          background: `linear-gradient(90deg, ${color}, ${color}CC)`,
          transition: 'width 800ms cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: `0 0 8px ${color}30`,
        }} />
      </div>
      {missing.length > 0 && (
        <div style={{ fontSize: 11, color: '#64748B' }}>
          Add: <span style={{ color: '#D97706', fontWeight: 600 }}>{missing.join(', ')}</span> to improve match accuracy
        </div>
      )}
      {score < 100 && (
        <Link to="/profile" style={{ display: 'inline-block', marginTop: 8, fontSize: 11, fontWeight: 600, color: '#2563EB', textDecoration: 'none', transition: 'color 150ms' }}
          onMouseEnter={e => e.target.style.color = '#1D4ED8'}
          onMouseLeave={e => e.target.style.color = '#2563EB'}>Complete profile →</Link>
      )}
    </div>
  )
}

function OnboardingChecklist({ profile, jobs, appStats }) {
  if (profile && (profile.skills || []).length > 0 && jobs.length > 0) return null
  const steps = [
    { done: profile && profile.target_role, label: 'Set your target role', link: '/profile', icon: '🎯' },
    { done: profile && (profile.skills || []).length > 0, label: 'Add your skills', link: '/profile', icon: '💡' },
    { done: profile && (profile.experience_level), label: 'Set experience level', link: '/profile', icon: '📊' },
    { done: jobs.length > 0, label: 'Browse available jobs', link: '/jobs', icon: '💼' },
    { done: appStats?.total > 0, label: 'Save your first job', link: '/jobs', icon: '📌' },
  ]
  const doneCount = steps.filter(s => s.done).length

  return (
    <div style={{ ...css.card, marginBottom: 20, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', border: '1px solid #BFDBFE', animation: 'fadeInUp 500ms ease-out' }}>
      <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Getting Started</div>
      <div style={{ fontSize: 11, color: '#64748B', marginBottom: 12 }}>{doneCount}/{steps.length} steps complete</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {steps.map((step, i) => (
          <Link key={i} to={step.link} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8,
            background: step.done ? 'rgba(255,255,255,0.7)' : 'white', textDecoration: 'none',
            transition: 'all 150ms ease', border: '1px solid transparent',
          }}
            onMouseEnter={e => { if (!step.done) { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(37,99,235,0.1)' } }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.boxShadow = 'none' }}>
            <span style={{ fontSize: 14 }}>{step.done ? '✅' : step.icon}</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: step.done ? '#94A3B8' : '#0F172A', textDecoration: step.done ? 'line-through' : 'none' }}>{step.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard({ user }) {
  const [profile, setProfile] = useState(null)
  const [jobs, setJobs] = useState([])
  const [readiness, setReadiness] = useState(null)
  const [opportunity, setOpportunity] = useState(null)
  const [skillGaps, setSkillGaps] = useState([])
  const [nextActions, setNextActions] = useState([])
  const [appStats, setAppStats] = useState({ total: 0, byStatus: {} })
  const [altPaths, setAltPaths] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [scoreHistory, setScoreHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [newJobs, setNewJobs] = useState([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const [profileRes, jobsRes, readinessRes, opportunityRes, gapsRes, actionsRes, appsRes, altRes, suggestionsRes, historyRes] = await Promise.allSettled([
          apiFetch('/api/profile'),
          apiFetch('/api/jobs?limit=200'),
          apiFetch('/api/scores/readiness'),
          apiFetch('/api/scores/opportunity'),
          apiFetch('/api/skills/gaps'),
          apiFetch('/api/actions/next'),
          apiFetch('/api/applications/stats'),
          apiFetch('/api/alternatives'),
          apiFetch('/api/outcomes/suggestions'),
          apiFetch('/api/scores/history'),
        ])
        if (cancelled) return
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value)
        if (jobsRes.status === 'fulfilled') setJobs(Array.isArray(jobsRes.value) ? jobsRes.value : jobsRes.value.jobs || [])
        if (readinessRes.status === 'fulfilled') setReadiness(readinessRes.value)
        if (opportunityRes.status === 'fulfilled') setOpportunity(opportunityRes.value)
        if (gapsRes.status === 'fulfilled') {
          const g = gapsRes.value
          setSkillGaps(g && !g.error ? (g.gaps || []) : [])
        }
        if (actionsRes.status === 'fulfilled') setNextActions(Array.isArray(actionsRes.value) ? actionsRes.value : [])
        if (appsRes.status === 'fulfilled') setAppStats(appsRes.value)
        if (altRes.status === 'fulfilled') setAltPaths(Array.isArray(altRes.value) ? altRes.value : [])
        if (suggestionsRes.status === 'fulfilled') setSuggestions(Array.isArray(suggestionsRes.value) ? suggestionsRes.value : [])
        if (historyRes.status === 'fulfilled') setScoreHistory(Array.isArray(historyRes.value) ? historyRes.value : [])

        // Job alerts - detect new jobs since last visit
        const allJobs = jobsRes.status === 'fulfilled' ? (Array.isArray(jobsRes.value) ? jobsRes.value : jobsRes.value?.jobs || []) : []
        const lastVisit = localStorage.getItem('jobfit_last_visit')
        const now = Date.now()
        if (lastVisit && allJobs.length > 0) {
          const lastVisitTime = parseInt(lastVisit)
          const recent = allJobs.filter(j => {
            const created = new Date(j.created_at).getTime()
            return created > lastVisitTime && created < now
          })
          if (recent.length > 0) setNewJobs(recent.slice(0, 5))
        }
        localStorage.setItem('jobfit_last_visit', now.toString())

        // Take a score snapshot in background - error handled silently in production
        try {
          await apiFetch('/api/scores/snapshot', { method: 'POST' })
        } catch (err) {
          console.error('Dashboard snapshot error:', err)
        }
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const scored = [...jobs].sort((a, b) => (b.fit?.score ?? 0) - (a.fit?.score ?? 0))
  const tnJobs = scored.filter(j => classifyJob(j) === 'tamilnadu').slice(0, 10)
  const indiaJobs = scored.filter(j => classifyJob(j) === 'india').slice(0, 10)
  const remoteJobs = scored.filter(j => classifyJob(j) === 'remote').slice(0, 10)

  const readinessFactors = readiness?.factors || {}
  const opportunityFactors = opportunity?.factors || {}

  if (loading) {
    return <SkeletonDashboard />
  }

  return (
    <div className="page-enter" style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      {/* Job Alerts - new jobs since last visit */}
      {newJobs.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20, background: `linear-gradient(135deg, ${C.amberLight}, #FEF3C7)`, border: `1px solid ${C.amber}30` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.amber, animation: 'pulse 2s infinite' }} />
            <span style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: C.amber }}>{newJobs.length} New Job{newJobs.length > 1 ? 's' : ''} Since Your Last Visit</span>
          </div>
          {newJobs.map((job, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: i < newJobs.length - 1 ? `1px solid ${C.amber}15` : 'none' }}>
              <span style={{ fontSize: 11, color: C.ink, fontWeight: 500 }}>{job.title}</span>
              <span style={{ fontSize: 10, color: C.muted }}>at</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.ink }}>{job.company}</span>
              {job.url && <a href={safeUrl(job.url)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 10, color: C.teal, textDecoration: 'none', marginLeft: 'auto' }}>View →</a>}
            </div>
          ))}
          <Link to="/jobs" style={{ display: 'inline-block', marginTop: 8, fontSize: 11, fontWeight: 600, color: C.amber, textDecoration: 'none' }}>Browse all jobs →</Link>
        </div>
      )}

      {/* Onboarding checklist for new users */}
      <OnboardingChecklist profile={profile} jobs={jobs} appStats={appStats} />

      {/* Profile completion */}
      <ProfileCompletion profile={profile} />

      {suggestions.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20, background: C.tealLight, border: `1px solid ${C.teal}25` }}>
          <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: C.teal, marginBottom: 8 }}>Insights</div>
          {suggestions.map((s, i) => (
            <div key={i} style={{ fontSize: 12, color: C.ink, marginBottom: i < suggestions.length - 1 ? 6 : 0, lineHeight: 1.5 }}>
              {s.text || s.message || (typeof s === 'string' ? s : '')}
            </div>
          ))}
        </div>
      )}

      <div style={{ ...css.pageHeader, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <span className="emoji-hover" style={{ fontSize: 26 }}>👋</span>
          <h1 style={{ ...css.pageTitle, margin: 0 }}>Welcome back! Your Dashboard</h1>
        </div>
        <p style={css.pageSubtitle}>
          <span className="emoji-hover">💼</span> {jobs.length} jobs loaded
          &nbsp;·&nbsp;
          <span className="emoji-hover">🎯</span> {scored.filter(j => j.fit.score >= 75).length} strong matches ready
        </p>
      </div>

      {/* Quick Actions Shortcuts Bar */}
      <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Browse Jobs', desc: 'Find matched listings', icon: '💼', path: '/jobs', color: '#0F6B66' },
          { label: 'ATS Score', desc: 'Analyze resume fit', icon: '🎯', path: '/ats-checker', color: '#2563EB' },
          { label: 'Cover Letter', desc: 'Generate custom drafts', icon: '✉️', path: '/cover-letter', color: '#7C3AED' },
          { label: 'Salary Data', desc: 'Check market bench', icon: '💵', path: '/salary-benchmark', color: '#C97A2B' },
          { label: 'Mock Interview', desc: 'Practice custom roles', icon: '🎙️', path: '/mock-interview', color: '#B04632' },
        ].map((act, i) => (
          <Link key={i} to={act.path} style={{
            textDecoration: 'none', background: 'white', border: `1px solid ${C.border}`,
            borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
            transition: 'all 220ms cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
          className="card-lift"
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = act.color;
            e.currentTarget.style.boxShadow = `0 6px 20px ${act.color}22`;
            e.currentTarget.querySelector('.qa-icon').style.transform = 'scale(1.18) rotate(-5deg)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = C.border;
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.02)';
            e.currentTarget.querySelector('.qa-icon').style.transform = 'scale(1) rotate(0deg)';
          }}
          >
            <div className="qa-icon" style={{
              width: 40, height: 40, borderRadius: 10, background: `${act.color}12`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, flexShrink: 0, transition: 'transform 220ms cubic-bezier(0.34,1.56,0.64,1)'
            }}>
              {act.icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', ...css.truncate }}>{act.label}</div>
              <div style={{ fontSize: 10, color: '#64748B', marginTop: 2, ...css.truncate }}>{act.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="stagger-children" style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Jobs', value: jobs.length, color: '#2563EB', gradient: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', icon: '💼' },
          { label: 'Apply Now', value: scored.filter(j => j.fit.score >= 75).length, color: '#059669', gradient: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)', icon: '🎯' },
          { label: 'Improve', value: scored.filter(j => j.fit.score >= 55 && j.fit.score < 75).length, color: '#D97706', gradient: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)', icon: '📈' },
          { label: 'Skill Gaps', value: skillGaps.length, color: '#7C3AED', gradient: 'linear-gradient(135deg, #F5F3FF, #EDE9FE)', icon: '💡' },
          { label: 'Applications', value: appStats.total || 0, color: '#DC2626', gradient: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)', icon: '📌' },
        ].map((stat, i) => (
          <div key={i} className="stat-card card-lift" style={{
            flex: 1, minWidth: 140, padding: '18px 20px', borderRadius: 14,
            background: stat.gradient, border: `1px solid ${stat.color}20`, cursor: 'default'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: stat.color, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{stat.label}</div>
              <span className="emoji-hover" style={{ fontSize: 16 }}>{stat.icon}</span>
            </div>
            <div style={{ fontFamily: font.display, fontSize: 32, fontWeight: 800, color: stat.color, lineHeight: 1, animation: 'countUp 600ms ease-out' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap', animation: 'fadeInUp 600ms ease-out 200ms both' }}>
        {readiness && (
          <div style={{ flex: 1, minWidth: 280, ...css.card, borderLeft: '3px solid #2563EB' }}>
            <div style={css.sectionTitle}>Readiness Score</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
              <FitDial score={readiness.score || 0} size={64} showDisclaimer={false} />
              <div>
                <div style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: '#0F172A' }}>{readiness.score || 0}%</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>Overall readiness</div>
              </div>
            </div>
            {Object.entries(readinessFactors).map(([key, val]) => (
              <FactorBar key={key} label={val.label || key} score={val.score || 0} color="#2563EB" />
            ))}
          </div>
        )}
        {opportunity && (
          <div style={{ flex: 1, minWidth: 280, ...css.card, borderLeft: '3px solid #7C3AED' }}>
            <div style={css.sectionTitle}>Opportunity Score</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
              <FitDial score={opportunity.score || 0} size={64} showDisclaimer={false} />
              <div>
                <div style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: '#0F172A' }}>{opportunity.score || 0}%</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>Market opportunity</div>
              </div>
            </div>
            {Object.entries(opportunityFactors).map(([key, val]) => (
              <FactorBar key={key} label={val.label || key} score={val.score || 0} color="#7C3AED" />
            ))}
          </div>
        )}
      </div>

      {appStats.total > 0 && (
        <div style={{ ...css.card, marginBottom: 20, animation: 'fadeInUp 600ms ease-out 350ms both' }}>
          <div style={css.sectionTitle}>Application Pipeline</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              { label: 'Applied', value: appStats.byStatus?.applied || 0, color: '#6366F1' },
              { label: 'Interviewing', value: appStats.byStatus?.interview || 0, color: '#059669' },
              { label: 'Rejected', value: appStats.byStatus?.rejected || 0, color: '#DC2626' },
              { label: 'Total', value: appStats.total || 0, color: '#0F172A' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1, minWidth: 100, textAlign: 'center', padding: '12px 8px', borderRadius: 10,
                background: `${s.color}08`, border: `1px solid ${s.color}15`,
                transition: 'transform 200ms ease, box-shadow 200ms ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 4px 12px ${s.color}10` }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ width: 380, minWidth: 320, flexShrink: 0 }}>
          {nextActions.length > 0 && (
            <div style={css.cardSection}>
              <div style={css.sectionTitle}>Next Best Actions</div>
              {nextActions.map((action, i) => (
                <div key={i} style={{ padding: '10px 12px', borderBottom: i < nextActions.length - 1 ? `1px solid ${C.borderLight}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span style={{
                      fontFamily: font.mono, fontSize: 8, fontWeight: 700, padding: '2px 6px', borderRadius: 3,
                      background: (action.priority || 2) === 1 ? C.rustLight : (action.priority || 2) === 2 ? C.amberLight : C.indigoLight,
                      color: (action.priority || 2) === 1 ? C.rust : (action.priority || 2) === 2 ? C.amber : C.indigo,
                      letterSpacing: '0.04em',
                    }}>
                      {(action.priority || 2) === 1 ? 'HIGH' : (action.priority || 2) === 2 ? 'MED' : 'LOW'}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.ink }}>{action.action}</span>
                  </div>
                  {action.reason && <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.4 }}>{action.reason}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
            <JobColumn
              title="Tamil Nadu"
              icon="📍"
              count={jobs.filter(j => classifyJob(j) === 'tamilnadu').length}
              jobs={tnJobs}
              color="#2563EB"
              linkHref="/jobs?region=tamilnadu"
              animDelay={300}
            />
            <JobColumn
              title="India"
              icon="🇮🇳"
              count={jobs.filter(j => classifyJob(j) === 'india').length}
              jobs={indiaJobs}
              color="#7C3AED"
              linkHref="/jobs?region=india"
              animDelay={400}
            />
            <JobColumn
              title="Remote"
              icon="🌐"
              count={jobs.filter(j => classifyJob(j) === 'remote').length}
              jobs={remoteJobs}
              color="#D97706"
              linkHref="/jobs?region=remote"
              animDelay={500}
            />
          </div>
          <div style={{ textAlign: 'center' }}>
            <Link to="/jobs" style={{ fontSize: 12, fontWeight: 600, color: C.teal, textDecoration: 'none' }}>
              View all {jobs.length} jobs →
            </Link>
          </div>
        </div>
      </div>

      {skillGaps.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20, animation: 'fadeInUp 600ms ease-out 500ms both' }}>
          <div style={css.sectionTitle}>Skill Gaps</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skillGaps.slice(0, 10).map((gap, i) => (
              <div key={i} style={{
                padding: '8px 14px', borderRadius: 8, background: '#FEF2F2', border: '1px solid #FECACA',
                transition: 'all 150ms ease', cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(220,38,38,0.1)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#DC2626' }}>{gap.skill}</div>
                {gap.gap !== undefined && <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>Gap: {gap.gap}%</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {altPaths.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20, animation: 'fadeInUp 600ms ease-out 550ms both' }}>
          <div style={css.sectionTitle}>Alternative Career Paths</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {altPaths.map((path, i) => (
              <div key={i} style={{
                flex: '1 1 200px', padding: '14px 18px', borderRadius: 10,
                background: 'linear-gradient(135deg, #F5F3FF, #EDE9FE)', border: '1px solid #C4B5FD',
                transition: 'all 200ms ease', cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.12)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#7C3AED', marginBottom: 4 }}>{path.role || path.title}</div>
                {path.description && <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.4 }}>{path.description}</div>}
                {path.fit_score !== undefined && <div style={{ ...css.monoValue, marginTop: 4 }}>Fit: {path.fit_score}%</div>}
                {path.job_count !== undefined && <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>{path.job_count} open roles</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress Over Time - real chart */}
      <div style={css.cardSection}>
        <div style={css.sectionTitle}>Progress Over Time</div>
        <ScoreHistoryChart history={scoreHistory} />
      </div>
    </div>
  )
}
