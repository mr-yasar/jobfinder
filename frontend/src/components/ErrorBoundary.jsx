import { Component } from 'react'
import { C, font } from '../lib/theme'

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null, errorInfo: null } }
  
  static getDerivedStateFromError(error) { return { error } }
  
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
    this.setState({ errorInfo })
  }
  
  render() {
    if (this.state.error) {
      return (
        <div style={{ maxWidth: 500, margin: '40px auto', textAlign: 'center', padding: '48px 24px', background: 'white', border: `1px solid ${C.border}`, borderRadius: 12, borderLeft: `3px solid ${C.rust}` }}>
          <div style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.rust, marginBottom: 6 }}>Something went wrong</div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>An unexpected error occurred on this page.</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button onClick={() => this.setState({ error: null, errorInfo: null })} style={{ background: C.teal, color: 'white', padding: '10px 20px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Try Again</button>
            <button onClick={() => { this.setState({ error: null }); window.location.href = '/' }} style={{ background: 'transparent', color: C.muted, padding: '10px 20px', borderRadius: 6, border: `1px solid ${C.border}`, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Go to Dashboard</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
