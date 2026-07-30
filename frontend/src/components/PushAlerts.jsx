import { useEffect, useState } from 'react'
import { Bell, BellOff, X } from 'lucide-react'

const MOCK_ALERTS = [
  { id: 1, city: 'Delhi NCR', count: 3, type: 'Digital Arrest', delay: 3000 },
  { id: 2, city: 'Mumbai', count: 2, type: 'KYC Fraud', delay: 18000 },
  { id: 3, city: 'Bengaluru', count: 1, type: 'Investment Scam', delay: 34000 },
  { id: 4, city: 'Hyderabad', count: 4, type: 'Digital Arrest', delay: 52000 },
  { id: 5, city: 'Kolkata', count: 2, type: 'Job Scam', delay: 71000 },
]

export default function PushAlerts({ lang }) {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  )
  const [toasts, setToasts] = useState([])
  const [enabled, setEnabled] = useState(false)
  const [alertCount, setAlertCount] = useState(0)

  const requestPermission = async () => {
    if (typeof Notification === 'undefined') return
    const p = await Notification.requestPermission()
    setPermission(p)
    if (p === 'granted') {
      setEnabled(true)
      showToast({ city: 'Your area', count: 1, type: 'Digital Arrest' })
    }
  }

  const showToast = (alert) => {
    const toast = { ...alert, toastId: Date.now() }
    setToasts(prev => [...prev.slice(-2), toast])
    setAlertCount(prev => prev + 1)

    // Browser notification
    if (permission === 'granted') {
      try {
        new Notification('ShieldAI Alert 🛡️', {
          body: `${alert.count} ${alert.type} scam${alert.count > 1 ? 's' : ''} reported in ${alert.city} in the last hour`,
          icon: '/shield.svg',
          badge: '/shield.svg',
          tag: `shieldai-${Date.now()}`,
        })
      } catch (e) {}
    }

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.toastId !== toast.toastId))
    }, 6000)
  }

  // Schedule mock alerts
  useEffect(() => {
    if (!enabled) return
    const timers = MOCK_ALERTS.map(a =>
      setTimeout(() => showToast(a), a.delay)
    )
    return () => timers.forEach(clearTimeout)
  }, [enabled])

  const dismiss = (id) => setToasts(prev => prev.filter(t => t.toastId !== id))

  return (
    <>
      {/* Alert toggle button — shows in header area */}
      <div style={{
        position: 'fixed', bottom: 80, right: 20,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10,
        zIndex: 200,
      }}>
        {/* Toast notifications */}
        {toasts.map(toast => (
          <div key={toast.toastId} style={{
            background: '#1a2235',
            border: '1px solid rgba(239,68,68,0.4)',
            borderLeft: '4px solid #EF4444',
            borderRadius: 12, padding: '12px 14px',
            maxWidth: 300, width: 300,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            animation: 'slideUp 0.3s ease',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1s infinite' }} />
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#EF4444', textTransform: 'uppercase', letterSpacing: 1 }}>
                    ShieldAI Alert
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#F9FAFB', lineHeight: 1.4 }}>
                  {toast.count} {toast.type} scam{toast.count > 1 ? 's' : ''} reported in {toast.city}
                </div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>
                  in the last hour · Call 1930 if targeted
                </div>
              </div>
              <button onClick={() => dismiss(toast.toastId)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#6B7280', flexShrink: 0 }}>
                <X size={14} />
              </button>
            </div>
          </div>
        ))}

        {/* Toggle button */}
        <button
          onClick={enabled ? () => setEnabled(false) : requestPermission}
          style={{
            width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: enabled ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)',
            border: `1px solid ${enabled ? 'rgba(239,68,68,0.4)' : 'rgba(59,130,246,0.3)'}`,
            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
            transition: 'all 0.2s',
            position: 'relative',
          }}
          title={enabled ? 'Disable fraud alerts' : 'Enable geofenced fraud alerts'}
        >
          {enabled ? <Bell size={20} color="#EF4444" /> : <BellOff size={20} color="#3B82F6" />}
          {alertCount > 0 && (
            <div style={{
              position: 'absolute', top: -4, right: -4,
              width: 18, height: 18, borderRadius: '50%',
              background: '#EF4444', color: 'white',
              fontSize: 10, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {alertCount > 9 ? '9+' : alertCount}
            </div>
          )}
        </button>
      </div>
    </>
  )
}
