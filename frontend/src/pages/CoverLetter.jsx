import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function CoverLetter() {
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [jdText, setJdText] = useState('')
  const [letter, setLetter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    if (!jobTitle.trim() || !company.trim()) return
    setLoading(true); setLetter(''); setError('')
    try {
      const data = await apiFetch('/api/cover-letter/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_title: jobTitle, company, jd_text: jdText }),
      })
      if (data.error) setError(data.error)
      else setLetter(data.letter || '')
    } catch { setError('Connection failed — is backend running?') }
    setLoading(false)
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(letter)
  }

  const wordCount = letter ? letter.split(/\s+/).filter(Boolean).length : 0

  return (
    <div style={{ maxWidth: 640, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>Cover Letter Builder</h1>
        <p style={{ fontSize: 13, color: C.muted }}>AI-generated cover letter tailored to the specific job</p>
      </div>

      <div style={css.card}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Job Title *</label>
            <input value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Frontend Developer"
              style={css.input} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Company *</label>
            <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Google"
              style={css.input} />
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Job Description (optional — makes letter more specific)</label>
          <textarea value={jdText} onChange={e => setJdText(e.target.value)} rows={4}
            placeholder="Paste the job description for a more tailored cover letter..."
            style={{ width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.ink, outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: font.body }} />
        </div>

        <button onClick={generate} disabled={loading || !jobTitle.trim() || !company.trim()} className="btn-primary">
          {loading ? 'Generating...' : 'Generate Cover Letter'}
        </button>
      </div>

      {error && (
        <div style={{ background: C.rustLight, border: `1px solid ${C.rust}40`, color: C.rust, padding: '12px 16px', borderRadius: 6, fontSize: 13, marginTop: 16 }}>{error}</div>
      )}

      {letter && (
        <div style={{ ...css.card, marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <div style={css.sectionTitle}>Generated Cover Letter</div>
              <div style={{ fontSize: 11, color: C.muted }}>{wordCount} words</div>
            </div>
            <button onClick={copyToClipboard} style={{ padding: '6px 14px', borderRadius: 5, border: `1px solid ${C.border}`, background: 'white', fontSize: 12, fontWeight: 600, color: C.muted, cursor: 'pointer' }}>
              Copy
            </button>
          </div>
          <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.8, whiteSpace: 'pre-wrap', padding: 16, background: C.paper, borderRadius: 6, border: `1px solid ${C.borderLight}` }}>
            {letter}
          </div>
          <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 6, background: C.amberLight, border: `1px solid ${C.amber}25` }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.amber, marginBottom: 4 }}>Before sending:</div>
            <ul style={{ fontSize: 11, color: C.muted, margin: 0, paddingLeft: 16 }}>
              <li>Review for accuracy — AI may include generic details</li>
              <li>Add specific examples from your experience</li>
              <li>Research the company to personalize further</li>
              <li>Keep it under 400 words</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
