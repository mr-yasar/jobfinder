import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

const OUTREACH_TYPES = [
  { value: 'connection_request', label: 'Connection Request' },
  { value: 'follow_up', label: 'Follow-Up' },
  { value: 'cold_message', label: 'Cold Message' },
  { value: 'referral_request', label: 'Referral Request' },
]

export default function LinkedInOutreach() {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [context, setContext] = useState('')
  const [type, setType] = useState('connection_request')
  const [templates, setTemplates] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState('')

  const generateTemplates = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/outreach/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: name, company, role, context, type }),
      })
      setTemplates(data)
    } catch (err) {
      setError(err.message || 'Failed to generate templates')
    }
    setLoading(false)
  }

  const copyTemplate = (idx) => {
    const tpl = templates?.templates?.[idx]
    if (tpl?.body) {
      navigator.clipboard.writeText(tpl.body)
      setCopied(idx)
      setTimeout(() => setCopied(null), 1500)
    }
  }

  if (!templates) {
    return (
      <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>LinkedIn Outreach</h1>
        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>Generate personalized LinkedIn messages for networking</p>
        <div style={css.card}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Contact Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. John Smith" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Company</label>
            <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Google" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Software Engineer" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Context (optional)</label>
            <textarea value={context} onChange={e => setContext(e.target.value)} placeholder="How do you know them? What's the connection?" style={{ ...css.input, minHeight: 60, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Outreach Type</label>
            <select value={type} onChange={e => setType(e.target.value)} style={css.input}>
              {OUTREACH_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
          <button onClick={generateTemplates} disabled={loading || !name || !company} className="btn-primary" style={{ width: '100%' }}>
            {loading ? 'Generating...' : 'Generate Templates'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 550, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>LinkedIn Outreach</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>3 versions for {name} at {company}</p>
      </div>

      {templates.templates && templates.templates.map((tpl, i) => (
        <div key={i} style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: '#EFF6FF', color: '#2563EB' }}>{tpl.tone || ['Formal', 'Casual', 'Referral'][i]}</span>
              <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: font.mono }}>{tpl.body?.length || 0} chars</span>
            </div>
            <button onClick={() => copyTemplate(i)} className={copied === i ? 'btn-primary' : 'btn-ghost'}>
              {copied === i ? '✓ Copied!' : 'Copy'}
            </button>
          </div>
          <div style={{ padding: '10px 14px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{tpl.body}</div>
          </div>
        </div>
      ))}

      {templates.tips && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>💡 Outreach Tips</div>
          {templates.tips.map((tip, i) => (
            <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {tip}</div>
          ))}
        </div>
      )}

      <button onClick={() => { setTemplates(null); setName(''); setCompany(''); setRole(''); setContext('') }} className="btn-ghost" style={{ width: '100%' }}>
        Generate New Templates
      </button>
    </div>
  )
}
