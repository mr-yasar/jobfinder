import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function TailorResume() {
  const [jdText, setJdText] = useState('')
  const [resumeData, setResumeData] = useState(null)
  const [tailored, setTailored] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [error, setError] = useState('')
  const [diff, setDiff] = useState(null)

  const loadProfile = async () => {
    setLoadingProfile(true)
    try {
      const data = await apiFetch('/api/profile')
      if (data) {
        const rd = {
          name: data.target_role || '',
          email: '',
          phone: '',
          location: data.location || '',
          linkedin: data.portfolio || data.github || '',
          summary: `Aspiring ${data.target_role || 'software developer'} with ${data.experience_level || 'fresher'} experience. Skilled in ${(data.skills || []).slice(0, 5).join(', ')}. ${data.education || ''}`,
          experience: [],
          education: data.education ? [{ degree: data.education, school: '', year: '' }] : [],
          skills: data.skills || [],
          projects: (data.projects || []).map(p => ({ name: p, description: '', link: '' })),
          certifications: data.certifications || [],
        }
        setResumeData(rd)
      }
    } catch {}
    setLoadingProfile(false)
  }

  const tailor = async () => {
    if (!jdText.trim() || !resumeData) return
    setLoading(true); setTailored(null); setError(''); setDiff(null)
    try {
      const data = await apiFetch('/api/resume/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd_text: jdText, resume_data: resumeData }),
      })
      if (data.error) setError(data.error)
      else {
        setTailored(data.resume)
        // compute simple diff
        if (data.tailored) {
          const origSkills = (resumeData.skills || []).join(', ')
          const newSkills = (data.resume.skills || []).join(', ')
          const origSummary = resumeData.summary || ''
          const newSummary = data.resume.summary || ''
          setDiff({
            skillsChanged: origSkills !== newSkills,
            summaryChanged: origSummary !== newSummary,
            tailored: true,
          })
        }
      }
    } catch { setError('Connection failed — is backend running?') }
    setLoading(false)
  }

  const applyTailored = () => {
    if (tailored) setResumeData(tailored)
  }

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>Tailor Resume to JD</h1>
        <p style={{ fontSize: 13, color: C.muted }}>AI rewrites your resume bullet points to match a specific job</p>
      </div>

      <div style={css.card}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.ink }}>Your Resume Data</label>
            {!resumeData && (
              <button onClick={loadProfile} disabled={loadingProfile} style={{ padding: '4px 10px', borderRadius: 4, border: `1px solid ${C.teal}`, background: 'white', color: C.teal, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                {loadingProfile ? 'Loading...' : 'Load from Profile'}
              </button>
            )}
          </div>
          {resumeData ? (
            <div style={{ padding: 12, borderRadius: 6, background: C.tealLight, border: `1px solid ${C.teal}20` }}>
              <div style={{ fontSize: 12, color: C.teal, fontWeight: 600, marginBottom: 4 }}>
                {resumeData.skills?.length || 0} skills · {resumeData.projects?.length || 0} projects · {resumeData.experience?.length || 0} experience
              </div>
              <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>
                {resumeData.summary?.substring(0, 150)}...
              </div>
            </div>
          ) : (
            <div style={{ padding: 20, borderRadius: 6, background: C.paper, border: `1px dashed ${C.border}`, textAlign: 'center', fontSize: 12, color: C.muted }}>
              Load your profile or go to Profile page to set up your data first
            </div>
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Job Description *</label>
          <textarea value={jdText} onChange={e => setJdText(e.target.value)} rows={6}
            placeholder="Paste the full job description here..."
            style={{ width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.ink, outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: font.body }} />
        </div>

        <button onClick={tailor} disabled={loading || !jdText.trim() || !resumeData} className="btn-primary">
          {loading ? 'AI is tailoring your resume...' : 'Tailor Resume to JD'}
        </button>
      </div>

      {error && (
        <div style={{ background: C.rustLight, border: `1px solid ${C.rust}40`, color: C.rust, padding: '12px 16px', borderRadius: 6, fontSize: 13, marginTop: 16 }}>{error}</div>
      )}

      {tailored && (
        <div style={{ marginTop: 20 }}>
          {diff?.tailored && (
            <div style={{ ...css.card, marginBottom: 12, background: C.tealLight, border: `1px solid ${C.teal}30` }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.teal }}>
                Resume tailored successfully
                {diff.skillsChanged && ' · Skills reordered'}
                {diff.summaryChanged && ' · Summary rewritten'}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {/* Original */}
            <div style={{ ...css.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8 }}>ORIGINAL</div>
              <ResumeMiniPreview data={resumeData} />
            </div>
            {/* Tailored */}
            <div style={{ ...css.card, border: `2px solid ${C.teal}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, marginBottom: 8 }}>TAILORED</div>
              <ResumeMiniPreview data={tailored} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={applyTailored} style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: C.teal, color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              Apply Tailored Version
            </button>
            <button onClick={() => { setTailored(null); setDiff(null) }} style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${C.border}`, background: 'white', color: C.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ResumeMiniPreview({ data }) {
  if (!data) return null
  return (
    <div style={{ fontSize: 11, lineHeight: 1.5 }}>
      {data.summary && <div style={{ color: C.muted, marginBottom: 6 }}>{data.summary.substring(0, 200)}...</div>}
      {data.skills?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 6 }}>
          {data.skills.slice(0, 8).map((s, i) => (
            <span key={i} style={{ padding: '1px 6px', borderRadius: 3, background: C.tealLight, color: C.teal, fontSize: 10, fontWeight: 600 }}>{s}</span>
          ))}
          {data.skills.length > 8 && <span style={{ fontSize: 10, color: C.subtle }}>+{data.skills.length - 8}</span>}
        </div>
      )}
      {data.experience?.some(e => e.title) && (
        <div style={{ marginTop: 8 }}>
          {data.experience.filter(e => e.title).slice(0, 2).map((exp, i) => (
            <div key={i} style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600 }}>{exp.title}</span>
              {exp.company && <span style={{ color: C.muted }}> at {exp.company}</span>}
              {exp.description && <div style={{ color: C.muted, fontSize: 10 }}>{exp.description.substring(0, 100)}...</div>}
            </div>
          ))}
        </div>
      )}
      {data.projects?.some(p => p.name) && (
        <div style={{ marginTop: 6 }}>
          {data.projects.filter(p => p.name).slice(0, 2).map((p, i) => (
            <div key={i} style={{ fontWeight: 600, fontSize: 10 }}>{p.name}</div>
          ))}
        </div>
      )}
    </div>
  )
}
