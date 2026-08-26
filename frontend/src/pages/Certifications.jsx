import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function Certifications() {
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState('')
  const [experience, setExperience] = useState('')
  const [goals, setGoals] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchCerts = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/certifications/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, skills: skills.split(',').map(s => s.trim()).filter(Boolean), experience, goals }),
      })
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to find certifications')
    }
    setLoading(false)
  }

  const relevanceColor = (score) => {
    if (score >= 80) return '#059669'
    if (score >= 50) return '#D97706'
    return '#64748B'
  }

  if (result) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Recommended Certifications</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← New Search</button>
        </div>

        {result.certifications?.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12, marginBottom: 20 }}>
            {result.certifications.map((cert, i) => (
              <div key={i} style={{ ...css.card, borderLeft: `3px solid ${relevanceColor(cert.relevance)}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>{cert.name}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{cert.provider}</div>
                  </div>
                  <div style={{ ...css.tag('#EFF6FF', '#2563EB') }}>{cert.relevance}% relevant</div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>💰 {cert.cost}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>⏱ {cert.duration}</div>
                </div>
                <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>{cert.description}</div>
                {cert.skills?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                    {cert.skills.map((s, j) => <span key={j} style={{ ...css.tag('#F1F5F9', '#64748B') }}>{s}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {result.learningPath?.length > 0 && (
          <div style={css.card}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 14 }}>Suggested Learning Path</div>
            <div style={{ position: 'relative', paddingLeft: 24 }}>
              <div style={{ position: 'absolute', left: 7, top: 8, bottom: 8, width: 2, background: '#E2E8F0' }} />
              {result.learningPath.map((step, i) => (
                <div key={i} style={{ position: 'relative', marginBottom: i < result.learningPath.length - 1 ? 16 : 0 }}>
                  <div style={{ position: 'absolute', left: -24, top: 4, width: 16, height: 16, borderRadius: '50%', background: i === 0 ? '#2563EB' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 8, fontWeight: 700, color: i === 0 ? 'white' : '#64748B' }}>{i + 1}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{typeof step === 'string' ? step : step.title}</div>
                  {typeof step !== 'string' && step.duration && <div style={{ fontSize: 11, color: '#64748B' }}>{step.duration}{step.description ? ` • ${step.description}` : ''}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Certification Finder</h1>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>Get AI-recommended certifications for your career goals</p>
      <div style={css.card}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Target Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Full Stack Developer" style={css.input} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Current Skills (comma separated)</label>
          <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="e.g. React, Node.js, Python" style={css.input} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Experience Level</label>
          <select value={experience} onChange={e => setExperience(e.target.value)} style={css.input}>
            <option value="">Select level</option>
            <option value="fresher">Fresher (0-1 yr)</option>
            <option value="junior">Junior (1-3 yr)</option>
            <option value="mid">Mid (3-5 yr)</option>
            <option value="senior">Senior (5+ yr)</option>
          </select>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Career Goals</label>
          <textarea value={goals} onChange={e => setGoals(e.target.value)} placeholder="e.g. Move into cloud architecture, get AWS certified..." style={{ ...css.input, minHeight: 70 }} />
        </div>
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button onClick={fetchCerts} disabled={loading || !role} className="btn-primary" style={{ width: '100%' }}>
          {loading ? 'Finding Certifications...' : 'Get Recommendations'}
        </button>
      </div>
    </div>
  )
}
