import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

const STAGES = [
  { key: 'saved', label: 'Saved', color: '#64748B', icon: '📌' },
  { key: 'applied', label: 'Applied', color: '#2563EB', icon: '📤' },
  { key: 'interview', label: 'Interview', color: '#D97706', icon: '🎤' },
  { key: 'offer', label: 'Offer', color: '#059669', icon: '🎉' },
  { key: 'rejected', label: 'Rejected', color: '#DC2626', icon: '❌' },
]

export default function KanbanTracker() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [draggedApp, setDraggedApp] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { loadApps() }, [])

  const loadApps = async () => {
    try {
      const data = await apiFetch('/api/applications')
      setApps(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Failed to load applications')
    }
    setLoading(false)
  }

  const moveApp = async (appId, newStatus) => {
    setApps(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a))
    try {
      await apiFetch(`/api/applications/${appId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
    } catch (err) {
      console.error('Move app error:', err)
    }
  }

  const handleDragStart = (e, app) => {
    setDraggedApp(app)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }

  const handleDrop = (e, stageKey) => {
    e.preventDefault()
    if (draggedApp && draggedApp.status !== stageKey) {
      moveApp(draggedApp.id, stageKey)
    }
    setDraggedApp(null)
  }

  const deleteApp = async (appId) => {
    setApps(prev => prev.filter(a => a.id !== appId))
    try {
      await apiFetch(`/api/applications/${appId}`, { method: 'DELETE' })
    } catch (err) {
      console.error('Delete app error:', err)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading tracker...</div>

  if (error) return <div style={{ padding: 40, textAlign: 'center', color: '#DC2626' }}>{error}</div>

  return (
    <div style={{ animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Job Tracker</h1>
        <p style={{ fontSize: 13, color: '#64748B' }}>{apps.length} applications · Drag cards between columns</p>
      </div>
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
        {STAGES.map(stage => {
          const stageApps = apps.filter(a => a.status === stage.key)
          return (
            <div key={stage.key}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.key)}
              style={{ minWidth: 220, flex: '0 0 220px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', padding: 0 }}>
              <div style={{ padding: '12px 14px', borderBottom: `2px solid ${stage.color}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{stage.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>{stage.label}</span>
                </div>
                <span style={{ fontSize: 11, fontFamily: font.mono, fontWeight: 600, color: '#64748B', background: 'white', padding: '2px 8px', borderRadius: 10 }}>{stageApps.length}</span>
              </div>
              <div style={{ padding: 8, minHeight: 200 }}>
                {stageApps.map(app => (
                  <div key={app.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app)}
                    style={{ padding: '10px 12px', background: 'white', borderRadius: 8, border: '1px solid #E2E8F0', marginBottom: 6, cursor: 'grab', transition: 'box-shadow 150ms', boxShadow: draggedApp?.id === app.id ? '0 4px 12px rgba(0,0,0,0.1)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = draggedApp?.id === app.id ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 3 }}>{app.job_title || 'Untitled'}</div>
                    <div style={{ fontSize: 11, color: '#64748B', marginBottom: 4 }}>{app.company || 'Unknown'}</div>
                    {app.salary_min > 0 && <div style={{ fontSize: 10, fontFamily: font.mono, color: '#059669' }}>₹{app.salary_min}-{app.salary_max} LPA</div>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <span style={{ fontSize: 9, color: '#94A3B8' }}>{app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Not applied'}</span>
                      <button onClick={() => deleteApp(app.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: '#DC2626', padding: 2 }}>✕</button>
                    </div>
                  </div>
                ))}
                {stageApps.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px 8px', color: '#94A3B8', fontSize: 11 }}>Drop jobs here</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
