import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function JobAlertDigest() {
  const [digest, setDigest] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch('/api/alerts/digest')
        setDigest(data)
        setLoading(false)
      } catch (err) {
        console.error('Job alert digest error:', err)
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.teal}`, paddingLeft: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: C.teal, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>DISCOVER &gt; Alerts</div>
          <h1 style={css.pageTitle}>📨 Job Alert Digest</h1>
          <p style={{ fontSize: 13, color: '#64748B' }}>Your weekly job market snapshot</p>
        </div>
        <div style={{ ...css.card, textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 13, color: '#64748B' }}>Loading your digest...</div>
        </div>
      </div>
    )
  }

  if (!digest) {
    return (
      <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.teal}`, paddingLeft: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: C.teal, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>DISCOVER &gt; Alerts</div>
          <h1 style={css.pageTitle}>📨 Job Alert Digest</h1>
          <p style={{ fontSize: 13, color: '#64748B' }}>No digest available. Set up job alerts first.</p>
        </div>
        <div className="empty-state-card">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">No Alerts Configured Yet</div>
          <div className="empty-state-desc">Set up search filters and alerts in settings to generate your first job alert digest.</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.teal}`, paddingLeft: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.teal, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>DISCOVER &gt; Alerts</div>
        <h1 style={css.pageTitle}>📨 Job Alert Digest</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>Your weekly job market snapshot</p>
      </div>

      {digest.summary && (
        <div style={{ ...css.card, marginBottom: 16, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', border: '1px solid #BFDBFE' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 6 }}>Weekly Summary</div>
          <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.5 }}>{digest.summary}</div>
        </div>
      )}

      {digest.topPicks?.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>🎯 Top Picks for You</div>
          {digest.topPicks.map((job, i) => (
            <div key={i} style={{ padding: '10px 12px', borderRadius: 6, background: i === 0 ? '#EFF6FF' : '#F8FAFC', marginBottom: 6, borderLeft: i === 0 ? '3px solid #2563EB' : '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{job.title}</div>
              <div style={{ fontSize: 11, color: '#64748B' }}>{job.company} • {job.location} • {job.match}% match</div>
            </div>
          ))}
        </div>
      )}

      {digest.quickApply?.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>⚡ Quick Apply</div>
          {digest.quickApply.map((job, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < digest.quickApply.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{job.title}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{job.company}</div>
              </div>
              <button className="btn-primary" style={{ fontSize: 10, padding: '4px 10px' }}>Apply</button>
            </div>
          ))}
        </div>
      )}

      {digest.skillAlerts?.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>🔥 Hot Skills in Demand</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {digest.skillAlerts.map((skill, i) => (
              <span key={i} style={{ ...css.tag('#FEF3C7', '#92400E', '#FDE68A') }}>{skill}</span>
            ))}
          </div>
        </div>
      )}

      {digest.weeklyTip && (
        <div style={{ ...css.card, background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 4 }}>💡 Weekly Tip</div>
          <div style={{ fontSize: 12, color: '#065F46', lineHeight: 1.5 }}>{digest.weeklyTip}</div>
        </div>
      )}
    </div>
  )
}
