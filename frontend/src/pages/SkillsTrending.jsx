import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'
import { aiCache } from '../lib/aiCache'

export default function SkillsTrending() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [yourSkills, setYourSkills] = useState('')

  const { canCall, call, secondsLeft } = useRateLimit(30000)

  useEffect(() => {
    loadTrendingSilently()
  }, [])

  const loadTrendingSilently = async () => {
    try {
      const result = await apiFetch('/api/skills/trending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: '', currentSkills: yourSkills.split(',').map(s => s.trim()).filter(Boolean) }),
      })
      setData(result)
    } catch {}
    setLoading(false)
  }

  const refresh = () => {
    const cacheKey = aiCache.key({ type: 'skills-trending', yourSkills })
    const cachedData = aiCache.get(cacheKey)
    if (cachedData) {
      setData(cachedData)
      return
    }

    call(async () => {
      setLoading(true)
      try {
        const result = await apiFetch('/api/skills/trending', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: '', currentSkills: yourSkills.split(',').map(s => s.trim()).filter(Boolean) }),
        })
        setData(result)
        aiCache.set(cacheKey, result)
      } catch {}
      setLoading(false)
    })
  }

  if (loading && !data) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading trending skills...</div>

  return (
    <div style={{ maxWidth: 650, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>TOOLS &gt; Trending</div>
        <h1 style={css.pageTitle}>📊 Skills Trending</h1>
        <p style={css.pageSubtitle}>Market demand analysis for your skillset</p>
      </div>

      <div style={css.cardSection}>
        <label style={css.formLabel}>Your Skills (comma separated)</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={yourSkills} onChange={e => setYourSkills(e.target.value)} placeholder="e.g. React, JavaScript, Python" style={{ ...css.input, flex: 1 }} />
          <button 
            onClick={refresh} 
            disabled={loading || !canCall} 
            className={`btn-primary ${!canCall ? 'btn-cooldown' : ''}`}
            style={{ padding: '10px 20px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600 }}
          >
            {loading ? '...' : 'Analyze'}
            {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
          </button>
        </div>
      </div>

      {data && (
        <>
          <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
            {data.hot_skills && data.hot_skills.length > 0 && (
              <div style={{ ...css.card, borderTop: '3px solid #059669' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#059669', marginBottom: 10 }}>🔥 Hot Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.hot_skills.map((s, i) => (
                    <span key={i} className="tag-interactive" style={{ background: '#ECFDF5', color: '#059669', animation: `popIn 350ms cubic-bezier(0.34,1.56,0.64,1) ${i * 50}ms both` }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
            {data.rising_skills && data.rising_skills.length > 0 && (
              <div style={{ ...css.card, borderTop: '3px solid #2563EB' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 10 }}>📈 Rising Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.rising_skills.map((s, i) => (
                    <span key={i} className="tag-interactive" style={{ background: '#EFF6FF', color: '#2563EB', animation: `popIn 350ms cubic-bezier(0.34,1.56,0.64,1) ${i * 50}ms both` }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
            {data.declining_skills && data.declining_skills.length > 0 && (
              <div style={{ ...css.card, borderTop: '3px solid #DC2626' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#DC2626', marginBottom: 10 }}>📉 Declining Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.declining_skills.map((s, i) => (
                    <span key={i} className="tag-interactive" style={{ background: '#FEF2F2', color: '#DC2626', animation: `popIn 350ms cubic-bezier(0.34,1.56,0.64,1) ${i * 50}ms both` }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {data.matched_skills && data.matched_skills.length > 0 && (
            <div style={{ ...css.cardSection, animation: 'slideInRight 400ms ease-out both' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>✅ Your Matched Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.matched_skills.map((s, i) => (
                  <span key={i} className="tag-interactive" style={{ background: '#ECFDF5', color: '#059669' }}>✓ {s}</span>
                ))}
              </div>
            </div>
          )}

          {data.skill_gaps && data.skill_gaps.length > 0 && (
            <div style={{ ...css.cardSection, animation: 'slideInRight 400ms ease-out 60ms both' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#D97706', marginBottom: 8 }}>🎯 Skill Gaps to Address</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.skill_gaps.map((s, i) => (
                  <span key={i} className="tag-interactive" style={{ background: '#FFFBEB', color: '#D97706' }}>⚡ {s}</span>
                ))}
              </div>
            </div>
          )}

          {data.insights && (
            <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out 120ms both' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>🤖 AI Market Insights</div>
              <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>{data.insights}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
