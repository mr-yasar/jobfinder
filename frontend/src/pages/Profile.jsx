import { useState, useEffect, useRef } from 'react'
import { C, font, css, icons } from '../lib/theme'
import { apiFetch, apiFetchRaw } from '../lib/api'
import AutocompleteInput from '../components/AutocompleteInput'

const ROLE_SUGGESTIONS = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Web Developer', 'Software Engineer', 'Software Developer',
  'React Developer', 'Angular Developer', 'Vue.js Developer', 'Node.js Developer', 'Python Developer', 'Java Developer',
  'iOS Developer', 'Android Developer', 'Mobile App Developer', 'Flutter Developer', 'React Native Developer',
  'UI Developer', 'UI Engineer', 'UX Developer', 'UI/UX Designer', 'Product Designer', 'UX Researcher',
  'DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer', 'Infrastructure Engineer', 'Platform Engineer',
  'Data Scientist', 'Data Analyst', 'Data Engineer', 'Machine Learning Engineer', 'AI Engineer', 'ML Ops Engineer',
  'Business Intelligence Analyst', 'Analytics Engineer', 'Quantitative Analyst',
  'Database Administrator', 'SQL Developer', 'Data Architect',
  'Cybersecurity Analyst', 'Security Engineer', 'Penetration Tester', 'Security Analyst', 'SOC Analyst',
  'QA Engineer', 'Quality Assurance Engineer', 'Test Engineer', 'Automation Test Engineer', 'SDET',
  'Scrum Master', 'Project Manager', 'Product Manager', 'Technical Program Manager', 'Delivery Manager',
  'Technical Writer', 'Developer Advocate', 'Solutions Architect', 'Solutions Engineer',
  'Systems Administrator', 'Linux Administrator', 'Network Engineer', 'IT Support Specialist',
  'Embedded Systems Engineer', 'Firmware Engineer', 'Hardware Engineer', 'VLSI Design Engineer',
  'Blockchain Developer', 'Web3 Developer', 'Smart Contract Developer',
  'Game Developer', 'Unity Developer', 'Unreal Engine Developer',
  'AR/VR Developer', '3D Artist', 'Technical Artist',
  'Site Manager', 'IT Manager', 'Engineering Manager', 'CTO', 'VP of Engineering',
  'Release Engineer', 'Build Engineer', 'Configuration Manager',
  'CAD Designer', 'Mechanical Design Engineer', 'Electronics Engineer',
  'Content Strategist', 'SEO Specialist', 'Digital Marketing Specialist',
  'Growth Hacker', 'Product Analyst', 'Business Analyst',
  'Technical Support Engineer', 'Customer Success Manager',
  'ERP Consultant', 'CRM Developer', 'Salesforce Developer',
  'SAP Consultant', 'ServiceNow Developer',
  'AI Prompt Engineer', 'LLM Engineer', 'Generative AI Engineer',
  'Robotics Engineer', 'Autonomous Vehicle Engineer',
  'Cloud Architect', 'AWS Solutions Architect', 'Azure Solutions Architect', 'GCP Architect',
  'Kubernetes Engineer', 'Docker Specialist', 'Terraform Engineer',
  'Vue Developer', 'Svelte Developer', 'Next.js Developer', 'Nuxt.js Developer',
  'Django Developer', 'Flask Developer', 'FastAPI Developer', 'Spring Boot Developer',
  'Laravel Developer', 'Ruby on Rails Developer', 'PHP Developer', '.NET Developer', 'C# Developer',
  'Go Developer', 'Rust Developer', 'TypeScript Developer', 'Swift Developer', 'Kotlin Developer',
  'Graphics Programmer', 'Computer Vision Engineer', 'NLP Engineer', 'Speech Recognition Engineer',
  'Quantitative Developer', 'FinTech Developer', 'HealthTech Developer',
]

const SKILL_SUGGESTIONS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'swift', 'kotlin',
  'react', 'vue', 'angular', 'svelte', 'next.js', 'node.js', 'express', 'django', 'flask', 'fastapi',
  'spring boot', 'rails', 'laravel', '.net',
  'html', 'css', 'sass', 'tailwind', 'bootstrap',
  'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
  'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform',
  'git', 'ci/cd', 'jenkins', 'github actions',
  'rest api', 'graphql', 'grpc',
  'machine learning', 'deep learning', 'nlp', 'data science', 'ai',
  'figma', 'sketch', 'adobe xd',
  'agile', 'scrum', 'jira',
  'linux', 'bash', 'shell scripting',
  'react native', 'flutter', 'ios', 'android',
]

const LEVELS = ['Entry Level (0-2 years)', 'Mid Level (3-5 years)', 'Senior (6-10 years)', 'Lead/Principal (10+ years)']
const MODES = ['Remote', 'Hybrid', 'On-site', 'No preference']

export default function Profile({ user }) {
  const [profile, setProfile] = useState(null)
  const [edit, setEdit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({
    target_role: '', experience_level: '', skills: [], education: '', projects: [],
    certifications: [], github: '', portfolio: '', location: '', work_mode: 'No preference',
  })
  const [skillInput, setSkillInput] = useState('')
  const [projectInput, setProjectInput] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    try {
      const data = await apiFetch(`/api/profile`)
      if (data && data.id) { setProfile(data); setForm(prev => ({ ...prev, ...data })) }
    } catch {}
  }

  const save = async () => {
    setSaving(true); setMsg('')
    try {
      const data = await apiFetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (data.error) { setMsg(data.error) } else { setProfile(data); setEdit(false); setMsg('Profile saved — dashboard is now personalized!') }
    } catch { setMsg('Connection failed — is backend running?') }
    setSaving(false)
  }

  const uploadResume = async () => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setMsg('File is too large. Please upload a PDF or DOCX under 5 MB.')
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    setUploading(true); setMsg('')
    const fd = new FormData(); fd.append('resume', file)
    try {
      const res = await apiFetchRaw('/api/resume/parse', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) { setMsg(data.error || 'Parse failed'); setUploading(false); return }
      if (data.profile) {
        setForm(prev => ({ ...prev, ...data.profile }))
        setMsg(`Extracted ${data.profile.skills?.length || 0} skills from resume. Review and save.`)
      }
    } catch { setMsg('Connection failed — is backend running?') }
    setUploading(false)
  }

  const addSkill = () => {
    const v = skillInput.trim()
    if (v && !form.skills.includes(v)) { setForm({ ...form, skills: [...form.skills, v] }); setSkillInput('') }
  }

  const addProject = () => {
    const v = projectInput.trim()
    if (v && !form.projects.includes(v)) { setForm({ ...form, projects: [...form.projects, v] }); setProjectInput('') }
  }

  const needsReview = (k) => { const v = form[k]; return !v || v === '' || (Array.isArray(v) && v.length === 0) }

  return (
    <div style={{ maxWidth: 660, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={css.pageHeader}>
        <h1 style={css.pageTitle}>Profile</h1>
        <p style={css.pageSubtitle}>Your skills and experience — powers all scoring and recommendations</p>
      </div>

      {msg && (
        <div style={{ background: msg.includes('failed') || msg.includes('error') ? C.rustLight : C.tealLight,
          border: `1px solid ${msg.includes('failed') || msg.includes('error') ? C.rust : C.teal}25`,
          color: msg.includes('failed') || msg.includes('error') ? C.rust : C.teal,
          padding: '12px 16px', borderRadius: 8, fontSize: 13, marginBottom: 20, fontWeight: 500 }}>{msg}</div>
      )}

      {/* Resume upload card */}
      <div style={css.cardSection}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          {icons.upload(C.teal)}
          <span style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.ink }}>Resume Parser</span>
          <span style={{ fontSize: 11, color: C.subtle, marginLeft: 4 }}>optional</span>
        </div>
        <div onClick={() => inputRef.current?.click()} style={{
          border: `2px dashed ${file ? C.teal : C.faint}`, borderRadius: 8, padding: '32px', textAlign: 'center',
          cursor: 'pointer', background: file ? C.tealLight : '#FCFCFC', transition: 'all 0.15s',
        }}>
          <input ref={inputRef} type="file" accept=".pdf,.docx,.doc" onChange={e => { setFile(e.target.files[0]); setMsg('') }} style={{ display: 'none' }} />
          {file ? (
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{file.name}</div>
              <div style={{ fontSize: 11, color: C.subtle, marginTop: 4 }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 28, marginBottom: 8, color: C.faint }}>↑</div>
              <div style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>Upload PDF or DOCX to auto-fill your profile</div>
              <div style={{ fontSize: 11, color: C.subtle, marginTop: 4 }}>Skills, experience level, and education extracted automatically</div>
            </div>
          )}
        </div>
        <button onClick={uploadResume} disabled={!file || uploading}
          className="btn-primary" style={{ marginTop: 14, opacity: (!file || uploading) ? 0.5 : 1 }}>
          {uploading ? 'Parsing...' : 'Parse & extract'}
        </button>
      </div>

      {/* Profile form */}
      <div style={css.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          {icons.profile(C.teal)}
          <span style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.ink }}>Your Details</span>
          {profile && !edit && <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 4, background: C.tealLight, color: C.teal, letterSpacing: '0.05em' }}>SAVED</span>}
          {!profile && !edit && <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 4, background: C.amberLight, color: C.amber, letterSpacing: '0.05em' }}>NEW</span>}
        </div>

        {profile && !edit ? (
          <div>
            {[
              ['Target role', form.target_role],
              ['Experience', form.experience_level],
              ['Education', form.education],
              ['Location', form.location],
              ['Work mode', form.work_mode],
              ['GitHub', form.github],
              ['Portfolio', form.portfolio],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${C.borderLight}` }}>
                <span style={{ fontSize: 12, color: C.muted }}>{k}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: v ? C.ink : C.subtle, fontStyle: v ? 'normal' : 'italic' }}>{v || '—'}</span>
              </div>
            ))}
            {form.skills?.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Skills ({form.skills.length})</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {form.skills.map(s => <span key={s} style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: C.tealLight, color: C.teal, fontFamily: font.mono }}>{s}</span>)}
                </div>
              </div>
            )}
            {form.projects?.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Projects ({form.projects.length})</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {form.projects.map(p => <span key={p} style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: C.indigoLight, color: C.indigo, fontFamily: font.mono }}>{p}</span>)}
                </div>
              </div>
            )}
            <button onClick={() => setEdit(true)} className="btn-primary" style={{ marginTop: 20 }}>Edit profile</button>
          </div>
        ) : (
          <div>
            {[
              ['Target Role *', 'target_role', 'e.g. Senior Frontend Engineer'],
              ['Education', 'education', 'e.g. B.S. Computer Science'],
              ['GitHub URL', 'github', 'https://github.com/you'],
              ['Portfolio URL', 'portfolio', 'https://yoursite.com'],
            ].map(([label, key, ph]) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={{ ...css.formLabel, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {label} {needsReview(key) && <span style={{ fontSize: 10, color: C.amber, textTransform: 'none', letterSpacing: 0 }}>needs review</span>}
                </label>
                {key === 'target_role' ? (
                  <AutocompleteInput
                    value={form[key] || ''} onChange={v => setForm({ ...form, [key]: v })}
                    onSelect={v => setForm({ ...form, [key]: v })}
                    suggestions={ROLE_SUGGESTIONS}
                    placeholder={ph}
                  />
                ) : (
                  <input type="text" value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={ph}
                    style={css.input} />
                )}
              </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div>
                <label style={css.formLabel}>Experience Level</label>
                <select value={form.experience_level} onChange={e => setForm({ ...form, experience_level: e.target.value })}
                  style={css.input}>
                  <option value="">Select</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label style={css.formLabel}>Work Mode</label>
                <select value={form.work_mode} onChange={e => setForm({ ...form, work_mode: e.target.value })}
                  style={css.input}>
                  {MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ ...css.formLabel, display: 'flex', alignItems: 'center', gap: 6 }}>
                Skills * {needsReview('skills') && <span style={{ fontSize: 10, color: C.amber, textTransform: 'none', letterSpacing: 0 }}>at least 1 required</span>}
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <AutocompleteInput
                  value={skillInput} onChange={setSkillInput}
                  onSelect={(v) => { if (v && !form.skills.includes(v)) { setForm({ ...form, skills: [...form.skills, v] }); setSkillInput('') } }}
                  suggestions={SKILL_SUGGESTIONS.filter(s => !form.skills.includes(s))}
                  placeholder="Type a skill and select or press Enter"
                  style={{ flex: 1 }}
                />
                <button onClick={addSkill} style={css.btn.secondary}>Add</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {form.skills.map(s => (
                  <span key={s} style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: C.tealLight, color: C.teal, fontFamily: font.mono, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={() => setForm({ ...form, skills: form.skills.filter(x => x !== s) })}>
                    {s} <span style={{ fontSize: 10, opacity: 0.6 }}>×</span>
                  </span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ ...css.formLabel, display: 'flex', alignItems: 'center', gap: 6 }}>
                Projects {needsReview('projects') && <span style={{ fontSize: 10, color: C.subtle, textTransform: 'none', letterSpacing: 0 }}>optional but helps your score</span>}
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input type="text" value={projectInput} onChange={e => setProjectInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addProject())}
                  placeholder="e.g. E-commerce app, Chatbot, Portfolio site" style={{ ...css.input, flex: 1 }} />
                <button onClick={addProject} style={css.btn.secondary}>Add</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {(form.projects || []).map(p => (
                  <span key={p} style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: C.indigoLight, color: C.indigo, fontFamily: font.mono, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={() => setForm({ ...form, projects: form.projects.filter(x => x !== p) })}>
                    {p} <span style={{ fontSize: 10, opacity: 0.6 }}>×</span>
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={save} disabled={saving || !form.target_role || form.skills.length === 0} className="btn-primary">
                {saving ? 'Saving...' : 'Save profile'}
              </button>
              <button onClick={() => { setEdit(false); if (profile) setForm({ ...profile }) }} style={{ padding: '10px 18px', background: 'none', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13, color: C.muted, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
