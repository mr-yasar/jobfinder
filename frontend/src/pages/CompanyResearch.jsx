import { useState, useEffect, useRef, useCallback } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'

export default function CompanyResearch() {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [research, setResearch] = useState(null)
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searchingSuggestions, setSearchingSuggestions] = useState(false)
  const [error, setError] = useState('')
  const wrapperRef = useRef(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchSuggestions = useCallback((query) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (query.length < 2) { setSuggestions([]); setShowSuggestions(false); return }
    setSearchingSuggestions(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await apiFetch(`/api/company/search?q=${encodeURIComponent(query)}`)
        setSuggestions(Array.isArray(data) ? data : [])
        setShowSuggestions(true)
      } catch { setSuggestions([]) }
      setSearchingSuggestions(false)
    }, 300)
  }, [])

  const handleCompanyChange = (val) => {
    setCompany(val)
    fetchSuggestions(val)
  }

  const selectSuggestion = (name) => {
    setCompany(name)
    setShowSuggestions(false)
    setSuggestions([])
  }

  const doResearch = async () => {
    if (!company.trim()) return
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/company/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: company.trim(), role }),
      })
      if (!data || Object.keys(data).length === 0) {
        setError('No research data found. Please try a different company name.')
      } else {
        setResearch(data)
      }
    } catch (err) {
      setError(err.message || 'Failed to research company. Please try again.')
    }
    setLoading(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { setShowSuggestions(false); doResearch() }
  }

  if (!research) {
    return (
      <div style={{ maxWidth: 550, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={css.pageHeader}>
          <h1 style={css.pageTitle}>Company Intel</h1>
          <p style={css.pageSubtitle}>Get AI-powered insights on any company before applying</p>
        </div>
        <div style={css.card}>
          <div style={{ marginBottom: 14 }} ref={wrapperRef}>
            <label style={css.formLabel}>Company Name</label>
            <div style={{ position: 'relative' }}>
              <input
                value={company}
                onChange={e => handleCompanyChange(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                placeholder="Type at least 2 characters..."
                style={css.input}
              />
              {searchingSuggestions && (
                <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#94A3B8' }}>Searching...</div>
              )}
              {showSuggestions && suggestions.length > 0 && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 50, maxHeight: 240, overflowY: 'auto', marginTop: 4 }}>
                  {suggestions.map((s, i) => (
                    <div
                      key={i}
                      onClick={() => selectSuggestion(s.name)}
                      style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: i < suggestions.length - 1 ? '1px solid #F1F5F9' : 'none', transition: 'background 150ms' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>{s.industry} {s.hq ? `· ${s.hq}` : ''}</div>
                    </div>
                  ))}
                </div>
              )}
              {showSuggestions && suggestions.length === 0 && !searchingSuggestions && company.length >= 2 && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 50, padding: 14, textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>No companies found — press Enter to search anyway</div>
                </div>
              )}
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={css.formLabel}>Target Role (optional)</label>
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer" style={css.input} onKeyDown={e => e.key === 'Enter' && doResearch()} />
          </div>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>
          )}
          <button onClick={doResearch} disabled={loading || !company.trim()} className="btn-primary" style={{ width: '100%' }}>
            {loading ? 'Researching...' : 'Research Company'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ ...css.flexRow(10), marginBottom: 4 }}>
          <h1 style={css.pageTitle}>{company}</h1>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 4, background: '#EFF6FF', color: '#2563EB' }}>Researched</span>
        </div>
        <p style={css.pageSubtitle}>AI-generated company profile {role ? `for ${role}` : ''}</p>
      </div>

      {research.overview && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Overview</div>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>{research.overview}</p>
        </div>
      )}

      {(research.culture?.pros || research.culture_pros) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out', marginBottom: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 8 }}>Culture Pros</div>
            {(research.culture?.pros || research.culture_pros || []).map((item, i) => (
              <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {item}</div>
            ))}
          </div>
          {(research.culture?.cons || research.culture_cons) && (
            <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out', marginBottom: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>Culture Cons</div>
              {(research.culture?.cons || research.culture_cons || []).map((item, i) => (
                <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {item}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {research.salary && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Salary Range</div>
          <div style={{ fontFamily: font.mono, fontSize: 14, fontWeight: 600, color: '#059669' }}>{research.salary.range || research.salary}</div>
        </div>
      )}

      {(research.techStack || research.tech_stack) && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Tech Stack</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(research.techStack || research.tech_stack || []).map((t, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 4, background: '#EFF6FF', color: '#2563EB' }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {research.growthOpportunities && research.growthOpportunities.length > 0 && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Growth Opportunities</div>
          {research.growthOpportunities.map((item, i) => (
            <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {item}</div>
          ))}
        </div>
      )}

      {(research.interviewProcess || research.interview_process) && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Interview Process</div>
          {typeof (research.interviewProcess || research.interview_process) === 'object' && (research.interviewProcess || research.interview_process).steps ? (
            (research.interviewProcess || research.interview_process).steps.map((step, i) => (
              <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>{i + 1}. {step}</div>
            ))
          ) : (
            <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6 }}>{research.interviewProcess || research.interview_process}</p>
          )}
        </div>
      )}

      {research.redFlags && research.redFlags.length > 0 && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626', marginBottom: 8 }}>Red Flags</div>
          {research.redFlags.map((flag, i) => (
            <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {flag}</div>
          ))}
        </div>
      )}

      {research.bestFor && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Best For</div>
          <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6 }}>{research.bestFor}</p>
        </div>
      )}

      {(research.applyTips || research.apply_tips) && (
        <div style={{ ...css.cardSection, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>Application Tips</div>
          {(research.applyTips || research.apply_tips) && typeof (research.applyTips || research.apply_tips) === 'string' ? (
            <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6 }}>{research.applyTips || research.apply_tips}</p>
          ) : (
            (research.applyTips || research.apply_tips || []).map((tip, i) => (
              <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>• {tip}</div>
            ))
          )}
        </div>
      )}

      <button onClick={() => { setResearch(null); setCompany(''); setRole(''); setError('') }} className="btn-ghost" style={{ width: '100%' }}>
        Research Another Company
      </button>
    </div>
  )
}
