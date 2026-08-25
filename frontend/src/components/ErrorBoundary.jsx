import { Component } from 'react'
import { C, font } from '../lib/theme'

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ maxWidth: 500, margin: '60px auto', textAlign: 'center', padding: '48px 24px', background: 'white', border: `1px solid ${C.border}`, borderRadius: 8, borderLeft: `3px solid ${C.rust}` }}>
          <div style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.rust, marginBottom: 6 }}>Something went wrong</div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>An unexpected error occurred on this page.</div>
          <button onClick={() => { this.setState({ error: null }); window.location.href = '/' }} style={{ background: C.teal, color: 'white', padding: '10px 20px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Go to Dashboard</button>
        </div>
      )
    }
    return this.props.children
  }
}
