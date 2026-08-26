import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function CareerProgress() {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch('/api/career/progress')
        setProgress(data)
        setLoading(false)
      } catch (err) {
        console.error('Career progress error:', err)
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 20 }}>Career Progress</h1>
        <div style={{ ...css.card, textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 13, color: '#64748B' }}>Loading your progress...</div>
        </div>
      </div>
    )
  }

  if (!progress) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={css.pageHeader}>
          <h1 style={css.pageTitle}>Career Progress</h1>
          <p style={{ ...css.pageSubtitle, marginBottom: 24 }}>Start using features to track your career progress</p>
        </div>
        <div style={{ ...css.card, textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
          <div style={{ fontSize: 13, color: '#64748B' }}>No progress data yet. Keep using the platform!</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={css.pageHeader}>
        <h1 style={css.pageTitle}>Career Progress</h1>
        <p style={{ ...css.pageSubtitle, marginBottom: 24 }}>Track your career growth and achievements</p>
      </div>

      {progress.overallScore != null && (
        <div style={{ ...css.card, marginBottom: 16, textAlign: 'center', padding: '24px 20px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Overall Progress</div>
          <div style={{ height: 12, borderRadius: 6, background: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
            <div style={{ height: '100%', width: `${progress.overallScore}%`, borderRadius: 6, background: 'linear-gradient(90deg, #2563EB, #7C3AED)', transition: 'width 0.5s' }} />
          </div>
          <div style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: '#2563EB' }}>{progress.overallScore}%</div>
        </div>
      )}

      {progress.trend && (
        <div style={{ ...css.card, marginBottom: 16, borderLeft: `3px solid ${progress.trend === 'up' ? '#22C55E' : progress.trend === 'down' ? '#EF4444' : '#64748B'}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Trend</div>
          <div style={{ fontSize: 13, color: '#64748B' }}>
            {progress.trend === 'up' ? '📈' : progress.trend === 'down' ? '📉' : '➡️'} {progress.trendMessage || 'Steady progress'}
          </div>
        </div>
      )}

      {progress.milestones?.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>🏆 Milestones</div>
          {progress.milestones.map((m, i) => (
            <div key={i} style={{ ...css.flexRow(10), padding: '8px 0', borderBottom: i < progress.milestones.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: m.completed ? '#ECFDF5' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 12 }}>{m.completed ? '✅' : '⬜'}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{m.title}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{m.description}</div>
              </div>
              {m.date && <div style={{ fontSize: 10, color: '#94A3B8' }}>{m.date}</div>}
            </div>
          ))}
        </div>
      )}

      {progress.weeklyComparison && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>📅 This Week vs Last Week</div>
          <div style={{ display: 'flex', gap: 16 }}>
            {Object.entries(progress.weeklyComparison).map(([key, val]) => (
              <div key={key} style={{ flex: 1, textAlign: 'center', padding: '10px 8px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 10, color: '#64748B', textTransform: 'capitalize', marginBottom: 4 }}>{key}</div>
                <div style={{ fontFamily: font.mono, fontSize: 16, fontWeight: 700, color: val.change > 0 ? '#059669' : val.change < 0 ? '#DC2626' : '#64748B' }}>{val.current}</div>
                <div style={{ fontSize: 10, color: val.change > 0 ? '#059669' : val.change < 0 ? '#DC2626' : '#94A3B8' }}>
                  {val.change > 0 ? `+${val.change}` : val.change}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {progress.insights?.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>💡 Insights</div>
          {progress.insights.map((insight, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 3, lineHeight: 1.5 }}>• {insight}</div>)}
        </div>
      )}

      {progress.motivation && (
        <div style={{ ...css.card, textAlign: 'center', background: C.elite.bg, border: `1px solid ${C.elite.border}` }}>
          <div style={{ fontSize: 20, marginBottom: 4 }}>🌟</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#065F46', lineHeight: 1.5 }}>{progress.motivation}</div>
        </div>
      )}
    </div>
  )
}
