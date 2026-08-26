import { useState, useCallback, createContext, useContext, useEffect } from 'react'
import { C } from '../lib/theme'

const ToastContext = createContext({ addToast: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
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
          {toasts.map(toast => {
            const colors = {
              success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', text: '#059669', icon: '✓' },
              error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', text: '#DC2626', icon: '✕' },
              info: { bg: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.3)', text: '#0284C7', icon: 'ℹ' },
            }
            const c = colors[toast.type] || colors.success
            return (
              <div key={toast.id}
                onClick={() => removeToast(toast.id)}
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
                  cursor: 'pointer',
                  background: c.bg,
                  border: `1px solid ${c.border}`,
                  color: c.text,
                }}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', background: c.text + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                  {c.icon}
                </span>
                {toast.message}
              </div>
            )
          })}
        </div>
      )}
    </ToastContext.Provider>
  )
}
