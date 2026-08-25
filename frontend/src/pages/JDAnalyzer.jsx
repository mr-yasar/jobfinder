import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'

export default function JDAnalyzer() {
  const [jd, setJd] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (!jd.trim()) return
    setLoading(true); setResult(null); setError('')
    try {
      const data = await apiFetch('/api/jd/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd_text: jd }),
      })
      if (data.error) setError(data.error)
      else setResult(data)
    } catch { setError('Connection failed — is backend running?') }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>JD Analyzer</h1>
      <p style={{ fontSize: 13, color: C.muted, marginBottom: 24 }}>Paste a job description for analysis</p>

      <div style={css.card}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 6 }}>Job Description</label>
        <textarea value={jd} onChange={e => setJd(e.target.value)} rows={8}
          placeholder="Paste the full job description here..."
          style={{ width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.ink, outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: font.body }} />
        <button onClick={analyze} disabled={loading || !jd.trim()} className="btn-primary" style={{ marginTop: 12 }}>
          {loading ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>

      {error && (
        <div style={{ background: C.rustLight, border: `1px solid ${C.rust}40`, color: C.rust, padding: '12px 16px', borderRadius: 6, fontSize: 13, marginTop: 16 }}>{error}</div>
      )}

      {result && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div style={css.card}>
              <div style={css.statLabel}>MATCH</div>
              <FitDial score={result.matchPercent || 0} size={80} showDisclaimer={true} />
              <div style={{ fontSize: 10, color: C.subtle, marginTop: 4 }}>Estimate only — not a guarantee</div>
            </div>
            <div style={css.card}>
              <div style={css.statLabel}>SKILLS</div>
              <div style={{ fontFamily: font.mono, fontSize: 32, fontWeight: 700, color: C.ink }}>{result.skills?.length || 0}</div>
            </div>
            <div style={css.card}>
              <div style={css.statLabel}>REQUIREMENTS</div>
              <div style={{ fontFamily: font.mono, fontSize: 32, fontWeight: 700, color: C.indigo }}>{result.requirements?.length || 0}</div>
            </div>
          </div>

          {result.skills?.length > 0 && (
            <div style={css.card}>
              <div style={css.sectionTitle}>Skills Required</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.skills.map((s, i) => <span key={i} style={css.tag(C.tealLight, C.teal)}>{s}</span>)}
              </div>
            </div>
          )}

          {result.requirements?.length > 0 && (
            <div style={{ ...css.card, marginTop: 12 }}>
              <div style={css.sectionTitle}>Requirements</div>
              {result.requirements.map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0', borderBottom: `1px solid ${C.borderLight}` }}>
                  <span style={{ fontFamily: font.mono, fontSize: 10, color: C.faint, marginTop: 2 }}>{i + 1}.</span>
                  <span style={{ fontSize: 13, color: C.ink }}>{r}</span>
                </div>
              ))}
            </div>
          )}

          {result.nextActions?.length > 0 && (
            <div style={{ ...css.card, marginTop: 12 }}>
              <div style={css.sectionTitle}>Recommended Actions</div>
              {result.nextActions.map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0', borderBottom: `1px solid ${C.borderLight}` }}>
                  <span style={{ fontFamily: font.mono, fontSize: 10, color: C.faint, marginTop: 2 }}>{i + 1}.</span>
                  <span style={{ fontSize: 13, color: C.ink }}>{a}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
