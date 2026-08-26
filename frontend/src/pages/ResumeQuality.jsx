import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function ResumeQuality() {
  const [resumeText, setResumeText] = useState('')
  const [role, setRole] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/resume/quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, role }),
      })
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to analyze resume')
    }
    setLoading(false)
  }

  if (result) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Resume Quality Report</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← New Analysis</button>
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{ flex: 1, ...css.card, textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ fontFamily: font.display, fontSize: 36, fontWeight: 700, color: result.overallScore >= 70 ? '#059669' : result.overallScore >= 40 ? '#D97706' : '#DC2626' }}>{result.overallScore}</div>
            <div style={{ fontSize: 11, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Overall Score</div>
          </div>
          {result.sectionScores && Object.entries(result.sectionScores).map(([key, val]) => (
            <div key={key} style={{ flex: 1, ...css.card, textAlign: 'center', padding: '16px 10px' }}>
              <div style={{ fontFamily: font.mono, fontSize: 16, fontWeight: 700, color: val >= 70 ? '#059669' : val >= 40 ? '#D97706' : '#DC2626' }}>{val}</div>
              <div style={{ fontSize: 9, color: '#64748B', textTransform: 'capitalize' }}>{key}</div>
            </div>
          ))}
        </div>

        {result.lineFeedback?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Line-by-Line Feedback</div>
            {result.lineFeedback.map((item, i) => (
              <div key={i} style={{ padding: '10px 12px', borderRadius: 6, background: item.type === 'good' ? '#F0FDF4' : item.type === 'warning' ? '#FFFBEB' : '#FEF2F2', marginBottom: 6, borderLeft: `3px solid ${item.type === 'good' ? '#22C55E' : item.type === 'warning' ? '#F59E0B' : '#EF4444'}` }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{item.line}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{item.feedback}</div>
              </div>
            ))}
          </div>
        )}

        {result.strengths?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>Strengths</div>
            {result.strengths.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>✓ {s}</div>)}
          </div>
        )}

        {result.improvements?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#D97706', marginBottom: 8 }}>Areas to Improve</div>
            {result.improvements.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>→ {s}</div>)}
          </div>
        )}

        {result.atsIssues?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>ATS Compatibility Issues</div>
            {result.atsIssues.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>⚠ {s}</div>)}
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, animation: 'fadeInUp 400ms ease-out' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Resume Quality Check</h1>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>Get detailed feedback on your resume content and structure</p>
      <div style={css.card}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Target Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer" style={css.input} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Paste Your Resume Text</label>
          <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Paste the full text of your resume here..." style={{ ...css.input, minHeight: 200, resize: 'vertical', fontFamily: font.mono, fontSize: 12, lineHeight: 1.6 }} />
        </div>
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button onClick={analyze} disabled={loading || !resumeText || !role} className="btn-primary" style={{ width: '100%' }}>
          {loading ? 'Analyzing Resume...' : 'Analyze Resume Quality'}
        </button>
      </div>
    </div>
  )
}
