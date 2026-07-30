import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ShieldAI Error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '60vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: 40, textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🛡️</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>ShieldAI is recovering...</div>
          <div style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 24, maxWidth: 400, lineHeight: 1.6 }}>
            A component encountered an error. The system is running in resilient mode.
            Core analysis features remain available.
          </div>
          <div style={{
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
            borderRadius: 10, padding: '10px 16px', fontSize: 12, color: '#F59E0B', marginBottom: 20,
          }}>
            ⚠ If backend is offline, set <code style={{ background: 'rgba(255,255,255,0.1)', padding: '1px 6px', borderRadius: 4 }}>DEMO_MODE=true</code> in backend/.env
          </div>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload() }}
            style={{
              background: '#1D4ED8', color: 'white', border: 'none',
              padding: '10px 24px', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            🔄 Reload ShieldAI
          </button>
          {this.state.error && (
            <div style={{ marginTop: 16, fontSize: 10, color: '#4B5563', fontFamily: 'monospace', maxWidth: 500 }}>
              {this.state.error.toString()}
            </div>
          )}
        </div>
      )
    }
    return this.props.children
  }
}
