import { useState, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

const STORAGE_KEY = 'networking_contacts'

function getContacts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] }
  catch { return [] }
}

function saveContacts(contacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts))
}

export default function NetworkingTracker() {
  const [contacts, setContacts] = useState(getContacts)
  const [form, setForm] = useState({ name: '', company: '', role: '', linkedin: '', notes: '', lastContact: '' })
  const [suggestions, setSuggestions] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { saveContacts(contacts) }, [contacts])

  const addContact = (e) => {
    e.preventDefault()
    if (!form.name || !form.company) return
    setContacts([{ ...form, id: Date.now() }, ...contacts])
    setForm({ name: '', company: '', role: '', linkedin: '', notes: '', lastContact: '' })
  }

  const removeContact = (id) => {
    setContacts(contacts.filter(c => c.id !== id))
  }

  const getSuggestions = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/networking/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contacts: contacts.map(c => ({ name: c.name, company: c.company, role: c.role, lastContact: c.lastContact })) }),
      })
      setSuggestions(data)
    } catch (err) {
      setError(err.message || 'Failed to get suggestions')
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A' }}>Networking Tracker</h1>
          <p style={{ fontSize: 13, color: '#64748B' }}>Manage your professional connections</p>
        </div>
        <div style={{ ...css.card, textAlign: 'center', padding: '12px 16px' }}>
          <div style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: '#2563EB' }}>{contacts.length}</div>
          <div style={{ fontSize: 10, color: '#64748B' }}>Contacts</div>
        </div>
      </div>

      <div style={{ ...css.card, marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>Add New Contact</div>
        <form onSubmit={addContact}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name *" style={css.input} />
            <input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company *" style={css.input} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Role" style={css.input} />
            <input value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} placeholder="LinkedIn URL" style={css.input} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <input type="date" value={form.lastContact} onChange={e => setForm({ ...form, lastContact: e.target.value })} style={css.input} />
            <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notes" style={css.input} />
          </div>
          <button type="submit" disabled={!form.name || !form.company} className="btn-primary" style={{ width: '100%' }}>Add Contact</button>
        </form>
      </div>

      {contacts.length > 0 && (
        <div style={{ ...css.card, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Your Network ({contacts.length})</div>
            <button onClick={getSuggestions} disabled={loading} className="btn-ghost" style={{ fontSize: 11 }}>
              {loading ? 'Getting suggestions...' : '✨ AI Suggestions'}
            </button>
          </div>
          {contacts.map(c => (
            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{c.name}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{c.role ? `${c.role} at ` : ''}{c.company}</div>
                {c.notes && <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>{c.notes}</div>}
                {c.lastContact && <div style={{ fontSize: 10, color: '#94A3B8' }}>Last contact: {c.lastContact}</div>}
              </div>
              <button onClick={() => removeContact(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#DC2626', padding: '4px 8px' }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}

      {suggestions && (
        <>
          {suggestions.followUpSuggestions?.length > 0 && (
            <div style={{ ...css.card, marginBottom: 16, borderLeft: '3px solid #2563EB' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>📞 Follow-up Suggestions</div>
              {suggestions.followUpSuggestions.map((s, i) => (
                <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4, lineHeight: 1.5 }}>• {s}</div>
              ))}
            </div>
          )}

          {suggestions.contentIdeas?.length > 0 && (
            <div style={{ ...css.card, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>💡 Content Ideas to Share</div>
              {suggestions.contentIdeas.map((idea, i) => (
                <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4, lineHeight: 1.5 }}>→ {idea}</div>
              ))}
            </div>
          )}

          {suggestions.weeklyGoal && (
            <div style={{ ...css.card, background: '#EFF6FF', border: '1px solid #BFDBFE', textAlign: 'center' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 4 }}>🎯 Weekly Networking Goal</div>
              <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>{suggestions.weeklyGoal}</div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
