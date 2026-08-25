import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'

export default function Compare({ user }) {
  const [jobs, setJobs] = useState([])
  const [profile, setProfile] = useState(null)
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiFetch(`/api/profile`).catch(() => null),
      apiFetch('/api/jobs?limit=150').catch(() => []),
    ]).then(([p, j]) => {
      setProfile(p && p.id ? p : null)
      setJobs(Array.isArray(j) ? j : [])
      setLoading(false)
    })
  }, [])

  const calcFit = (job) => {
    if (!profile) return { score: 0, matched: [], missing: (job.required_skills || []).slice(0, 4), total: (job.required_skills || []).length }
    const uS = (profile.skills || []).map(s => s.toLowerCase())
    const jS = (job.required_skills || []).map(s => s.toLowerCase())
    const matched = []; const missing = []
    jS.forEach(s => { (uS.some(u => u.includes(s) || s.includes(u)) ? matched : missing).push(s) })
    return { score: jS.length > 0 ? Math.round((matched.length / jS.length) * 100) : 50, matched, missing, total: jS.length }
  }

  const toggleSelect = (job) => {
    setSelected(prev => {
      const exists = prev.find(j => j.id === job.id)
      if (exists) return prev.filter(j => j.id !== job.id)
      if (prev.length >= 3) return prev
      return [...prev, { ...job, fit: calcFit(job) }]
    })
  }

  const dl = (score) => {
    if (score >= 75) return { text: 'APPLY NOW', bg: C.teal }
    if (score >= 50) return { text: 'IMPROVE', bg: C.amber }
    if (score >= 30) return { text: 'IF FLEXIBLE', bg: C.indigo }
    return { text: 'LOW', bg: C.rust }
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div style={{ width: 32, height: 32, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  const scoredJobs = jobs.map(j => ({ ...j, fit: calcFit(j) })).sort((a, b) => b.fit.score - a.fit.score)

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>Compare Jobs</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Select 2-3 jobs to compare side by side ({selected.length}/3 selected)</p>
      </div>

      {selected.length >= 2 && (
        <div style={{ ...css.card, marginBottom: 24, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', background: '#F8F9FA', borderBottom: `2px solid ${C.border}` }}>
            <div style={css.sectionTitle}>Comparison</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `140px repeat(${selected.length}, 1fr)`, gap: 0 }}>
            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontWeight: 600, fontSize: 11, color: C.subtle }}>METRIC</div>
            {selected.map(j => (
              <div key={j.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontWeight: 600, fontSize: 11, color: C.ink }}>
                {j.title}
                <div style={{ fontSize: 10, color: C.muted, fontWeight: 400, marginTop: 2 }}>{j.company}</div>
              </div>
            ))}

            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.muted }}>Fit Score</div>
            {selected.map(j => {
              const best = Math.max(...selected.map(s => s.fit.score))
              return (
                <div key={j.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FitDial score={j.fit.score} size={36} showDisclaimer={true} />
                  {j.fit.score === best && selected.length > 1 && <span style={{ borderBottom: `2px solid ${C.teal}`, paddingBottom: 1 }} />}
                </div>
              )
            })}

            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.muted }}>Decision</div>
            {selected.map(j => {
              const d = dl(j.fit.score)
              const bestScore = Math.max(...selected.map(s => s.fit.score))
              return (
                <div key={j.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}` }}>
                  <span style={{ fontFamily: font.mono, fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: d.bg + '18', color: d.bg }}>{d.text}</span>
                  {j.fit.score === bestScore && selected.length > 1 && <span style={{ marginLeft: 6, fontSize: 9, color: C.teal, fontWeight: 600 }}>BEST</span>}
                </div>
              )
            })}

            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.muted }}>Salary</div>
            {selected.map(j => {
              const bestMax = Math.max(...selected.map(s => s.salary_max || 0))
              return (
                <div key={j.id} style={{ padding: '10px 14px', fontFamily: font.mono, fontSize: 11, fontWeight: 600, color: C.ink,
                  borderBottom: j.salary_max === bestMax && selected.length > 1 ? `2px solid ${C.teal}` : `1px solid ${C.borderLight}` }}>
                  {j.salary_min > 0 ? `${j.salary_min}–${j.salary_max} LPA` : '—'}
                </div>
              )
            })}

            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.muted }}>Location</div>
            {selected.map(j => (
              <div key={j.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.ink }}>{j.location || 'Remote'}</div>
            ))}

            <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, fontSize: 11, color: C.muted }}>Matched Skills</div>
            {selected.map(j => (
              <div key={j.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${C.borderLight}`, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {j.fit.matched.map(s => <span key={s} style={{ fontSize: 9, padding: '2px 5px', borderRadius: 3, background: C.tealLight, color: C.teal, fontFamily: font.mono }}>{s}</span>)}
              </div>
            ))}

            <div style={{ padding: '10px 14px', fontSize: 11, color: C.muted }}>Missing Skills</div>
            {selected.map(j => (
              <div key={j.id} style={{ padding: '10px 14px', display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {j.fit.missing.map(s => <span key={s} style={{ fontSize: 9, padding: '2px 5px', borderRadius: 3, background: C.rustLight, color: C.rust, fontFamily: font.mono }}>{s}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {selected.length < 2 && (
        <div style={{ ...css.card, textAlign: 'center', padding: '32px 20px', marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: C.muted }}>Select at least 2 jobs from the list below to compare them.</div>
        </div>
      )}

      <div style={{ ...css.card, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '10px 16px', background: '#F8F9FA', borderBottom: `2px solid ${C.border}`, display: 'grid', gridTemplateColumns: '30px 52px 1fr 130px 100px 72px', gap: 0 }}>
          {['', 'FIT', 'JOB', 'COMPANY', 'SALARY', 'SELECT'].map(h => (
            <div key={h} style={{ fontSize: 10, fontWeight: 700, color: C.subtle, letterSpacing: '0.08em' }}>{h}</div>
          ))}
        </div>
        {scoredJobs.slice(0, 50).map(job => {
          const isSelected = selected.some(j => j.id === job.id)
          return (
            <div key={job.id} onClick={() => toggleSelect(job)}
              style={{ display: 'grid', gridTemplateColumns: '30px 52px 1fr 130px 100px 72px', gap: 0, padding: '10px 16px', borderBottom: `1px solid ${C.borderLight}`, alignItems: 'center', cursor: 'pointer',
                background: isSelected ? C.tealLight : 'transparent' }}>
              <input type="checkbox" checked={isSelected} readOnly style={{ cursor: 'pointer', accentColor: C.teal }} />
              <div><FitDial score={job.fit.score} size={42} showDisclaimer={true} /></div>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.title}</div>
              <div style={{ fontSize: 11, color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.company}</div>
              <div style={{ fontFamily: font.mono, fontSize: 11, fontWeight: 600, color: C.ink }}>
                {job.salary_min > 0 ? `${job.salary_min}–${job.salary_max}` : '—'}
              </div>
              <div style={{ fontSize: 10, color: isSelected ? C.teal : C.subtle, fontWeight: 600 }}>{isSelected ? 'SELECTED' : 'PICK'}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
