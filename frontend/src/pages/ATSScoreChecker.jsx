import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'

export default function ATSScoreChecker() {
  const [resumeText, setResumeText] = useState('')
  const [jdText, setJdText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('paste')

  const checkScore = async () => {
    if (!resumeText.trim() || !jdText.trim()) return
    setLoading(true); setResult(null); setError('')
    try {
      const data = await apiFetch('/api/ats/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_text: resumeText, jd_text: jdText }),
      })
      if (data.error) setError(data.error)
      else setResult(data)
    } catch { setError('Connection failed — is backend running?') }
    setLoading(false)
  }

  const scoreColor = (score) => score >= 70 ? C.teal : score >= 40 ? C.amber : C.rust

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>ATS Resume Score</h1>
        <p style={{ fontSize: 13, color: C.muted }}>Check how well your resume passes Applicant Tracking Systems</p>
      </div>

      <div style={css.card}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button onClick={() => setTab('paste')} style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${tab === 'paste' ? C.teal : C.border}`, background: tab === 'paste' ? C.tealLight : 'white', color: tab === 'paste' ? C.teal : C.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            Paste Resume Text
          </button>
          <button onClick={() => setTab('profile')} style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${tab === 'profile' ? C.teal : C.border}`, background: tab === 'profile' ? C.tealLight : 'white', color: tab === 'profile' ? C.teal : C.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            Use Profile Skills
          </button>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Your Resume</label>
          {tab === 'paste' ? (
            <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={6}
              placeholder="Paste your resume text here... (copy from PDF or Word)"
              style={{ width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.ink, outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: font.body }} />
          ) : (
            <ProfileResumeBlurb onUse={setResumeText} />
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Job Description</label>
          <textarea value={jdText} onChange={e => setJdText(e.target.value)} rows={6}
            placeholder="Paste the job description here..."
            style={{ width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.ink, outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: font.body }} />
        </div>

        <button onClick={checkScore} disabled={loading || !resumeText.trim() || !jdText.trim()} className="btn-primary">
          {loading ? 'Checking...' : 'Check ATS Score'}
        </button>
      </div>

      {error && (
        <div style={{ background: C.rustLight, border: `1px solid ${C.rust}40`, color: C.rust, padding: '12px 16px', borderRadius: 6, fontSize: 13, marginTop: 16 }}>{error}</div>
      )}

      {result && (
        <div style={{ marginTop: 20 }}>
          {/* Score overview */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div style={{ ...css.card, textAlign: 'center' }}>
              <div style={css.statLabel}>OVERALL ATS</div>
              <FitDial score={result.overallScore} size={90} showDisclaimer={false} />
              <div style={{ fontSize: 11, fontWeight: 700, color: scoreColor(result.overallScore), marginTop: 4 }}>
                {result.overallScore >= 80 ? 'Strong' : result.overallScore >= 60 ? 'Good' : result.overallScore >= 40 ? 'Needs Work' : 'Poor'}
              </div>
            </div>
            <div style={{ ...css.card, textAlign: 'center' }}>
              <div style={css.statLabel}>SKILL MATCH</div>
              <div style={{ fontFamily: font.mono, fontSize: 36, fontWeight: 700, color: scoreColor(result.skillScore) }}>{result.skillScore}%</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{result.matchedKeywords?.length || 0} / {result.jdKeywords?.length || 0} keywords</div>
            </div>
            <div style={{ ...css.card, textAlign: 'center' }}>
              <div style={css.statLabel}>STRUCTURE</div>
              <div style={{ fontFamily: font.mono, fontSize: 36, fontWeight: 700, color: scoreColor(result.structureScore) }}>{result.structureScore}%</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{result.sections?.sections || 0} sections found</div>
            </div>
          </div>

          {/* Sub-scores */}
          <div style={{ ...css.card, marginBottom: 12 }}>
            <div style={css.sectionTitle}>Score Breakdown</div>
            {[
              { label: 'Keyword Match', value: result.skillScore, color: C.teal },
              { label: 'Resume Structure', value: result.structureScore, color: C.indigo },
              { label: 'Action Verbs', value: result.verbScore, color: C.amber },
              { label: 'Quantified Results', value: result.quantScore, color: '#6366F1' },
              { label: 'Length / Word Count', value: result.lengthScore, color: '#8B5CF6' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0', borderBottom: `1px solid ${C.borderLight}` }}>
                <span style={{ fontSize: 12, color: C.muted, width: 140, flexShrink: 0 }}>{item.label}</span>
                <div style={{ flex: 1, height: 6, background: C.borderLight, borderRadius: 3 }}>
                  <div style={{ width: `${item.value}%`, height: '100%', background: item.color, borderRadius: 3, transition: 'width 0.3s' }} />
                </div>
                <span style={{ fontFamily: font.mono, fontSize: 12, fontWeight: 600, color: C.ink, width: 36, textAlign: 'right' }}>{item.value}%</span>
              </div>
            ))}
          </div>

          {/* Matched keywords */}
          {result.matchedKeywords?.length > 0 && (
            <div style={{ ...css.card, marginBottom: 12 }}>
              <div style={css.sectionTitle}>Matched Keywords ({result.matchedKeywords.length})</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.matchedKeywords.map((k, i) => (
                  <span key={i} style={css.tag(C.tealLight, C.teal)}>{k}</span>
                ))}
              </div>
            </div>
          )}

          {/* Missing keywords */}
          {result.missingKeywords?.length > 0 && (
            <div style={{ ...css.card, marginBottom: 12, border: `1px solid ${C.rust}30` }}>
              <div style={{ ...css.sectionTitle, color: C.rust }}>Missing Keywords ({result.missingKeywords.length})</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.missingKeywords.map((k, i) => (
                  <span key={i} style={css.tag(C.rustLight, C.rust)}>{k}</span>
                ))}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>
                Add these to your resume where relevant to improve ATS scoring
              </div>
            </div>
          )}

          {/* Tips */}
          {result.tips?.length > 0 && (
            <div style={{ ...css.card }}>
              <div style={css.sectionTitle}>Improvement Tips</div>
              {result.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 0', borderBottom: i < result.tips.length - 1 ? `1px solid ${C.borderLight}` : 'none' }}>
                  <span style={{ width: 18, height: 18, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'white', background: tip.type === 'critical' ? C.rust : C.amber, flexShrink: 0, marginTop: 1 }}>
                    {tip.type === 'critical' ? '!' : 'i'}
                  </span>
                  <span style={{ fontSize: 13, color: C.ink, lineHeight: 1.4 }}>{tip.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ProfileResumeBlurb({ onUse }) {
  const [profile, setProfile] = useState(null)
  const [loaded, setLoaded] = useState(false)

  const loadProfile = async () => {
    if (loaded) return
    try {
      const data = await apiFetch('/api/profile')
      if (data) {
        setProfile(data)
        const blurb = [
          data.target_role ? `Target: ${data.target_role}` : '',
          data.experience_level ? `Experience: ${data.experience_level}` : '',
          data.education ? `Education: ${data.education}` : '',
          data.location ? `Location: ${data.location}` : '',
          data.skills?.length ? `Skills: ${data.skills.join(', ')}` : '',
          data.projects?.length ? `Projects: ${data.projects.join(', ')}` : '',
          data.certifications?.length ? `Certifications: ${data.certifications.join(', ')}` : '',
        ].filter(Boolean).join('\n')
        onUse(blurb)
      }
    } catch {}
    setLoaded(true)
  }

  return (
    <div>
      {!loaded && (
        <button onClick={loadProfile} style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${C.teal}`, background: 'white', color: C.teal, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
          Load from Profile
        </button>
      )}
      {profile && (
        <div style={{ padding: 12, borderRadius: 6, background: C.tealLight, fontSize: 12, color: C.teal, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
          Profile loaded — {profile.skills?.length || 0} skills, {profile.projects?.length || 0} projects
        </div>
      )}
      {loaded && !profile && (
        <div style={{ padding: 12, borderRadius: 6, background: C.amberLight, fontSize: 12, color: C.amber }}>
          No profile found. Set up your profile first, or paste your resume text manually.
        </div>
      )}
    </div>
  )
}
