import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'
import { aiCache } from '../lib/aiCache'

export default function SalaryBenchmark() {
  const [form, setForm] = useState({ role: '', experience: '', location: '', skills: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { canCall, call, secondsLeft } = useRateLimit(30000)

  const benchmark = () => {
    if (!form.role) return

    const cacheKey = aiCache.key({ type: 'salary-benchmark', ...form })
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
        const data = await apiFetch('/api/salary/benchmark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, experience: Number(form.experience) || 0, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) }),
        })
        setResult(data)
        aiCache.set(cacheKey, data)
      } catch (err) {
        setError(err.message || 'Failed to benchmark salary')
      }
      setLoading(false)
    })
  }

  if (result) {
    return (
      <div style={{ maxWidth: 650, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Salary Benchmark</h1>
          <button onClick={() => setResult(null)} className="btn-ghost" style={{ fontSize: 12 }}>← New Search</button>
        </div>
        <div style={{ ...css.card, textAlign: 'center', padding: '24px', marginBottom: 20, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', border: '1px solid #BFDBFE' }}>
          <div style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>Expected Salary Range for {result.role} ({result.level})</div>
          <div style={{ fontFamily: font.display, fontSize: 36, fontWeight: 700, color: '#2563EB' }}>₹{result.salaryRange?.min}–{result.salaryRange?.max} LPA</div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{result.location}</div>
        </div>
        {result.breakdown && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Experience-wise Range (LPA)</div>
            {Object.entries(result.breakdown).map(([level, range]) => (
              <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: '#64748B', width: 70, textTransform: 'capitalize' }}>{level}</span>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min((range[1] / 70) * 100, 100)}%`, borderRadius: 4, background: 'linear-gradient(90deg, #2563EB, #7C3AED)' }} />
                </div>
                <span style={{ fontFamily: font.mono, fontSize: 10, color: '#0F172A', width: 80, textAlign: 'right' }}>₹{range[0]}–{range[1]} LPA</span>
              </div>
            ))}
          </div>
        )}
        {result.tips?.length > 0 && (
          <div style={{ ...css.card, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>Negotiation Tips</div>
            {result.tips.map((tip, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4, lineHeight: 1.5 }}>• {tip}</div>)}
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>PREPARE &gt; Salary</div>
        <h1 style={css.pageTitle}>💰 Salary Benchmark</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>Know your worth in the Indian tech market</p>
      </div>
      <div style={css.card}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Job Role</label>
          <input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="e.g. Frontend Developer" style={css.input} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Years of Experience</label>
          <input type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 2" style={css.input} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Location</label>
          <select value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} style={css.input}>
            <option value="">Select location</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Chennai">Chennai</option>
            <option value="Delhi">Delhi/NCR</option>
            <option value="Remote">Remote</option>
          </select>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Key Skills (comma separated)</label>
          <input value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} placeholder="e.g. React, TypeScript" style={css.input} />
        </div>
        {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
        <button
          onClick={benchmark}
          disabled={loading || !form.role || !canCall}
          className={`btn-primary ${!canCall ? 'btn-cooldown' : ''}`}
          style={{ width: '100%' }}
        >
          {loading ? 'Benchmarking...' : 'Get Salary Data'}
          {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
        </button>
      </div>

      {!result && !loading && (
        <div className="empty-state-card">
          <div className="empty-state-icon">💵</div>
          <div className="empty-state-title">No Benchmark Selected</div>
          <div className="empty-state-desc">Input a target role, years of experience, and location above to retrieve real-time tech market salary metrics.</div>
        </div>
      )}
    </div>
  )
}
