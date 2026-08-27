import { useState, useCallback, createContext, useContext, useEffect } from 'react'

const ToastContext = createContext({ addToast: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

function ToastItem({ toast, removeToast }) {
  const [width, setWidth] = useState(100)

  useEffect(() => {
    const duration = 3000
    const intervalTime = 30
    const step = (100 / duration) * intervalTime

    const interval = setInterval(() => {
      setWidth(prev => {
        if (prev <= step) {
          clearInterval(interval)
          removeToast(toast.id)
          return 0
        }
        return prev - step
      })
    }, intervalTime)

    return () => clearInterval(interval)
  }, [toast.id, removeToast])

  const colors = {
    success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', text: '#059669', icon: '✓' },
    error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', text: '#DC2626', icon: '✕' },
    info: { bg: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.3)', text: '#0284C7', icon: 'ℹ' },
    warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', text: '#D97706', icon: '⚠' },
    ai: { bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.3)', text: '#7C3AED', icon: '✨' },
  }
  const c = colors[toast.type] || colors.success

  return (
    <div
      style={{
        pointerEvents: 'auto',
        padding: '12px 20px',
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        animation: 'slideInRight 300ms ease-out',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        minWidth: 280,
        position: 'relative',
        overflow: 'hidden',
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
      }}>
      <span style={{ width: 20, height: 20, borderRadius: '50%', background: c.text + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
        {c.icon}
      </span>
      <span style={{ flex: 1, paddingRight: 10 }}>{toast.message}</span>
      <button
        onClick={() => removeToast(toast.id)}
        style={{
          background: 'none',
          border: 'none',
          color: c.text,
          opacity: 0.6,
          cursor: 'pointer',
          fontSize: 16,
          padding: '2px 4px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = 1}
        onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
      >
        ×
      </button>
      <div
        className="toast-progress"
        style={{
          width: `${width}%`,
          background: c.text,
          transition: 'width 30ms linear'
        }}
      />
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {toasts.length > 0 && (
        <div style={{
          position: 'fixed', bottom: 20, right: 20, zIndex: 9999,
          display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none',
        }}>
          {toasts.map(toast => (
            <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  )
}

