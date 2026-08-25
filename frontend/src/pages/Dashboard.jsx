import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'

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

function dl(score) {
  if (score >= 75) return { text: 'APPLY NOW', bg: C.teal, light: C.tealLight }
  if (score >= 55) return { text: 'IMPROVE', bg: C.amber, light: C.amberLight }
  if (score >= 35) return { text: 'IF FLEXIBLE', bg: C.indigo, light: C.indigoLight }
  return { text: 'LOW', bg: C.rust, light: C.rustLight }
}

function JobRow({ job }) {
  const label = dl(job.fit.score)
  const tier = TIER_COLORS[job.company_tier]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, transition: 'background 0.1s', cursor: 'default' }}
      onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <div style={{ flexShrink: 0 }}><FitDial score={job.fit.score} size={36} showDisclaimer={false} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 1 }}>
          {job.url ? <a href={job.url} target="_blank" rel="noopener noreferrer" style={{ color: C.ink, textDecoration: 'none' }}>{job.title}</a> : job.title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: C.muted }}>
          <span>{job.company}</span>
          {job.salary_min > 0 && <span style={{ fontFamily: font.mono, fontWeight: 600, color: C.ink }}>{job.salary_min}–{job.salary_max} LPA</span>}
        </div>
      </div>
      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
        <span style={{ fontFamily: font.mono, fontSize: 8, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: label.light, color: label.bg, letterSpacing: '0.04em' }}>{label.text}</span>
        {tier && <span style={{ fontSize: 7, fontWeight: 700, padding: '1px 4px', borderRadius: 2, background: tier.bg, color: tier.fg, letterSpacing: '0.03em' }}>{tier.label}</span>}
      </div>
    </div>
  )
}

function JobColumn({ title, icon, count, jobs, color, linkHref }) {
  return (
    <div style={{ ...css.card, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '14px 16px', borderBottom: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <div>
            <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: C.ink }}>{title}</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{count} jobs found</div>
          </div>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, opacity: 0.6 }} />
      </div>
      <div style={{ flex: 1, overflow: 'auto', maxHeight: 360 }}>
        {jobs.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 20, marginBottom: 6, opacity: 0.2 }}>📋</div>
            <div style={{ fontSize: 11, color: C.subtle }}>No jobs in this region yet</div>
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
        <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
        <span style={{ fontSize: 11, fontFamily: font.mono, fontWeight: 600, color: C.ink }}>{score}%</span>
      </div>
      <div style={{ height: 4, borderRadius: 2, background: C.borderLight, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, borderRadius: 2, background: color, transition: 'width 0.4s ease' }} />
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
  const color = score >= 80 ? C.teal : score >= 50 ? C.amber : C.rust

  return (
    <div style={{ ...css.card, marginBottom: 20, borderLeft: `3px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.ink }}>Profile Completeness</div>
        <span style={{ fontFamily: font.mono, fontSize: 13, fontWeight: 700, color }}>{score}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: C.borderLight, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ height: '100%', width: `${score}%`, borderRadius: 3, background: color, transition: 'width 0.4s ease' }} />
      </div>
      {missing.length > 0 && (
        <div style={{ fontSize: 11, color: C.muted }}>
          Add: <span style={{ color: C.amber, fontWeight: 600 }}>{missing.join(', ')}</span> to improve match accuracy
        </div>
      )}
      {score < 100 && (
        <Link to="/profile" style={{ display: 'inline-block', marginTop: 8, fontSize: 11, fontWeight: 600, color: C.teal, textDecoration: 'none' }}>Complete profile →</Link>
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
    <div style={{ ...css.card, marginBottom: 20, background: `linear-gradient(135deg, ${C.tealLight}, ${C.indigoLight})`, border: `1px solid ${C.teal}30` }}>
      <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: C.ink, marginBottom: 4 }}>Getting Started</div>
      <div style={{ fontSize: 11, color: C.muted, marginBottom: 12 }}>{doneCount}/{steps.length} steps complete</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {steps.map((step, i) => (
          <Link key={i} to={step.link} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 6, background: step.done ? 'rgba(255,255,255,0.6)' : 'white', textDecoration: 'none', transition: 'background 0.15s' }}
            onMouseEnter={e => { if (!step.done) e.currentTarget.style.background = 'white' }}
            onMouseLeave={e => { if (!step.done) e.currentTarget.style.background = 'rgba(255,255,255,0.4)' }}>
            <span style={{ fontSize: 14 }}>{step.done ? '✅' : step.icon}</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: step.done ? C.subtle : C.ink, textDecoration: step.done ? 'line-through' : 'none' }}>{step.label}</span>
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

        // Take a score snapshot in background
        apiFetch('/api/scores/snapshot', { method: 'POST' }).catch(() => {})
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const calcFit = (job) => {
    if (!profile) return { score: 0, matched: [], missing: (job.required_skills || []).slice(0, 4), total: (job.required_skills || []).length }
    const uS = (profile.skills || []).map(s => s.toLowerCase())
    const jS = (job.required_skills || []).map(s => s.toLowerCase())
    const matched = []; const missing = []
    jS.forEach(s => { (uS.some(u => u.includes(s) || s.includes(u)) ? matched : missing).push(s) })
    return { score: jS.length > 0 ? Math.round((matched.length / jS.length) * 100) : 50, matched, missing, total: jS.length }
  }

  const scored = jobs.map(j => ({ ...j, fit: calcFit(j) })).sort((a, b) => b.fit.score - a.fit.score)
  const tnJobs = scored.filter(j => classifyJob(j) === 'tamilnadu').slice(0, 10)
  const indiaJobs = scored.filter(j => classifyJob(j) === 'india').slice(0, 10)
  const remoteJobs = scored.filter(j => classifyJob(j) === 'remote').slice(0, 10)

  const readinessFactors = readiness?.factors || {}
  const opportunityFactors = opportunity?.factors || {}

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 36, height: 36, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 13, color: C.muted, fontFamily: font.mono }}>Loading dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      {/* Onboarding checklist for new users */}
      <OnboardingChecklist profile={profile} jobs={jobs} appStats={appStats} />

      {/* Profile completion */}
      <ProfileCompletion profile={profile} />

      {suggestions.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20, background: C.tealLight, border: `1px solid ${C.teal}` }}>
          <div style={{ fontFamily: font.display, fontSize: 13, fontWeight: 700, color: C.teal, marginBottom: 8 }}>Insights</div>
          {suggestions.map((s, i) => (
            <div key={i} style={{ fontSize: 12, color: C.ink, marginBottom: i < suggestions.length - 1 ? 6 : 0, lineHeight: 1.5 }}>
              {typeof s === 'string' ? s : s.message || s.text || JSON.stringify(s)}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'TOTAL JOBS', value: jobs.length, color: C.ink },
          { label: 'APPLY NOW', value: scored.filter(j => j.fit.score >= 75).length, color: C.teal },
          { label: 'IMPROVE', value: scored.filter(j => j.fit.score >= 55 && j.fit.score < 75).length, color: C.amber },
          { label: 'SKILL GAPS', value: skillGaps.length, color: C.indigo },
          { label: 'APPLICATIONS', value: appStats.total || 0, color: C.rust },
        ].map((stat, i) => (
          <div key={i} style={{ flex: 1, minWidth: 140, ...css.card, padding: '14px 16px', borderLeft: `3px solid ${stat.color}` }}>
            <div style={css.statLabel}>{stat.label}</div>
            <div style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
        {readiness && (
          <div style={{ flex: 1, minWidth: 280, ...css.card }}>
            <div style={css.sectionTitle}>Readiness Score</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
              <FitDial score={readiness.score || 0} size={64} showDisclaimer={false} />
              <div>
                <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: C.ink }}>{readiness.score || 0}%</div>
                <div style={{ fontSize: 11, color: C.muted }}>Overall readiness</div>
              </div>
            </div>
            {Object.entries(readinessFactors).map(([key, val]) => (
              <FactorBar key={key} label={val.label || key} score={val.score || 0} color={C.teal} />
            ))}
          </div>
        )}
        {opportunity && (
          <div style={{ flex: 1, minWidth: 280, ...css.card }}>
            <div style={css.sectionTitle}>Opportunity Score</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
              <FitDial score={opportunity.score || 0} size={64} showDisclaimer={false} />
              <div>
                <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: C.ink }}>{opportunity.score || 0}%</div>
                <div style={{ fontSize: 11, color: C.muted }}>Market opportunity</div>
              </div>
            </div>
            {Object.entries(opportunityFactors).map(([key, val]) => (
              <FactorBar key={key} label={val.label || key} score={val.score || 0} color={C.indigo} />
            ))}
          </div>
        )}
      </div>

      {appStats.total > 0 && (
        <div style={{ ...css.card, marginBottom: 20 }}>
          <div style={css.sectionTitle}>Application Pipeline</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              { label: 'Applied', value: appStats.byStatus?.applied || 0, color: C.indigo },
              { label: 'Interviewing', value: appStats.byStatus?.interview || 0, color: C.teal },
              { label: 'Rejected', value: appStats.byStatus?.rejected || 0, color: C.rust },
              { label: 'Total', value: appStats.total || 0, color: C.ink },
            ].map((s, i) => (
              <div key={i} style={{ flex: 1, minWidth: 100, textAlign: 'center', padding: '10px 8px', borderRadius: 6, background: C.paper }}>
                <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ width: 380, minWidth: 320, flexShrink: 0 }}>
          {nextActions.length > 0 && (
            <div style={{ ...css.card, marginBottom: 20 }}>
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
              color={C.teal}
              linkHref="/jobs?region=tamilnadu"
            />
            <JobColumn
              title="India"
              icon="🇮🇳"
              count={jobs.filter(j => classifyJob(j) === 'india').length}
              jobs={indiaJobs}
              color={C.indigo}
              linkHref="/jobs?region=india"
            />
            <JobColumn
              title="Remote"
              icon="🌐"
              count={jobs.filter(j => classifyJob(j) === 'remote').length}
              jobs={remoteJobs}
              color={C.amber}
              linkHref="/jobs?region=remote"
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
        <div style={{ ...css.card, marginBottom: 20 }}>
          <div style={css.sectionTitle}>Skill Gaps</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skillGaps.slice(0, 10).map((gap, i) => (
              <div key={i} style={{ padding: '8px 12px', borderRadius: 6, background: C.rustLight, border: `1px solid ${C.rust}` }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.rust }}>{gap.skill}</div>
                {gap.gap !== undefined && <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Gap: {gap.gap}%</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {altPaths.length > 0 && (
        <div style={{ ...css.card, marginBottom: 20 }}>
          <div style={css.sectionTitle}>Alternative Career Paths</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {altPaths.map((path, i) => (
              <div key={i} style={{ flex: '1 1 200px', padding: '12px 16px', borderRadius: 6, background: C.indigoLight, border: `1px solid ${C.indigo}` }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.indigo, marginBottom: 4 }}>{path.role || path.title}</div>
                {path.description && <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.4 }}>{path.description}</div>}
                {path.fit_score !== undefined && <div style={{ fontSize: 11, fontFamily: font.mono, fontWeight: 600, color: C.ink, marginTop: 4 }}>Fit: {path.fit_score}%</div>}
                {path.job_count !== undefined && <div style={{ fontSize: 10, color: C.subtle, marginTop: 2 }}>{path.job_count} open roles</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress Over Time - real chart */}
      <div style={{ ...css.card, marginBottom: 20 }}>
        <div style={css.sectionTitle}>Progress Over Time</div>
        <ScoreHistoryChart history={scoreHistory} />
      </div>
    </div>
  )
}
