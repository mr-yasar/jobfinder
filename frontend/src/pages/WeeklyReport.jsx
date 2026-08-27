import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'

export default function WeeklyReport() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  const { canCall, call, secondsLeft } = useRateLimit(30000)

  useEffect(() => {
    // Fetch once on mount — no rate-limit gate on initial load
    ;(async () => {
      try {
        const data = await apiFetch('/api/weekly/report')
        setReport(data)
      } catch {}
      setLoading(false)
    })()
  }, [])

  const loadReport = () => {
    call(async () => {
      setLoading(true)
      try {
        const data = await apiFetch('/api/weekly/report')
        setReport(data)
      } catch {}
      setLoading(false)
    })
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Generating weekly report...</div>
  if (!report) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>No report data available.</div>

  return (
    <div style={{ maxWidth: 600, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 20 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>PREPARE &gt; Report</div>
        <h1 style={css.pageTitle}>📅 Weekly Report</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>{report.week || 'This week'}'s job search summary</p>
      </div>

      {report.summary && (
        <div style={{ ...css.card, marginBottom: 14, borderLeft: '3px solid #2563EB' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 6 }}>📋 Summary</div>
          <p style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.5 }}>{report.summary}</p>
        </div>
      )}

      {report.stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 }}>
          {[
            { label: 'Applied', value: report.stats.applied, color: '#2563EB' },
            { label: 'Interviews', value: report.stats.interviews, color: '#D97706' },
            { label: 'Responses', value: report.stats.responses, color: '#059669' },
            { label: 'Pending', value: report.stats.pending, color: '#64748B' },
          ].map((stat, i) => (
            <div key={i} style={{ ...css.card, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: font.display, color: stat.color, marginBottom: 2 }}>{stat.value || 0}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {report.highlights && report.highlights.length > 0 && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>✨ Highlights</div>
          {report.highlights.map((h, i) => (
            <div key={i} style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>• {h}</div>
          ))}
        </div>
      )}

      {report.concerns && report.concerns.length > 0 && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>⚠️ Concerns</div>
          {report.concerns.map((c, i) => (
            <div key={i} style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>• {c}</div>
          ))}
        </div>
      )}

      {report.next_week && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>🗓️ Next Week Plan</div>
          {Array.isArray(report.next_week) ? report.next_week.map((p, i) => (
            <div key={i} style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>• {p}</div>
          )) : <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{report.next_week}</p>}
        </div>
      )}

      {report.motivation && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: report.motivation.score >= 70 ? '#ECFDF5' : report.motivation.score >= 40 ? '#FEF3C7' : '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: report.motivation.score >= 70 ? '#059669' : report.motivation.score >= 40 ? '#D97706' : '#DC2626' }}>{report.motivation.score || 0}</span>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>Motivation Score</div>
              <div style={{ fontSize: 12, color: '#64748B' }}>{report.motivation.message || 'Keep pushing forward!'}</div>
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={loadReport} 
        disabled={loading || !canCall} 
        className={`btn-ghost ${!canCall ? 'btn-cooldown' : ''}`}
        style={{ width: '100%' }}
      >
        {loading ? 'Regenerating...' : 'Regenerate Report'}
        {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
      </button>
    </div>
  )
}
