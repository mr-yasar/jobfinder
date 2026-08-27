import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'
import { aiCache } from '../lib/aiCache'

export default function LinkedInScore() {
  const [form, setForm] = useState({ headline: '', summary: '', experience: '', skills: '', education: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { canCall, call, secondsLeft } = useRateLimit(30000)

  const analyze = () => {
    const hasValues = Object.values(form).some(v => v.trim() !== '')
    if (!hasValues) return

    const cacheKey = aiCache.key({ type: 'linkedin-score', ...form })
    const cachedData = aiCache.get(cacheKey)
    if (cachedData) {
      setResult(cachedData)
      setError('')
      return
    }

    call(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/api/linkedin/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) }),
        })
        setResult(data)
        aiCache.set(cacheKey, data)
      } catch (err) {
        setError(err.message || 'Failed to analyze LinkedIn profile')
      }
      setLoading(false)
    })
  }

  const fields = [
    { key: 'headline', label: 'Headline', placeholder: 'e.g. Frontend Developer | React | JavaScript' },
    { key: 'summary', label: 'About/Summary', placeholder: 'Your professional summary...', multiline: true },
    { key: 'experience', label: 'Experience', placeholder: 'Brief description of your experience', multiline: true },
    { key: 'skills', label: 'Skills (comma separated)', placeholder: 'e.g. React, JavaScript, Node.js' },
    { key: 'education', label: 'Education', placeholder: 'e.g. B.Tech CS from XYZ University' },
  ]

  if (result) {
    return (
      <div style={{ maxWidth: 650, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>LinkedIn Score</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← New Analysis</button>
        </div>
        <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
          <div style={{ flex: 1, ...css.card, textAlign: 'center', padding: '24px 16px' }}>
            <div style={{ fontFamily: font.display, fontSize: 40, fontWeight: 700, color: result.overallScore >= 70 ? '#059669' : result.overallScore >= 40 ? '#D97706' : '#DC2626' }}>{result.overallScore}</div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Overall Score</div>
          </div>
          {result.sections && Object.entries(result.sections).map(([key, val]) => (
            <div key={key} style={{ flex: 1, ...css.card, textAlign: 'center', padding: '16px 12px' }}>
              <div style={{ fontFamily: font.mono, fontSize: 18, fontWeight: 700, color: val >= 70 ? '#059669' : val >= 40 ? '#D97706' : '#DC2626' }}>{val}</div>
              <div style={{ fontSize: 10, color: '#64748B', textTransform: 'capitalize' }}>{key}</div>
            </div>
          ))}
        </div>
        {result.optimizedHeadline && (
          <div style={{ ...css.card, marginBottom: 16, borderLeft: '3px solid #2563EB' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 6 }}>Optimized Headline</div>
            <div style={{ fontSize: 14, color: '#0F172A', fontWeight: 500 }}>{result.optimizedHeadline}</div>
          </div>
        )}
        {result.strengths?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>Strengths</div>
            {result.strengths.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>✓ {s}</div>)}
          </div>
        )}
        {result.improvements?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#D97706', marginBottom: 8 }}>Improvements</div>
            {result.improvements.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>→ {s}</div>)}
          </div>
        )}
      </div>
    )
  }

  const isFormEmpty = !Object.values(form).some(v => v.trim() !== '')

  return (
    <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>PREPARE &gt; LinkedIn</div>
        <h1 style={css.pageTitle}>🔵 LinkedIn Profile Scorer</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>Paste your LinkedIn profile details for AI-powered scoring</p>
      </div>
      <div style={css.card}>
        {fields.map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>{f.label}</label>
            {f.multiline ? (
              <textarea value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={{ ...css.input, minHeight: 80 }} />
            ) : (
              <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={css.input} />
            )}
          </div>
        ))}
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button
          onClick={analyze}
          disabled={loading || isFormEmpty || !canCall}
          className={`btn-primary ${!canCall ? 'btn-cooldown' : ''}`}
          style={{ width: '100%' }}
        >
          {loading ? 'Analyzing...' : 'Score My Profile'}
          {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
        </button>
      </div>

      {!result && !loading && (
        <div className="empty-state-card">
          <div className="empty-state-icon">✨</div>
          <div className="empty-state-title">No Profile Scored Yet</div>
          <div className="empty-state-desc">Input your profile headline, summary, and experience above to get a complete score breakdown.</div>
        </div>
      )}
    </div>
  )
}
