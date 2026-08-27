import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch, safeUrl } from '../lib/api'


const STATUSES = [
  { key: 'saved', label: 'Saved', color: '#6B7280', bg: '#F3F4F6' },
  { key: 'applied', label: 'Applied', color: C.indigo, bg: C.indigoLight },
  { key: 'assessment', label: 'Assessment', color: C.amber, bg: C.amberLight },
  { key: 'interview', label: 'Interview', color: C.teal, bg: C.tealLight },
  { key: 'offer', label: 'Offer', color: '#059669', bg: '#D1FAE5' },
  { key: 'rejected', label: 'Rejected', color: C.rust, bg: C.rustLight },
  { key: 'withdrawn', label: 'Withdrawn', color: C.subtle, bg: '#F9FAFB' },
]

const STATUS_MAP = Object.fromEntries(STATUSES.map(s => [s.key, s]))

export default function Tracker({ user }) {
  const [apps, setApps] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({ job_title: '', company: '', location: '', url: '', status: 'saved', notes: '', salary_min: '', salary_max: '', required_skills: '' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [interviewPrep, setInterviewPrep] = useState(null)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const [a, s] = await Promise.all([
        apiFetch(`/api/applications`),
        apiFetch(`/api/applications/stats`),
      ])
      setApps(Array.isArray(a) ? a : [])
      if (s && s.total !== undefined) setStats(s)
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to load applications. Please try again.' })
    }
    setLoading(false)
  }

  const save = async () => {
    if (!form.job_title.trim() || !form.company.trim()) { setMsg({ type: 'error', text: 'Job title and company are required.' }); return }
    setSaving(true)
    setMsg(null)
    const body = {
      ...form,
      salary_min: form.salary_min ? Number(form.salary_min) : 0,
      salary_max: form.salary_max ? Number(form.salary_max) : 0,
      required_skills: form.required_skills ? form.required_skills.split(',').map(s => s.trim()).filter(Boolean) : [],
    }
    try {
      if (editingId) {
        const r = await apiFetch(`/api/applications/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        if (r.error) setMsg({ type: 'error', text: r.error })
        else { setMsg({ type: 'success', text: 'Application updated.' }); setEditingId(null); resetForm(); load() }
      } else {
        const r = await apiFetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        if (r.error) setMsg({ type: 'error', text: r.error })
        else { setMsg({ type: 'success', text: 'Application added.' }); resetForm(); load() }
      }
    } catch (e) { setMsg({ type: 'error', text: e.message || 'Network error' }) }
    setSaving(false)
  }

  const updateStatus = async (id, newStatus) => {
    try {
      const r = await apiFetch(`/api/applications/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
      if (!r.error) load()
    } catch {}
  }

  const remove = async (id) => {
    if (!confirm('Remove this application?')) return
    try { await apiFetch(`/api/applications/${id}`, { method: 'DELETE' }) } catch {}
    load()
  }

  const startEdit = (app) => {
    setEditingId(app.id)
    setForm({
      job_title: app.job_title || '',
      company: app.company || '',
      location: app.location || '',
      url: app.url || '',
      status: app.status || 'saved',
      notes: app.notes || '',
      salary_min: app.salary_min || '',
      salary_max: app.salary_max || '',
      required_skills: (app.required_skills || []).join(', '),
    })
    setShowAdd(true)
  }

  const resetForm = () => {
    setForm({ job_title: '', company: '', location: '', url: '', status: 'saved', notes: '', salary_min: '', salary_max: '', required_skills: '' })
    setEditingId(null)
    setShowAdd(false)
  }

  const loadInterviewPrep = async (appId) => {
    try {
      const r = await apiFetch(`/api/outcomes/interview-prep?application_id=${appId}`)
      if (r && !r.error) setInterviewPrep(r)
    } catch {}
  }

  const filtered = filter === 'all' ? apps : apps.filter(a => a.status === filter)

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div style={{ width: 32, height: 32, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  return (
    <div style={{ animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={css.pageHeader}>
          <h1 style={css.pageTitle}>📌 Application Tracker</h1>
          <p style={css.pageSubtitle}>{apps.length} total applications</p>
        </div>
        <button onClick={() => { resetForm(); setShowAdd(!showAdd) }}
          style={{ ...css.btn.primary, display: 'flex', alignItems: 'center', gap: 6 }}>
          {showAdd ? 'Cancel' : '+ Add Application'}
        </button>
      </div>

      {msg && (
        <div style={{ padding: '10px 14px', borderRadius: 6, marginBottom: 16, fontSize: 13, fontWeight: 500,
          background: msg.type === 'error' ? C.rustLight : C.tealLight, color: msg.type === 'error' ? C.rust : C.teal,
          border: `1px solid ${msg.type === 'error' ? C.rust : C.teal}` }}>
          {msg.text}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Total', value: stats.total, icon: '📊' },
            { label: 'Interviews', value: stats.byStatus?.interview || 0, icon: '🎙️' },
            { label: 'Offers', value: stats.byStatus?.offer || 0, icon: '🏆' },
            { label: 'Rejected', value: stats.byStatus?.rejected || 0, icon: '❌' },
            { label: 'Response Rate', value: `${stats.responseRate}%`, icon: '📨' },
            { label: 'Interview Rate', value: `${stats.interviewRate}%`, icon: '✅' },
          ].map(s => (
            <div key={s.label} className="card-lift" style={{ ...css.card, padding: '14px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
              <div style={css.statLabel}>{s.label}</div>
              <div style={{ fontFamily: font.mono, fontSize: 20, fontWeight: 700, color: C.ink }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Pipeline visualization */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, padding: '12px 16px', background: '#F8F9FA', borderRadius: 8, border: `1px solid ${C.border}` }}>
        {STATUSES.map(s => {
          const count = stats?.byStatus?.[s.key] || 0
          return (
            <button key={s.key} onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
              style={{ flex: 1, padding: '8px 6px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid', cursor: 'pointer', textAlign: 'center',
                borderColor: filter === s.key ? s.color : 'transparent',
                background: filter === s.key ? s.bg : 'transparent',
                color: filter === s.key ? s.color : C.muted,
              }}>
              <div style={{ fontFamily: font.mono, fontSize: 16, fontWeight: 700 }}>{count}</div>
              <div style={{ marginTop: 2 }}>{s.label}</div>
            </button>
          )
        })}
      </div>

      {/* Add/Edit Form */}
      {showAdd && (
        <div style={{ ...css.card, marginBottom: 20, borderLeft: `3px solid ${C.teal}` }}>
          <div style={css.sectionTitle}>{editingId ? 'Edit Application' : 'New Application'}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={css.statLabel}>Job Title *</label>
              <input value={form.job_title} onChange={e => setForm({ ...form, job_title: e.target.value })} style={css.input} placeholder="e.g. Frontend Developer" />
            </div>
            <div>
              <label style={css.statLabel}>Company *</label>
              <input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} style={css.input} placeholder="e.g. Google" />
            </div>
            <div>
              <label style={css.statLabel}>Location</label>
              <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} style={css.input} placeholder="e.g. Bangalore" />
            </div>
            <div>
              <label style={css.statLabel}>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={css.input}>
                {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label style={css.statLabel}>Salary Range (LPA)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" value={form.salary_min} onChange={e => setForm({ ...form, salary_min: e.target.value })} style={{ ...css.input, width: '50%' }} placeholder="Min" />
                <input type="number" value={form.salary_max} onChange={e => setForm({ ...form, salary_max: e.target.value })} style={{ ...css.input, width: '50%' }} placeholder="Max" />
              </div>
            </div>
            <div>
              <label style={css.statLabel}>URL</label>
              <input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} style={css.input} placeholder="https://..." />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={css.statLabel}>Required Skills (comma-separated)</label>
            <input value={form.required_skills} onChange={e => setForm({ ...form, required_skills: e.target.value })} style={css.input} placeholder="e.g. react, javascript, sql" />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={css.statLabel}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ ...css.input, minHeight: 60, resize: 'vertical' }} placeholder="Interview date, contact person, follow-up reminders..." />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button onClick={save} disabled={saving} style={{ ...css.btn.primary, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving...' : editingId ? 'Update' : 'Add Application'}</button>
            <button onClick={resetForm} style={{ ...css.btn.secondary, background: 'white', color: C.muted, border: `1px solid ${C.border}` }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Application list */}
      {filtered.length === 0 ? (
        <div style={{ ...css.card, textAlign: 'center', padding: '48px 20px', animation: 'fadeInUp 400ms ease-out' }}>
          <div className="empty-state-icon">{apps.length === 0 ? '📌' : '🔍'}</div>
          <div className="empty-state-title">
            {apps.length === 0 ? 'No applications tracked yet' : `No ${filter} applications`}
          </div>
          <div className="empty-state-desc">
            {apps.length === 0 ? 'Start tracking your job applications to see your progress and get personalized insights.' : 'Try a different filter or add a new application.'}
          </div>
          {apps.length === 0 && (
            <button onClick={() => setShowAdd(true)} style={css.btn.primary}>Add your first application</button>
          )}
        </div>
      ) : (
        <div style={{ ...css.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px 100px 120px 80px 90px', gap: 0, padding: '10px 16px', background: '#F8F9FA', borderBottom: `2px solid ${C.border}` }}>
            {['JOB', 'COMPANY', 'SALARY', 'STATUS', 'DATE', 'ACTIONS'].map(h => (
              <div key={h} style={css.tableHeader}>{h}</div>
            ))}
          </div>
          {filtered.map(app => {
            const st = STATUS_MAP[app.status] || STATUS_MAP.saved
            const date = app.applied_at || app.created_at
            return (
              <div key={app.id} style={{ display: 'grid', gridTemplateColumns: '1fr 130px 100px 120px 80px 90px', gap: 0, padding: '10px 16px', borderBottom: `1px solid ${C.borderLight}`, alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.ink, ...css.truncate }}>
                    {app.url ? <a href={safeUrl(app.url)} target="_blank" rel="noopener noreferrer" style={{ color: C.ink, textDecoration: 'none' }}>{app.job_title}</a> : app.job_title}
                  </div>
                  {app.location && <div style={{ fontSize: 10, color: C.subtle, marginTop: 2 }}>{app.location}</div>}
                </div>
                <div style={{ fontSize: 11, color: C.muted, ...css.truncate }}>{app.company}</div>
                <div style={css.monoValue}>
                  {app.salary_min > 0 ? `${app.salary_min}–${app.salary_max} LPA` : '—'}
                </div>
                <div>
                  <select value={app.status} onChange={e => updateStatus(app.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600, border: `1px solid ${st.color}30`, background: st.bg, color: st.color, cursor: 'pointer', fontFamily: font.mono }}>
                    {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                <div style={{ fontFamily: font.mono, fontSize: 10, color: C.subtle }}>
                  {date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {app.status === 'interview' && (
                    <button onClick={() => loadInterviewPrep(app.id)} style={{ fontSize: 10, padding: '3px 6px', borderRadius: 3, border: `1px solid ${C.teal}`, background: 'white', color: C.teal, cursor: 'pointer', fontWeight: 600 }}>Prep</button>
                  )}
                  <button onClick={() => startEdit(app)} style={{ fontSize: 10, padding: '3px 6px', borderRadius: 3, border: `1px solid ${C.border}`, background: 'white', color: C.muted, cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => remove(app.id)} style={{ fontSize: 10, padding: '3px 6px', borderRadius: 3, border: `1px solid ${C.rust}30`, background: 'white', color: C.rust, cursor: 'pointer' }}>Del</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Interview Prep Modal */}
      {interviewPrep && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
          onClick={() => setInterviewPrep(null)}>
          <div style={{ background: 'white', borderRadius: 10, padding: 28, maxWidth: 500, width: '90%', maxHeight: '80vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div style={css.sectionTitle}>Interview Prep</div>
                <div style={{ fontSize: 12, color: C.muted }}>{interviewPrep.job_title} at {interviewPrep.company}</div>
              </div>
              <button onClick={() => setInterviewPrep(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: C.muted }}>×</button>
            </div>
            {interviewPrep.strength_topics?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ ...css.statLabel, color: C.teal }}>YOUR STRENGTHS</div>
                {interviewPrep.strength_topics.map((t, i) => (
                  <div key={i} style={{ fontSize: 12, color: C.ink, padding: '6px 0', borderBottom: `1px solid ${C.borderLight}` }}>✓ {t}</div>
                ))}
              </div>
            )}
            {interviewPrep.review_topics?.length > 0 && (
              <div>
                <div style={{ ...css.statLabel, color: C.rust }}>REVIEW THESE</div>
                {interviewPrep.review_topics.map((t, i) => (
                  <div key={i} style={{ fontSize: 12, color: C.ink, padding: '6px 0', borderBottom: `1px solid ${C.borderLight}` }}>✗ {t}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
