import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

const TEMPLATES = [
  { id: 'minimal', name: 'Minimal', desc: 'Clean, ATS-friendly single-column layout', color: C.teal },
  { id: 'modern', name: 'Modern', desc: 'Two-column with sidebar for skills', color: C.indigo },
  { id: 'executive', name: 'Executive', desc: 'Professional format for experienced roles', color: C.amber },
]

export default function ResumeBuilder({ user }) {
  const [activeTemplate, setActiveTemplate] = useState('minimal')
  const [resumeData, setResumeData] = useState({
    name: '', email: '', phone: '', location: '', linkedin: '',
    summary: '', experience: [{ title: '', company: '', duration: '', description: '' }],
    education: [{ degree: '', school: '', year: '' }],
    skills: [], projects: [{ name: '', description: '', link: '' }],
    certifications: [],
  })
  const [skillInput, setSkillInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const [preview, setPreview] = useState(false)

  const addSkill = () => {
    const v = skillInput.trim()
    if (v && !resumeData.skills.includes(v)) {
      setResumeData({ ...resumeData, skills: [...resumeData.skills, v] })
      setSkillInput('')
    }
  }

  const addExperience = () => {
    setResumeData({ ...resumeData, experience: [...resumeData.experience, { title: '', company: '', duration: '', description: '' }] })
  }

  const updateExperience = (i, field, val) => {
    const exp = [...resumeData.experience]
    exp[i][field] = val
    setResumeData({ ...resumeData, experience: exp })
  }

  const removeExperience = (i) => {
    setResumeData({ ...resumeData, experience: resumeData.experience.filter((_, j) => j !== i) })
  }

  const addEducation = () => {
    setResumeData({ ...resumeData, education: [...resumeData.education, { degree: '', school: '', year: '' }] })
  }

  const updateEducation = (i, field, val) => {
    const edu = [...resumeData.education]
    edu[i][field] = val
    setResumeData({ ...resumeData, education: edu })
  }

  const addProject = () => {
    setResumeData({ ...resumeData, projects: [...resumeData.projects, { name: '', description: '', link: '' }] })
  }

  const updateProject = (i, field, val) => {
    const proj = [...resumeData.projects]
    proj[i][field] = val
    setResumeData({ ...resumeData, projects: proj })
  }

  const generateWithAI = async () => {
    setGenerating(true)
    try {
      const res = await apiFetch('/api/resume/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resumeData),
      })
      if (res.resume) {
        setPreview(true)
      }
    } catch {
      // fallback to local preview
      setPreview(true)
    }
    setGenerating(false)
  }

  const downloadResume = async () => {
    const el = document.getElementById('resume-preview')
    if (!el) return
    const html2pdf = (await import('html2pdf.js')).default
    const name = resumeData.name || 'Resume'
    const opt = {
      margin: [10, 10, 10, 10],
      filename: `${name.replace(/\s+/g, '_')}_Resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    }
    html2pdf().set(opt).from(el).save()
  }

  const Section = ({ title, children }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ ...css.formLabel, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</label>
      {children}
    </div>
  )

  const Input = ({ value, onChange, placeholder, ...props }) => (
    <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ ...css.input, fontSize: 12, padding: '8px 12px', borderRadius: 5, ...props }} />
  )

  return (
    <div style={{ maxWidth: 900, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={css.pageHeader}>
          <h1 style={css.pageTitle}>Resume Builder</h1>
          <p style={css.pageSubtitle}>Build an ATS-ready resume with AI assistance</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setPreview(!preview)} style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${C.border}`, background: 'white', fontSize: 12, fontWeight: 600, color: C.muted, cursor: 'pointer' }}>
            {preview ? 'Edit' : 'Preview'}
          </button>
          <button onClick={generateWithAI} disabled={generating} style={{ ...css.btn.secondary, padding: '8px 16px', fontSize: 12, opacity: generating ? 0.5 : 1 }}>
            {generating ? 'Generating...' : '✨ AI Enhance'}
          </button>
        </div>
      </div>

      {/* Templates */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {TEMPLATES.map(t => (
          <button key={t.id} onClick={() => setActiveTemplate(t.id)}
            style={{ flex: 1, padding: '12px 16px', borderRadius: 8, border: `2px solid ${activeTemplate === t.id ? t.color : C.border}`, background: activeTemplate === t.id ? t.color + '10' : 'white', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: activeTemplate === t.id ? t.color : C.ink }}>{t.name}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{t.desc}</div>
          </button>
        ))}
      </div>

      {preview ? (
        /* Resume Preview */
        <div id="resume-preview" style={{ ...css.card, padding: 32, minHeight: 400, ...(activeTemplate === 'modern' ? { display: 'grid', gridTemplateColumns: '1fr 220px', gap: 24 } : {}) }}>
          {activeTemplate === 'modern' ? (
            <>
              {/* Modern: Two-column */}
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 2 }}>{resumeData.name || 'Your Name'}</div>
                <div style={{ fontSize: 11, color: C.muted, marginBottom: 16 }}>
                  {[resumeData.email, resumeData.phone, resumeData.location, resumeData.linkedin].filter(Boolean).join(' · ')}
                </div>
                {resumeData.summary && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, borderBottom: `2px solid ${C.indigo}`, paddingBottom: 4 }}>Summary</div>
                    <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{resumeData.summary}</p>
                  </div>
                )}
                {resumeData.experience.some(e => e.title) && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, borderBottom: `2px solid ${C.indigo}`, paddingBottom: 4 }}>Experience</div>
                    {resumeData.experience.filter(e => e.title).map((exp, i) => (
                      <div key={i} style={{ marginBottom: 10 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{exp.title}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{exp.company}{exp.duration ? ` · ${exp.duration}` : ''}</div>
                        {exp.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{exp.description}</div>}
                      </div>
                    ))}
                  </div>
                )}
                {resumeData.projects.some(p => p.name) && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, borderBottom: `2px solid ${C.indigo}`, paddingBottom: 4 }}>Projects</div>
                    {resumeData.projects.filter(p => p.name).map((proj, i) => (
                      <div key={i} style={{ marginBottom: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{proj.name}</span>
                        {proj.link && <span style={{ fontSize: 11, color: C.indigo, marginLeft: 6 }}>↗</span>}
                        {proj.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{proj.description}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ borderLeft: `2px solid ${C.indigo}20`, paddingLeft: 16 }}>
                {resumeData.skills.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Skills</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {resumeData.skills.map(s => <span key={s} style={{ padding: '2px 8px', borderRadius: 3, background: C.indigoLight, color: C.indigo, fontSize: 10, fontWeight: 600 }}>{s}</span>)}
                    </div>
                  </div>
                )}
                {resumeData.education.some(e => e.degree) && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Education</div>
                    {resumeData.education.filter(e => e.degree).map((edu, i) => (
                      <div key={i} style={{ marginBottom: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{edu.degree}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{edu.school}{edu.year ? ` (${edu.year})` : ''}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : activeTemplate === 'executive' ? (
            <>
              {/* Executive: Centered header, professional */}
              <div style={{ textAlign: 'center', borderBottom: `3px double ${C.amber}`, paddingBottom: 12, marginBottom: 16 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>{resumeData.name || 'Your Name'}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                  {[resumeData.email, resumeData.phone, resumeData.location, resumeData.linkedin].filter(Boolean).join(' | ')}
                </div>
              </div>
              {resumeData.summary && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Professional Summary</div>
                  <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.6 }}>{resumeData.summary}</p>
                </div>
              )}
              {resumeData.experience.some(e => e.title) && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, borderBottom: `1px solid ${C.amber}40`, paddingBottom: 4 }}>Professional Experience</div>
                  {resumeData.experience.filter(e => e.title).map((exp, i) => (
                    <div key={i} style={{ marginBottom: 10, paddingLeft: 12, borderLeft: `2px solid ${C.amber}30` }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{exp.title}</div>
                      <div style={{ fontSize: 11, color: C.amber }}>{exp.company}{exp.duration ? ` · ${exp.duration}` : ''}</div>
                      {exp.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{exp.description}</div>}
                    </div>
                  ))}
                </div>
              )}
              {resumeData.education.some(e => e.degree) && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, borderBottom: `1px solid ${C.amber}40`, paddingBottom: 4 }}>Education</div>
                  {resumeData.education.filter(e => e.degree).map((edu, i) => (
                    <div key={i} style={{ marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{edu.degree}</span>
                      <span style={{ fontSize: 12, color: C.muted }}> — {edu.school}{edu.year ? ` (${edu.year})` : ''}</span>
                    </div>
                  ))}
                </div>
              )}
              {resumeData.skills.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, borderBottom: `1px solid ${C.amber}40`, paddingBottom: 4 }}>Core Competencies</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {resumeData.skills.map(s => <span key={s} style={{ padding: '3px 10px', borderRadius: 3, background: C.amberLight, color: C.amber, fontSize: 11, fontWeight: 600 }}>{s}</span>)}
                  </div>
                </div>
              )}
              {resumeData.projects.some(p => p.name) && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, borderBottom: `1px solid ${C.amber}40`, paddingBottom: 4 }}>Key Projects</div>
                  {resumeData.projects.filter(p => p.name).map((proj, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{proj.name}</span>
                      {proj.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{proj.description}</div>}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {/* Minimal: Clean single-column ATS-friendly */}
              <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, marginBottom: 4 }}>{resumeData.name || 'Your Name'}</div>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>
                {[resumeData.email, resumeData.phone, resumeData.location, resumeData.linkedin].filter(Boolean).join(' · ')}
              </div>
              {resumeData.summary && (
                <>
                  <h2 style={{ fontSize: 13, fontWeight: 700, color: C.teal, borderBottom: `1px solid ${C.border}`, paddingBottom: 4, marginTop: 16 }}>Summary</h2>
                  <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{resumeData.summary}</p>
                </>
              )}
              {resumeData.experience.some(e => e.title) && (
                <>
                  <h2 style={{ fontSize: 13, fontWeight: 700, color: C.teal, borderBottom: `1px solid ${C.border}`, paddingBottom: 4, marginTop: 16 }}>Experience</h2>
                  {resumeData.experience.filter(e => e.title).map((exp, i) => (
                    <div key={i} style={{ marginBottom: 10 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{exp.title}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{exp.company}{exp.duration ? ` · ${exp.duration}` : ''}</div>
                      {exp.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{exp.description}</div>}
                    </div>
                  ))}
                </>
              )}
              {resumeData.education.some(e => e.degree) && (
                <>
                  <h2 style={{ fontSize: 13, fontWeight: 700, color: C.teal, borderBottom: `1px solid ${C.border}`, paddingBottom: 4, marginTop: 16 }}>Education</h2>
                  {resumeData.education.filter(e => e.degree).map((edu, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{edu.degree}</span>
                      <span style={{ fontSize: 12, color: C.muted }}> — {edu.school}{edu.year ? ` (${edu.year})` : ''}</span>
                    </div>
                  ))}
                </>
              )}
              {resumeData.skills.length > 0 && (
                <>
                  <h2 style={{ fontSize: 13, fontWeight: 700, color: C.teal, borderBottom: `1px solid ${C.border}`, paddingBottom: 4, marginTop: 16 }}>Skills</h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                    {resumeData.skills.map(s => <span key={s} style={{ padding: '2px 8px', borderRadius: 3, background: C.tealLight, color: C.teal, fontSize: 11, fontWeight: 600 }}>{s}</span>)}
                  </div>
                </>
              )}
              {resumeData.projects.some(p => p.name) && (
                <>
                  <h2 style={{ fontSize: 13, fontWeight: 700, color: C.teal, borderBottom: `1px solid ${C.border}`, paddingBottom: 4, marginTop: 16 }}>Projects</h2>
                  {resumeData.projects.filter(p => p.name).map((proj, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{proj.name}</span>
                      {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: C.teal, marginLeft: 6 }}>↗</a>}
                      {proj.description && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{proj.description}</div>}
                    </div>
                  ))}
                </>
              )}
            </>
          )}
          <button onClick={downloadResume} style={{ ...css.btn.primary, marginTop: 20, padding: '8px 16px', fontSize: 12 }}>
            Download PDF
          </button>
        </div>
      ) : (
        /* Edit Form */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ ...css.card }}>
            <Section title="Contact">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Input value={resumeData.name} onChange={v => setResumeData({ ...resumeData, name: v })} placeholder="Full name" />
                <Input value={resumeData.email} onChange={v => setResumeData({ ...resumeData, email: v })} placeholder="Email" type="email" />
                <div style={{ display: 'flex', gap: 8 }}>
                  <Input value={resumeData.phone} onChange={v => setResumeData({ ...resumeData, phone: v })} placeholder="Phone" />
                  <Input value={resumeData.location} onChange={v => setResumeData({ ...resumeData, location: v })} placeholder="Location" />
                </div>
                <Input value={resumeData.linkedin} onChange={v => setResumeData({ ...resumeData, linkedin: v })} placeholder="LinkedIn URL" />
              </div>
            </Section>
            <Section title="Summary">
              <textarea value={resumeData.summary} onChange={e => setResumeData({ ...resumeData, summary: e.target.value })}
                placeholder="2-3 sentences about your professional background and goals..."
                rows={3} style={{ width: '100%', padding: '8px 12px', border: `1px solid ${C.border}`, borderRadius: 5, fontSize: 12, color: C.ink, outline: 'none', resize: 'vertical', fontFamily: font.body }} />
            </Section>
            <Section title="Skills">
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                <Input value={skillInput} onChange={setSkillInput} placeholder="Add a skill" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                <button onClick={addSkill} style={{ ...css.btn.secondary, padding: '8px 14px', fontSize: 11, borderRadius: 5 }}>Add</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {resumeData.skills.map(s => (
                  <span key={s} onClick={() => setResumeData({ ...resumeData, skills: resumeData.skills.filter(x => x !== s) })}
                    style={{ padding: '3px 8px', borderRadius: 3, background: C.tealLight, color: C.teal, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                    {s} ×
                  </span>
                ))}
              </div>
            </Section>
          </div>

          <div style={{ ...css.card }}>
            <Section title="Experience">
              {resumeData.experience.map((exp, i) => (
                <div key={i} style={{ marginBottom: 12, padding: 10, borderRadius: 6, background: C.paper, position: 'relative' }}>
                  {resumeData.experience.length > 1 && (
                    <button onClick={() => removeExperience(i)} style={{ position: 'absolute', top: 6, right: 6, background: 'none', border: 'none', color: C.rust, cursor: 'pointer', fontSize: 14 }}>×</button>
                  )}
                  <Input value={exp.title} onChange={v => updateExperience(i, 'title', v)} placeholder="Job title" />
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    <Input value={exp.company} onChange={v => updateExperience(i, 'company', v)} placeholder="Company" />
                    <Input value={exp.duration} onChange={v => updateExperience(i, 'duration', v)} placeholder="Duration" style={{ width: 120, flexShrink: 0 }} />
                  </div>
                  <textarea value={exp.description} onChange={e => updateExperience(i, 'description', e.target.value)}
                    placeholder="Key achievements and responsibilities..." rows={2}
                    style={{ width: '100%', padding: '8px 12px', border: `1px solid ${C.border}`, borderRadius: 5, fontSize: 12, color: C.ink, outline: 'none', resize: 'vertical', fontFamily: font.body, marginTop: 6 }} />
                </div>
              ))}
              <button onClick={addExperience} style={{ width: '100%', padding: '8px', borderRadius: 5, border: `1px dashed ${C.border}`, background: 'transparent', color: C.muted, fontSize: 11, cursor: 'pointer' }}>+ Add experience</button>
            </Section>

            <Section title="Education">
              {resumeData.education.map((edu, i) => (
                <div key={i} style={{ marginBottom: 8, display: 'flex', gap: 6 }}>
                  <Input value={edu.degree} onChange={v => updateEducation(i, 'degree', v)} placeholder="Degree" />
                  <Input value={edu.school} onChange={v => updateEducation(i, 'school', v)} placeholder="School" />
                  <Input value={edu.year} onChange={v => updateEducation(i, 'year', v)} placeholder="Year" style={{ width: 80, flexShrink: 0 }} />
                </div>
              ))}
              <button onClick={addEducation} style={{ width: '100%', padding: '8px', borderRadius: 5, border: `1px dashed ${C.border}`, background: 'transparent', color: C.muted, fontSize: 11, cursor: 'pointer' }}>+ Add education</button>
            </Section>

            <Section title="Projects">
              {resumeData.projects.map((proj, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input value={proj.name} onChange={v => updateProject(i, 'name', v)} placeholder="Project name" />
                    <Input value={proj.link} onChange={v => updateProject(i, 'link', v)} placeholder="Link" />
                  </div>
                  <textarea value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)}
                    placeholder="Brief description..." rows={1}
                    style={{ width: '100%', padding: '6px 12px', border: `1px solid ${C.border}`, borderRadius: 5, fontSize: 12, color: C.ink, outline: 'none', resize: 'none', fontFamily: font.body, marginTop: 6 }} />
                </div>
              ))}
              <button onClick={addProject} style={{ width: '100%', padding: '8px', borderRadius: 5, border: `1px dashed ${C.border}`, background: 'transparent', color: C.muted, fontSize: 11, cursor: 'pointer' }}>+ Add project</button>
            </Section>
          </div>
        </div>
      )}
    </div>
  )
}
