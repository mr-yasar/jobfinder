import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch, apiFetchRaw } from '../lib/api'
import { useAuth } from '../lib/AuthContext'

export default function Settings({ user }) {
  const { signOut } = useAuth()
  const [msg, setMsg] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const exportJSON = async () => {
    setExporting(true)
    try {
      const r = await apiFetchRaw(`/api/export`)
      if (!r.ok) throw new Error('Export failed')
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `jobfit-export-${Date.now()}.json`; a.click()
      URL.revokeObjectURL(url)
      setMsg({ type: 'success', text: 'Data exported successfully.' })
    } catch (e) { setMsg({ type: 'error', text: 'Export failed. Please try again.' }) }
    setExporting(false)
  }

  const exportCSV = async () => {
    setExporting(true)
    try {
      const r = await apiFetchRaw(`/api/export/csv`)
      if (!r.ok) throw new Error('Export failed')
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `jobfit-applications-${Date.now()}.csv`; a.click()
      URL.revokeObjectURL(url)
      setMsg({ type: 'success', text: 'Applications exported as CSV.' })
    } catch (e) { setMsg({ type: 'error', text: 'Export failed. Please try again.' }) }
    setExporting(false)
  }

  const deleteData = async (type) => {
    const labels = { profile: 'your profile', applications: 'all applications', account: 'ALL your data (this cannot be undone)' }
    if (!confirm(`Are you sure you want to delete ${labels[type]}?`)) return
    setDeleting(type)
    try {
      const url = type === 'account' ? `/api/account` : `/api/${type}`
      const r = await apiFetch(url, { method: 'DELETE' })
      if (r.error) setMsg({ type: 'error', text: r.error })
      else {
        setMsg({ type: 'success', text: r.message || 'Deleted successfully.' })
        if (type === 'account') {
          await signOut()
        }
      }
    } catch { setMsg({ type: 'error', text: 'Network error' }) }
    setDeleting(null)
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>Settings</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Manage your data and privacy</p>
      </div>

      {msg && (
        <div style={{ padding: '10px 14px', borderRadius: 6, marginBottom: 16, fontSize: 13, fontWeight: 500,
          background: msg.type === 'error' ? C.rustLight : C.tealLight, color: msg.type === 'error' ? C.rust : C.teal,
          border: `1px solid ${msg.type === 'error' ? C.rust : C.teal}` }}>
          {msg.text}
        </div>
      )}

      {/* Export */}
      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={css.sectionTitle}>Export Your Data</div>
        <p style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>Download a complete copy of your profile, applications, and activity.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={exportJSON} disabled={exporting} style={{ ...css.btn.primary, opacity: exporting ? 0.6 : 1 }}>
            {exporting ? 'Exporting...' : 'Export JSON (Full Data)'}
          </button>
          <button onClick={exportCSV} disabled={exporting} style={{ ...css.btn.secondary, opacity: exporting ? 0.6 : 1 }}>
            {exporting ? 'Exporting...' : 'Export CSV (Applications)'}
          </button>
        </div>
      </div>

      {/* Delete */}
      <div style={{ ...css.card, borderLeft: `3px solid ${C.rust}` }}>
        <div style={{ ...css.sectionTitle, color: C.rust }}>Danger Zone</div>
        <p style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>Permanently delete your data. This action cannot be undone.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: C.rustLight, borderRadius: 6 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>Delete Profile</div>
              <div style={{ fontSize: 11, color: C.muted }}>Remove your skills, projects, and profile data</div>
            </div>
            <button onClick={() => deleteData('profile')} disabled={deleting === 'profile'}
              style={{ padding: '6px 14px', borderRadius: 5, fontSize: 12, fontWeight: 600, border: `1px solid ${C.rust}`, background: 'white', color: C.rust, cursor: 'pointer', opacity: deleting === 'profile' ? 0.5 : 1 }}>
              {deleting === 'profile' ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: C.rustLight, borderRadius: 6 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>Delete All Applications</div>
              <div style={{ fontSize: 11, color: C.muted }}>Remove all tracked applications and history</div>
            </div>
            <button onClick={() => deleteData('applications')} disabled={deleting === 'applications'}
              style={{ padding: '6px 14px', borderRadius: 5, fontSize: 12, fontWeight: 600, border: `1px solid ${C.rust}`, background: 'white', color: C.rust, cursor: 'pointer', opacity: deleting === 'applications' ? 0.5 : 1 }}>
              {deleting === 'applications' ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#FEE2E2', borderRadius: 6, border: `1px solid ${C.rust}` }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.rust }}>Delete Everything</div>
              <div style={{ fontSize: 11, color: C.muted }}>Permanently remove your profile, applications, and all data</div>
            </div>
            <button onClick={() => deleteData('account')} disabled={deleting === 'account'}
              style={{ padding: '6px 14px', borderRadius: 5, fontSize: 12, fontWeight: 700, border: `1px solid ${C.rust}`, background: C.rust, color: 'white', cursor: 'pointer', opacity: deleting === 'account' ? 0.5 : 1 }}>
              {deleting === 'account' ? 'Deleting...' : 'Delete Everything'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
