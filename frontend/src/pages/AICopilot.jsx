import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function AICopilot() {
  const [suggestions, setSuggestions] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadSuggestions() }, [])

  const loadSuggestions = async () => {
    try {
      const data = await apiFetch('/api/copilot/suggestions')
      setSuggestions(data)
    } catch {}
    setLoading(false)
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading copilot suggestions...</div>
  if (!suggestions) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>No suggestions available right now.</div>

  return (
    <div style={{ maxWidth: 550, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>AI Copilot</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>Your personalized daily job search assistant</p>
      </div>

      {suggestions.daily_focus && (
        <div style={{ ...css.card, marginBottom: 14, borderLeft: '3px solid #2563EB' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 6 }}>📌 Today's Focus</div>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }}>{suggestions.daily_focus}</p>
        </div>
      )}

      {suggestions.top_actions && suggestions.top_actions.length > 0 && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Top Actions</div>
          {suggestions.top_actions.map((action, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: i < suggestions.top_actions.length - 1 ? '1px solid #E2E8F0' : 'none' }}>
              <div style={{ minWidth: 24, height: 24, borderRadius: '50%', background: action.priority === 'high' ? '#FEF3C7' : action.priority === 'medium' ? '#EFF6FF' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: action.priority === 'high' ? '#D97706' : action.priority === 'medium' ? '#2563EB' : '#64748B' }}>{i + 1}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{action.title || action}</div>
                {action.description && <div style={{ fontSize: 12, color: '#64748B' }}>{action.description}</div>}
              </div>
              {action.priority && (
                <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 4, background: action.priority === 'high' ? '#FEF3C7' : '#EFF6FF', color: action.priority === 'high' ? '#D97706' : '#2563EB' }}>
                  {action.priority}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {suggestions.market_insight && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>📊 Market Insight</div>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{suggestions.market_insight}</p>
        </div>
      )}

      {suggestions.skill_alert && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#D97706', marginBottom: 6 }}>🔔 Skill Alert</div>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{suggestions.skill_alert}</p>
        </div>
      )}

      {suggestions.motivational_tip && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 6 }}>💪 Motivational Tip</div>
          <p style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.5, fontStyle: 'italic' }}>"{suggestions.motivational_tip}"</p>
        </div>
      )}

      <button onClick={() => { setLoading(true); loadSuggestions() }} className="btn-ghost" style={{ width: '100%' }}>
        Refresh Suggestions
      </button>
    </div>
  )
}
