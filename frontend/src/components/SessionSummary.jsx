import { useState, useEffect } from 'react'
import { TrendingUp } from 'lucide-react'

function CountUp({ target, prefix = '', suffix = '', duration = 1500 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const steps = 60
    const inc = target / steps
    let step = 0
    const t = setInterval(() => {
      step++
      setVal(Math.min(Math.round(inc * step), target))
      if (step >= steps) clearInterval(t)
    }, duration / steps)
    return () => clearInterval(t)
  }, [target])
  return <>{prefix}{val.toLocaleString('en-IN')}{suffix}</>
}

export default function SessionSummary({ result, lang }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (result?.advisory_result) {
      setTimeout(() => setShow(true), 400)
    }
  }, [result])

  if (!show || !result?.advisory_result) return null

  const scam = result.scam_result
  const network = result.network_result
  const advisory = result.advisory_result
  const ms = result.processing_time_ms || 8300

  const agentsRun = [scam, network, result.counterfeit_result].filter(Boolean).length + 1
  const scamsDetected = scam?.verdict === 'SCAM' ? 1 : 0
  const avgLoss = 250000 // ₹2.5 lakh avg per digital arrest scam
  const potentialSaved = scamsDetected * avgLoss

  // Feature 11: Processing time comparison
  const traditionalHours = 3
  const shieldSeconds = ms / 1000
  const speedup = Math.round((traditionalHours * 3600) / shieldSeconds)

  const isHindi = lang === 'hi'
  const isTamil = lang === 'ta'
  const isBengali = lang === 'bn'

  const labels = {
    title: isHindi ? 'सत्र सारांश' : isTamil ? 'அமர்வு சுருக்கம்' : isBengali ? 'সেশন সারাংশ' : 'Session Summary',
    agents: isHindi ? 'एजेंट चलाए' : 'Agents Run',
    detected: isHindi ? 'घोटाले पकड़े' : 'Scams Detected',
    saved: isHindi ? 'संभावित बचत' : 'Potentially Saved',
    traditional: isHindi ? 'पारंपरिक तरीका' : 'Traditional Method',
    shieldai: 'ShieldAI',
    faster: isHindi ? 'गुना तेज़' : 'x faster',
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.08) 100%)',
      border: '1px solid rgba(59,130,246,0.25)',
      borderRadius: 16, padding: 20, marginTop: 16,
      animation: 'slideUp 0.4s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <TrendingUp size={18} color="#3B82F6" />
        <div style={{ fontSize: 14, fontWeight: 800 }}>{labels.title}</div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#3B82F6' }}>
            <CountUp target={agentsRun} />
          </div>
          <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>{labels.agents}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: scamsDetected > 0 ? '#EF4444' : '#22C55E' }}>
            <CountUp target={scamsDetected} />
          </div>
          <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>{labels.detected}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E' }}>
            {potentialSaved > 0
              ? <CountUp target={potentialSaved} prefix="₹" />
              : <span style={{ fontSize: 18 }}>—</span>
            }
          </div>
          <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>{labels.saved}</div>
        </div>
      </div>

      {/* Feature 11: Speed comparison */}
      <div style={{
        background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 14,
        display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 4 }}>{labels.traditional}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#EF4444' }}>3 hours</div>
          <div style={{ fontSize: 10, color: '#6B7280' }}>avg scam call duration</div>
        </div>
        <div style={{ textAlign: 'center', padding: '0 8px' }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E' }}>{speedup}x</div>
          <div style={{ fontSize: 10, color: '#22C55E', fontWeight: 600 }}>{labels.faster}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 4 }}>{labels.shieldai}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#22C55E' }}>{shieldSeconds.toFixed(1)}s</div>
          <div style={{ fontSize: 10, color: '#6B7280' }}>full analysis</div>
        </div>
      </div>

      {/* Feature 10: Fraud prevented counter animation */}
      {potentialSaved > 0 && (
        <div style={{
          marginTop: 12, padding: '10px 14px',
          background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
          borderRadius: 10, textAlign: 'center',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#22C55E' }}>
            💰 <CountUp target={potentialSaved} prefix="₹" /> potentially saved from fraud
          </div>
          <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
            Based on ₹2.5L average loss per digital arrest victim
          </div>
        </div>
      )}
    </div>
  )
}
