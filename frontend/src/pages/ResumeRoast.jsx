import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'
import { aiCache } from '../lib/aiCache'

export default function ResumeRoast() {
  const [resumeText, setResumeText] = useState('')
  const [role, setRole] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { canCall, call, secondsLeft } = useRateLimit(30000)

  const roast = () => {
    if (!resumeText.trim() || !role.trim()) return

    const cacheKey = aiCache.key({ type: 'resume-roast', resumeText, role })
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
        const data = await apiFetch('/api/resume/roast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resumeText, role }),
        })
        setResult(data)
        aiCache.set(cacheKey, data)
      } catch (err) {
        setError(err.message || 'Failed to roast resume')
      }
      setLoading(false)
    })
  }

  const roastEmoji = (score) => {
    if (score >= 80) return '🔥'
    if (score >= 60) return '😤'
    if (score >= 40) return '😬'
    return '💀'
  }

  if (result) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={css.pageTitle}>Resume Roast</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← Roast Another</button>
        </div>

        <div style={{ ...css.cardSection, textAlign: 'center', padding: '28px 20px', background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)', border: '1px solid #FCD34D' }}>
          <div style={{ fontSize: 48, marginBottom: 4 }}>{roastEmoji(result.roastScore)}</div>
          <div style={{ fontFamily: font.display, fontSize: 40, fontWeight: 700, color: '#92400E' }}>{result.roastScore}/100</div>
          <div style={{ fontSize: 13, color: '#92400E', fontWeight: 600 }}>Roast Score</div>
          <div style={{ fontSize: 12, color: '#A16207', marginTop: 4 }}>{result.verdict}</div>
        </div>

        {result.whatWorks?.length > 0 && (
          <div style={{ ...css.cardSection, marginBottom: 16, borderLeft: '3px solid #22C55E' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#059669', marginBottom: 8 }}>What Actually Works</div>
            {result.whatWorks.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>✅ {s}</div>)}
          </div>
        )}

        {result.whatDoesnt?.length > 0 && (
          <div style={{ ...css.cardSection, marginBottom: 16, borderLeft: '3px solid #EF4444' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>What Needs Help</div>
            {result.whatDoesnt.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>❌ {s}</div>)}
          </div>
        )}

        {result.beforeAfter?.length > 0 && (
          <div style={css.cardSection}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 12 }}>Before → After</div>
            {result.beforeAfter.map((item, i) => (
              <div key={i} style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#DC2626', marginBottom: 4, textTransform: 'uppercase' }}>Before</div>
                    <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5, textDecoration: 'line-through' }}>{item.before}</div>
                  </div>
                  <div style={{ fontSize: 16, marginTop: 16 }}>→</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#059669', marginBottom: 4, textTransform: 'uppercase' }}>After</div>
                    <div style={{ fontSize: 12, color: '#0F172A', lineHeight: 1.5, fontWeight: 500 }}>{item.after}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {result.bonusRoasts?.length > 0 && (
          <div style={css.cardSection}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#D97706', marginBottom: 8 }}>Bonus Roasts 🌶️</div>
            {result.bonusRoasts.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>🌶️ {s}</div>)}
          </div>
        )}

        {result.finalVerdict && (
          <div style={{ ...css.cardSection, textAlign: 'center', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#2563EB' }}>Final Verdict</div>
            <div style={{ fontSize: 13, color: '#0F172A', marginTop: 4, lineHeight: 1.5 }}>{result.finalVerdict}</div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.amber}`, paddingLeft: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.amber, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>TOOLS &gt; Resume Roast</div>
        <h1 style={css.pageTitle}>Resume Roast 🔥</h1>
        <p style={css.pageSubtitle}>Get brutally honest (but helpful) feedback on your resume</p>
      </div>
      <div style={css.cardSection}>
        <div style={{ marginBottom: 14 }}>
          <label style={css.formLabel}>Target Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer" style={css.input} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={css.formLabel}>Paste Your Resume</label>
          <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Paste your resume text here and prepare for the roast..." style={{ ...css.input, minHeight: 200, resize: 'vertical', fontFamily: font.mono, fontSize: 12, lineHeight: 1.6 }} />
        </div>
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button
          onClick={roast}
          disabled={loading || !resumeText || !role || !canCall}
          className={`btn-primary ${!canCall ? 'btn-cooldown' : ''}`}
          style={{ width: '100%' }}
        >
          {loading ? 'Roasting Your Resume...' : 'Roast My Resume 🔥'}
          {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
        </button>
      </div>

      {!result && !loading && (
        <div className="empty-state-card">
          <div className="empty-state-icon">🔥</div>
          <div className="empty-state-title">No Roast Performed Yet</div>
          <div className="empty-state-desc">Target a role and paste your resume text above to receive a brutally honest AI critique of your application.</div>
        </div>
      )}
    </div>
  )
}
