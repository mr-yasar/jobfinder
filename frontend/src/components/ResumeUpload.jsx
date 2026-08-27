import { useState, useRef } from 'react'
import { apiFetchRaw } from '../lib/api'

export default function ResumeUpload({ onParsed, onFallback }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleUpload = async () => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('File is too large. Please upload a PDF or DOCX under 5 MB.')
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    setUploading(true); setError('')
    const fd = new FormData(); fd.append('resume', file)
    try {
      const res = await apiFetchRaw('/api/resume/parse', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) { setError(data.error); if (data.fallback) onFallback(); return }
      onParsed(data.profile)
    } catch (e) { setError('Connection failed') } finally { setUploading(false) }
  }

  return (
    <div>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#1B1F23', marginBottom: 8 }}>Upload Resume</div>
      <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 16 }}>PDF or DOCX, max 5MB</p>

      <div onClick={() => inputRef.current?.click()} style={{
        border: '2px dashed #D1D5DB', borderRadius: 8, padding: '40px', textAlign: 'center', cursor: 'pointer',
        background: file ? '#F3F4F6' : 'white', transition: 'border-color 0.15s',
      }}>
        <input ref={inputRef} type="file" accept=".pdf,.docx,.doc" onChange={e => { setFile(e.target.files[0]); setError('') }} style={{ display: 'none' }} />
        {file ? (
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1B1F23' }}>{file.name}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 28, marginBottom: 8 }}>↑</div>
            <div style={{ fontSize: 13, color: '#6B7280' }}>Click to select a file</div>
          </div>
        )}
      </div>

      {error && <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B04632', padding: 10, borderRadius: 6, fontSize: 13, marginTop: 12 }}>{error}</div>}

      <button onClick={handleUpload} disabled={!file || uploading} className="btn-primary" style={{ width: '100%', marginTop: 16 }}>
        {uploading ? 'Parsing...' : 'Parse resume'}
      </button>
    </div>
  )
}
