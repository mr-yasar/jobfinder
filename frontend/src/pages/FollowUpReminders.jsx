import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function FollowUpReminders() {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [generatingId, setGeneratingId] = useState(null)
  const [emails, setEmails] = useState({})
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { loadReminders() }, [])

  const loadReminders = async () => {
    try {
      const data = await apiFetch('/api/followup/reminders')
      setReminders(Array.isArray(data) ? data : [])
    } catch {}
    setLoading(false)
  }

  const generateEmail = async (reminder) => {
    setGeneratingId(reminder.id)
    setError('')
    try {
      const data = await apiFetch('/api/followup/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: reminder.contact || 'Hiring Manager', company: reminder.company, role: reminder.role, daysSinceApplied: reminder.daysSince || 0, status: reminder.status || 'applied' }),
      })
      setEmails(prev => ({ ...prev, [reminder.id]: data }))
    } catch (err) {
      setError(err.message || 'Failed to generate follow-up email')
    }
    setGeneratingId(null)
  }

  const copyEmail = (id) => {
    const email = emails[id]
    if (email?.body) {
      navigator.clipboard.writeText(email.body)
      setCopied(id)
      setTimeout(() => setCopied(null), 1500)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading reminders...</div>

  const now = Date.now()

  return (
    <div style={{ maxWidth: 550, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Follow-Up Reminders</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>{reminders.length} applications needing follow-up</p>
      </div>

      {reminders.length === 0 && (
        <div style={css.card}>
          <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center' }}>No follow-ups needed right now. All caught up!</p>
        </div>
      )}

      {reminders.map(reminder => {
        const dueDate = reminder.followup_date ? new Date(reminder.followup_date) : null
        const isOverdue = dueDate && dueDate.getTime() < now
        const isDue = dueDate && !isOverdue && dueDate.getTime() - now < 86400000
        const email = emails[reminder.id]

        return (
          <div key={reminder.id} style={{ ...css.card, marginBottom: 12, borderLeft: `3px solid ${isOverdue ? '#DC2626' : isDue ? '#D97706' : '#2563EB'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{reminder.role || 'Untitled Role'}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>{reminder.company || 'Unknown Company'}</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 4, background: isOverdue ? '#FEF2F2' : isDue ? '#FEF3C7' : '#EFF6FF', color: isOverdue ? '#DC2626' : isDue ? '#D97706' : '#2563EB' }}>
                {isOverdue ? 'Overdue' : isDue ? 'Due Today' : 'Upcoming'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 10, fontSize: 11, color: '#94A3B8' }}>
              {reminder.last_contact && <span>Last contact: {new Date(reminder.last_contact).toLocaleDateString()}</span>}
              {dueDate && <span>Follow-up: {dueDate.toLocaleDateString()}</span>}
            </div>

            {!email ? (
              <button onClick={() => generateEmail(reminder)} disabled={generatingId === reminder.id} className="btn-primary" style={{ width: '100%' }}>
                {generatingId === reminder.id ? 'Generating...' : 'Generate Follow-Up Email'}
              </button>
            ) : (
              <div>
                {email.subject && (
                  <div style={{ padding: '8px 12px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: 8 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: '#64748B', marginBottom: 2 }}>Subject</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{email.subject}</div>
                  </div>
                )}
                <div style={{ padding: '10px 14px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{email.body}</div>
                </div>
                <button onClick={() => copyEmail(reminder.id)} className={copied === reminder.id ? 'btn-primary' : 'btn-ghost'} style={{ width: '100%' }}>
                  {copied === reminder.id ? '✓ Copied!' : 'Copy to Clipboard'}
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
