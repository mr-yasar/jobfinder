import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function ThankYouNote() {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [interviewer, setInterviewer] = useState('')
  const [highlights, setHighlights] = useState('')
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState('')

  const generateNote = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/thankyou/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company, role, interviewerName: interviewer, interviewHighlights: highlights }),
      })
      setNote(data)
    } catch (err) {
      setError(err.message || 'Failed to generate thank you note')
    }
    setLoading(false)
  }

  const copyBody = () => {
    if (note?.body) {
      navigator.clipboard.writeText(note.body)
      setCopied('body')
      setTimeout(() => setCopied(null), 1500)
    }
  }

  if (!note) {
    return (
      <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Thank You Note</h1>
        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>Generate a professional post-interview thank-you email</p>
        <div style={css.card}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Company</label>
            <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Google" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Interviewer Name</label>
            <input value={interviewer} onChange={e => setInterviewer(e.target.value)} placeholder="e.g. John Smith" style={css.input} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 5, display: 'block' }}>Interview Highlights</label>
            <textarea value={highlights} onChange={e => setHighlights(e.target.value)} placeholder="What went well? Any specific topics discussed?" style={{ ...css.input, minHeight: 80, resize: 'vertical' }} />
          </div>
          {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
          <button onClick={generateNote} disabled={loading || !company} className="btn-primary" style={{ width: '100%' }}>
            {loading ? 'Generating...' : 'Generate Thank You Note'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 550, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Thank You Note</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>Generated for {company}</p>
      </div>

      {note.subject && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>Subject</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{note.subject}</div>
        </div>
      )}

      <div style={{ ...css.card, marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 8 }}>Email Body</div>
        <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.7, whiteSpace: 'pre-wrap', padding: '12px 14px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0' }}>{note.body}</div>
        <button onClick={copyBody} className={copied === 'body' ? 'btn-primary' : 'btn-ghost'} style={{ width: '100%', marginTop: 10 }}>
          {copied === 'body' ? '✓ Copied!' : 'Copy Email Body'}
        </button>
      </div>

      {note.tips && note.tips.length > 0 && (
        <div style={{ ...css.card, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>💡 Tips</div>
          {note.tips.map((tip, i) => (
            <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {tip}</div>
          ))}
        </div>
      )}

      <button onClick={() => { setNote(null); setCompany(''); setRole(''); setInterviewer(''); setHighlights('') }} className="btn-ghost" style={{ width: '100%' }}>
        Generate Another Note
      </button>
    </div>
  )
}
