import { useState, useEffect, useRef } from 'react'

const SCAM_SIGNALS = {
  // Critical - instant high confidence
  'digital arrest': 85, 'digitally arrested': 85, 'cbi officer': 82, 'ed officer': 82,
  'narcotics': 78, 'money laundering': 80, 'aadhaar misuse': 78, 'drug parcel': 76,
  'customs seized': 76, 'interpol': 74, 'arrest warrant': 80,

  // High
  'otp share': 72, 'otp bhejein': 72, 'account band': 68, 'kyc update': 65,
  'guaranteed returns': 70, 'guaranteed profit': 70, '40% monthly': 72,
  'registration fee': 64, 'work from home': 55, 'verification deposit': 74,

  // Medium
  'call mat kaatna': 70, 'kisi ko mat batana': 75, 'family ko mat batao': 73,
  'surveillance': 65, 'case number': 58, 'fir registered': 62,
  'limited seats': 52, 'today only': 48, 'act within': 55,

  // Keywords
  'cbi': 45, 'ed ': 42, 'trai': 45, 'customs': 40, 'arrested': 50,
  'warrant': 55, 'froze': 58, 'blocked': 45, 'otp': 52, 'transfer': 38,
}

function scoreText(text) {
  if (!text || text.length < 10) return 0
  const lower = text.toLowerCase()
  let maxScore = 0
  let matchedSignals = []

  for (const [signal, score] of Object.entries(SCAM_SIGNALS)) {
    if (lower.includes(signal)) {
      if (score > maxScore) maxScore = score
      matchedSignals.push({ signal, score })
    }
  }

  // Boost for combinations
  if (matchedSignals.length >= 3) maxScore = Math.min(maxScore + 15, 99)
  if (matchedSignals.length >= 5) maxScore = Math.min(maxScore + 10, 99)

  // Decay for short text
  if (text.split(' ').length < 5) maxScore = Math.min(maxScore, 60)

  return { score: maxScore, signals: matchedSignals.slice(0, 3) }
}

export default function LiveScamMeter({ text }) {
  const [result, setResult] = useState({ score: 0, signals: [] })
  const [prevScore, setPrevScore] = useState(0)
  const debounceRef = useRef(null)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const r = scoreText(text)
      setPrevScore(result.score)
      setResult(typeof r === 'object' ? r : { score: 0, signals: [] })
    }, 300)
  }, [text])

  const { score, signals } = result

  if (!text || text.length < 8) return null

  const color = score >= 70 ? '#EF4444' : score >= 40 ? '#F59E0B' : '#22C55E'
  const label = score >= 70 ? '🔴 HIGH SCAM RISK' : score >= 40 ? '⚠ SUSPICIOUS' : '🟢 LOW RISK'
  const rising = score > prevScore

  return (
    <div style={{
      background: score >= 70 ? 'rgba(239,68,68,0.06)' : score >= 40 ? 'rgba(245,158,11,0.06)' : 'rgba(34,197,94,0.04)',
      border: `1px solid ${color}30`,
      borderRadius: 10, padding: '10px 14px',
      transition: 'all 0.4s ease',
      animation: rising && score >= 40 ? 'fadeIn 0.3s ease' : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: 0.5 }}>{label}</div>
        <div style={{ fontSize: 18, fontWeight: 900, color, fontVariantNumeric: 'tabular-nums' }}>{score}%</div>
      </div>

      {/* Bar */}
      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 99, height: 5, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{
          height: '100%', borderRadius: 99, background: color,
          width: `${score}%`, transition: 'width 0.5s ease',
        }} />
      </div>

      {/* Matched signals */}
      {signals.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {signals.map(s => (
            <span key={s.signal} style={{
              fontSize: 9, padding: '2px 7px', borderRadius: 99,
              background: `${color}15`, color, border: `1px solid ${color}30`,
              fontWeight: 700, textTransform: 'capitalize',
            }}>
              {s.signal}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
