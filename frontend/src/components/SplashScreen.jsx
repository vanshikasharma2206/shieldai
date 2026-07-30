import { useState, useEffect } from 'react'

const STATS = [
  { value: '1.14M', label: 'Cybercrime complaints in 2023', color: '#EF4444', delay: 400 },
  { value: '₹1,776Cr', label: 'Lost to digital arrest scams', color: '#F59E0B', delay: 900 },
  { value: '+60%', label: 'Year-on-year increase', color: '#EF4444', delay: 1400 },
  { value: '8 sec', label: 'ShieldAI response time', color: '#22C55E', delay: 1900 },
]

export default function SplashScreen({ onDone }) {
  const [visible, setVisible] = useState([])
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    // Show stats one by one
    STATS.forEach((_, i) => {
      setTimeout(() => setVisible(prev => [...prev, i]), STATS[i].delay)
    })

    // Start fade out
    setTimeout(() => setFadeOut(true), 3200)

    // Done
    setTimeout(() => onDone(), 3700)
  }, [])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#0A0F1E',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: fadeOut ? 0 : 1,
      transition: 'opacity 0.5s ease',
      pointerEvents: fadeOut ? 'none' : 'all',
    }}>
      {/* Logo */}
      <div style={{
        fontSize: 56, marginBottom: 12,
        animation: 'bounceIn 0.6s ease',
      }}>
        🛡️
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1, marginBottom: 4, animation: 'fadeIn 0.5s 0.2s both' }}>
        ShieldAI
      </div>
      <div style={{ fontSize: 14, color: '#3B82F6', fontWeight: 600, marginBottom: 40, animation: 'fadeIn 0.5s 0.3s both' }}>
        India's Real-Time Digital Fraud Defense
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 340 }}>
        {STATS.map((s, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? 'translateX(0)' : 'translateX(-20px)',
            transition: 'all 0.4s ease',
          }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color, minWidth: 90, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, color: '#9CA3AF' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Loading bar */}
      <div style={{ marginTop: 48, width: 200, height: 2, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%', background: '#3B82F6', borderRadius: 99,
          animation: 'loadBar 3s linear forwards',
        }} />
      </div>

      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes loadBar {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  )
}
