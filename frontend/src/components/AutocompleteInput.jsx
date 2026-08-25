import { useState, useRef, useEffect } from 'react'
import { C, font } from '../lib/theme'

export default function AutocompleteInput({ value, onChange, onSelect, suggestions = [], placeholder, style, icon }) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [filtered, setFiltered] = useState([])
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const q = (value || '').toLowerCase().trim()
    if (!q) { setFiltered([]); return }
    const matches = suggestions.filter(s => s.toLowerCase().includes(q) && s.toLowerCase() !== q).slice(0, 8)
    setFiltered(matches)
    setHighlight(-1)
  }, [value, suggestions])

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleKeyDown = (e) => {
    if (!open || filtered.length === 0) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(h => Math.min(h + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(h => Math.max(h - 1, 0)) }
    else if (e.key === 'Enter' && highlight >= 0) { e.preventDefault(); selectItem(filtered[highlight]) }
    else if (e.key === 'Escape') { setOpen(false); setHighlight(-1) }
  }

  const selectItem = (item) => {
    onChange(item)
    if (onSelect) onSelect(item)
    setOpen(false)
    setHighlight(-1)
    inputRef.current?.focus()
  }

  return (
    <div ref={ref} style={{ position: 'relative', ...style }}>
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.subtle, pointerEvents: 'none', fontSize: 14 }}>{icon}</span>}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => { onChange(e.target.value); setOpen(true) }}
          onFocus={() => { if (filtered.length > 0) setOpen(true) }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            width: '100%', padding: icon ? '10px 14px 10px 36px' : '10px 14px',
            border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 13,
            color: C.ink, outline: 'none', background: 'white',
            transition: 'border-color 0.15s, box-shadow 0.15s',
          }}
          autoComplete="off"
        />
      </div>
      {open && filtered.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
          background: 'white', border: `1px solid ${C.border}`, borderRadius: 6,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', maxHeight: 240, overflow: 'auto', zIndex: 50,
        }}>
          {filtered.map((item, i) => (
            <div
              key={item}
              onClick={() => selectItem(item)}
              onMouseEnter={() => setHighlight(i)}
              style={{
                padding: '8px 14px', fontSize: 13, cursor: 'pointer',
                background: i === highlight ? C.tealLight : 'transparent',
                color: i === highlight ? C.teal : C.ink,
                borderBottom: i < filtered.length - 1 ? `1px solid ${C.borderLight}` : 'none',
                transition: 'background 0.08s',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {icon && <span style={{ fontSize: 12, color: C.subtle, width: 16, textAlign: 'center' }}>{icon}</span>}
              <HighlightMatch text={item} query={value} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function HighlightMatch({ text, query }) {
  if (!query) return <span>{text}</span>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <span>{text}</span>
  return (
    <span>
      {text.substring(0, idx)}
      <span style={{ fontWeight: 700, color: C.teal }}>{text.substring(idx, idx + query.length)}</span>
      {text.substring(idx + query.length)}
    </span>
  )
}
