import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function SkillsTrending() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [yourSkills, setYourSkills] = useState('')

  useEffect(() => { loadTrending() }, [])

  const loadTrending = async () => {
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
    setLoading(true)
    loadTrending()
  }

  if (loading && !data) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading trending skills...</div>

  return (
    <div style={{ maxWidth: 650, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={css.pageHeader}>
        <h1 style={css.pageTitle}>Skills Trending</h1>
        <p style={css.pageSubtitle}>Market demand analysis for your skillset</p>
      </div>

      <div style={css.cardSection}>
        <label style={css.formLabel}>Your Skills (comma separated)</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={yourSkills} onChange={e => setYourSkills(e.target.value)} placeholder="e.g. React, JavaScript, Python" style={{ ...css.input, flex: 1 }} />
          <button onClick={refresh} disabled={loading} style={css.btn.primary}>
            {loading ? '...' : 'Analyze'}
          </button>
        </div>
      </div>

      {data && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
            {data.hot_skills && data.hot_skills.length > 0 && (
              <div style={css.card}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>🔥 Hot Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.hot_skills.map((s, i) => (
                    <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 4, background: '#ECFDF5', color: '#059669' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
            {data.rising_skills && data.rising_skills.length > 0 && (
              <div style={css.card}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>📈 Rising Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.rising_skills.map((s, i) => (
                    <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 4, background: '#EFF6FF', color: '#2563EB' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
            {data.declining_skills && data.declining_skills.length > 0 && (
              <div style={css.card}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>📉 Declining Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.declining_skills.map((s, i) => (
                    <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 4, background: '#FEF2F2', color: '#DC2626' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {data.matched_skills && data.matched_skills.length > 0 && (
            <div style={css.cardSection}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>✅ Matched Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.matched_skills.map((s, i) => (
                  <span key={i} style={css.skillMatched}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {data.skill_gaps && data.skill_gaps.length > 0 && (
            <div style={css.cardSection}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#D97706', marginBottom: 8 }}>🎯 Skill Gaps to Address</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.skill_gaps.map((s, i) => (
                  <span key={i} style={css.skillMissing}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {data.insights && (
            <div style={css.cardSection}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>📊 AI Market Insights</div>
              <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>{data.insights}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
