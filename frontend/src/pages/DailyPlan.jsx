import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'
import AutocompleteInput from '../components/AutocompleteInput'

const SKILL_SUGGESTIONS = [
  'react', 'vue', 'angular', 'svelte', 'next.js', 'node.js', 'express',
  'python', 'django', 'flask', 'fastapi', 'java', 'spring boot',
  'javascript', 'typescript', 'html', 'css', 'sql', 'mongodb', 'redis',
  'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'git',
  'machine learning', 'deep learning', 'tensorflow', 'pytorch',
  'react native', 'flutter', 'swift', 'kotlin',
]

const TIMES = [
  { v: 20, label: '20 min', desc: 'Quick check' },
  { v: 60, label: '60 min', desc: 'Standard' },
  { v: 120, label: '2 hrs', desc: 'Deep work' },
]

export default function DailyPlan({ user }) {
  const [mins, setMins] = useState(60)
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [hasProfile, setHasProfile] = useState(null)
  const [simSkill, setSimSkill] = useState('')
  const [simResult, setSimResult] = useState(null)
  const [simLoading, setSimLoading] = useState(false)
  const [simError, setSimError] = useState('')
  const [planError, setPlanError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const d = await apiFetch('/api/profile')
        setHasProfile(!!d && !!d.id)
      } catch (err) {
        console.error('DailyPlan profile error:', err)
        setHasProfile(false)
      }
    }
    load()
  }, [])

  const gen = async () => {
    setLoading(true)
    try {
      const r = await apiFetch(`/api/plan/daily?minutes=${mins}`)
      if (r) setPlan(r)
    } catch (err) {
      setPlanError('Failed to generate plan. Please try again.')
    }
    setLoading(false)
  }

  const simulateSkill = async () => {
    if (!simSkill.trim()) return
    setSimLoading(true); setSimResult(null); setSimError('')
    try {
      const skills = simSkill.split(',').map(s => s.trim()).filter(Boolean).join(',')
      const r = await apiFetch(`/api/skills/simulate?skill=${encodeURIComponent(skills)}`)
      if (r && !r.error) setSimResult(r)
      else setSimError(r?.error || 'Simulation failed')
    } catch { setSimError('Connection failed') }
    setSimLoading(false)
  }

  if (hasProfile === null) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!hasProfile) return (
    <div style={{ textAlign: 'center', paddingTop: 100 }}>
      <h2 style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: C.ink, marginBottom: 6 }}>Complete your profile first</h2>
      <p style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>We need your skills and experience to generate a daily plan.</p>
      <Link to="/profile" style={{ display: 'inline-block', padding: '10px 24px', background: C.teal, color: 'white', borderRadius: 6, fontWeight: 600, fontSize: 13, textDecoration: 'none' }}>Complete profile</Link>
    </div>
  )

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>Daily Plan</h1>
      <p style={{ fontSize: 13, color: C.muted, marginBottom: 28 }}>Focused actions scaled to your available time</p>

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 10 }}>How much time do you have?</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
          {TIMES.map(t => (
            <button key={t.v} onClick={() => setMins(t.v)}
              style={{ padding: '16px 12px', borderRadius: 8, textAlign: 'center', cursor: 'pointer', border: '2px solid',
                borderColor: mins === t.v ? C.teal : C.border,
                background: mins === t.v ? C.tealLight : 'white',
              }}>
              <div style={{ fontFamily: font.mono, fontSize: 20, fontWeight: 700, color: mins === t.v ? C.teal : C.ink }}>{t.label}</div>
              <div style={{ fontSize: 11, color: C.subtle, marginTop: 2 }}>{t.desc}</div>
            </button>
          ))}
        </div>
        <button onClick={gen} disabled={loading} className="btn-primary" style={{ width: '100%', padding: '11px 24px' }}>
          {loading ? 'Generating...' : 'Generate plan'}
        </button>
        {planError && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginTop: 10 }}>{planError}</div>}
      </div>

      {plan && (
        <div>
          {plan.missingSkills?.length > 0 && (
            <div style={{ ...css.card, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 8 }}>Skills to develop</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {plan.missingSkills.map(s => <span key={s.skill} style={css.tag(C.rustLight, C.rust)}>{s.skill} ({s.jobCount} jobs)</span>)}
              </div>
            </div>
          )}

          <div style={css.sectionTitle}>Today's Actions</div>
          {plan.actions?.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', background: 'white', border: `1px solid ${C.borderLight}`, borderRadius: 6, marginBottom: 6 }}>
              <div style={{ width: 20, height: 20, borderRadius: 4, background: C.teal, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                <span style={{ fontFamily: font.mono, fontSize: 10, fontWeight: 700, color: 'white' }}>{i + 1}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: C.ink }}>{a.task}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <span style={css.tag('#F3F4F6', C.muted)}>{a.category}</span>
                  <span style={{ fontFamily: font.mono, fontSize: 11, color: C.subtle }}>{a.time} min</span>
                </div>
              </div>
              <input type="checkbox" style={{ width: 16, height: 16, accentColor: C.teal, marginTop: 2 }} />
            </div>
          ))}

          <div style={css.divider} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: C.muted }}>Total time</span>
            <span style={{ fontFamily: font.mono, fontWeight: 700, color: C.ink }}>{plan.totalTime} min</span>
          </div>
        </div>
      )}

      <div style={{ ...css.card, marginTop: 24 }}>
        <div style={css.sectionTitle}>What if I learn this?</div>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>Enter a skill (or comma-separated skills) to see how your fit would change.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <AutocompleteInput
            value={simSkill} onChange={setSimSkill}
            suggestions={SKILL_SUGGESTIONS}
            placeholder="e.g. React, TypeScript"
            style={{ flex: 1 }}
          />
          <button onClick={simulateSkill} disabled={simLoading || !simSkill.trim()} className="btn-primary" style={{ padding: '9px 18px' }}>
            {simLoading ? 'Simulating...' : 'Simulate'}
          </button>
        </div>
        {simError && <div style={{ fontSize: 12, color: C.rust, marginTop: 8 }}>{simError}</div>}
        {simResult && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 12 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: C.subtle, marginBottom: 4 }}>BEFORE</div>
                <FitDial score={simResult.before?.score ?? 0} size={80} showDisclaimer={false} />
              </div>
              <div style={{ fontSize: 18, color: C.subtle }}>→</div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: C.subtle, marginBottom: 4 }}>AFTER</div>
                <FitDial score={simResult.after?.score ?? 0} size={80} showDisclaimer={false} />
              </div>
            </div>
            {simResult.moreJobs !== undefined && (
              <div style={{ fontSize: 13, fontWeight: 600, color: C.teal, marginBottom: 4 }}>
                You would match {simResult.moreJobs} more job{simResult.moreJobs !== 1 ? 's' : ''}
              </div>
            )}
            <div style={{ fontSize: 10, color: C.subtle, fontFamily: font.mono }}>Estimate only — actual results may vary</div>
          </div>
        )}
      </div>
    </div>
  )
}
