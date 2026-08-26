import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function ElevatorPitch() {
  const [form, setForm] = useState({ name: '', role: '', skills: '', experience: '', achievements: '', targetCompany: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/pitch/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to generate pitch')
    }
    setLoading(false)
  }

  if (result) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Your Elevator Pitches</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← New Pitch</button>
        </div>

        {result.pitches?.map((pitch, i) => (
          <div key={i} style={{ ...css.card, marginBottom: 16, borderLeft: `3px solid ${['#2563EB', '#7C3AED', '#059669'][i] || '#2563EB'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: ['#EFF6FF', '#F5F3FF', '#ECFDF5'][i], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: font.mono, fontSize: 11, fontWeight: 700, color: ['#2563EB', '#7C3AED', '#059669'][i] }}>{pitch.duration}</span>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{pitch.duration} Pitch</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{pitch.tone}</div>
                </div>
              </div>
            </div>
            <div style={{ padding: '12px 14px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 13, color: '#0F172A', lineHeight: 1.6, fontStyle: 'italic' }}>
              "{pitch.text}"
            </div>
          </div>
        ))}

        {result.tips?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>Delivery Tips</div>
            {result.tips.map((tip, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>💡 {tip}</div>)}
          </div>
        )}

        <div style={{ display: 'flex', gap: 16 }}>
          {result.dos?.length > 0 && (
            <div style={{ flex: 1, ...css.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>Do's</div>
              {result.dos.map((d, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>✓ {d}</div>)}
            </div>
          )}
          {result.donts?.length > 0 && (
            <div style={{ flex: 1, ...css.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>Don'ts</div>
              {result.donts.map((d, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3 }}>✗ {d}</div>)}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Elevator Pitch Generator</h1>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>Create compelling pitches for networking events and interviews</p>
      <div style={css.card}>
        {[
          { key: 'name', label: 'Your Name', placeholder: 'e.g. Priya Sharma' },
          { key: 'role', label: 'Current/Target Role', placeholder: 'e.g. React Developer' },
          { key: 'skills', label: 'Key Skills', placeholder: 'e.g. React, TypeScript, Node.js' },
          { key: 'experience', label: 'Years of Experience', placeholder: 'e.g. 3 years' },
          { key: 'achievements', label: 'Key Achievements', placeholder: 'e.g. Built payment system, led team of 5', multiline: true },
          { key: 'targetCompany', label: 'Target Company (optional)', placeholder: 'e.g. Google, Microsoft' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>{f.label}</label>
            {f.multiline ? (
              <textarea value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={{ ...css.input, minHeight: 60 }} />
            ) : (
              <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={css.input} />
            )}
          </div>
        ))}
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button onClick={generate} disabled={loading || !form.name || !form.role} className="btn-primary" style={{ width: '100%' }}>
          {loading ? 'Generating Pitches...' : 'Generate Elevator Pitches'}
        </button>
      </div>
    </div>
  )
}
