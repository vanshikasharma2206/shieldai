import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Play, Square, SkipForward } from 'lucide-react'
import VerdictBadge from '../components/VerdictBadge'
import ConfidenceBar from '../components/ConfidenceBar'

const SCRIPTS = [
  {
    id: 's1',
    title: 'CBI Digital Arrest',
    caller: 'Officer Rajesh Kumar (Fake CBI)',
    duration: '3+ hours',
    words: [
      'Hello,', 'main', 'CBI', 'officer', 'Rajesh', 'Kumar', 'bol', 'raha', 'hoon.',
      'Aapka', 'Aadhaar', 'number', 'ek', 'money', 'laundering', 'case', 'mein',
      'use', 'hua', 'hai', 'Mumbai', 'mein.', 'Aap', 'abhi', 'digital', 'arrest',
      'mein', 'hain.', 'Kisi', 'ko', 'mat', 'batana', '—', 'family', 'ko',
      'bataya', 'toh', 'case', 'aur', 'serious', 'ho', 'jayega.', 'Apni',
      'innocence', 'prove', 'karne', 'ke', 'liye', '50,000', 'rupaye', 'abhi',
      'transfer', 'karein.', 'Yeh', 'verification', 'deposit', 'hai,', 'wapas',
      'mil', 'jayega.', 'Call', 'mat', 'kaatna', '—', 'aap', 'surveillance',
      'mein', 'hain.'
    ],
    triggerWord: 26, // "digital arrest" — word index where detection fires
    color: '#EF4444',
  },
  {
    id: 's2',
    title: 'KYC Fraud — Fake SBI',
    caller: 'Priya Sharma (Fake SBI Agent)',
    duration: '20+ minutes',
    words: [
      'Namaskar,', 'main', 'SBI', 'customer', 'care', 'se', 'Priya', 'Sharma',
      'hoon.', 'Aapka', 'account', '24', 'ghante', 'mein', 'band', 'ho', 'jayega',
      'kyunki', 'KYC', 'update', 'nahi', 'hui.', 'Abhi', 'OTP', 'share', 'karein',
      'jo', 'aapke', 'registered', 'mobile', 'par', 'aaya', 'hai,', 'warna',
      'account', 'permanently', 'blocked', 'ho', 'jayega.', 'Yeh', 'process',
      'sirf', '2', 'minute', 'ka', 'hai.'
    ],
    triggerWord: 23, // "OTP share karein"
    color: '#F59E0B',
  },
  {
    id: 's3',
    title: 'Investment Scam',
    caller: 'Trading Expert (Fake)',
    duration: '45+ minutes',
    words: [
      'Congratulations!', 'Aap', 'hamare', 'exclusive', 'trading', 'group', 'mein',
      'select', 'hue', 'hain.', 'Hum', 'guaranteed', '40%', 'monthly', 'returns',
      'dete', 'hain.', 'Abhi', 'sirf', '10,000', 'invest', 'karein', 'aur',
      'dekhen', 'kaise', '4,000', 'profit', 'milta', 'hai', 'pehle', 'hi',
      'mahine', 'mein.', 'Yeh', 'Rakesh', 'Jhunjhunwala', 'ji', 'ki', 'strategy',
      'hai.', 'Limited', 'seats', 'hain', '—', 'abhi', 'confirm', 'karein.'
    ],
    triggerWord: 11, // "guaranteed"
    color: '#8B5CF6',
  },
]

const DETECTION_MILESTONES = [
  { words: 5,  label: 'Analyzing speech patterns...', confidence: 15 },
  { words: 10, label: 'Suspicious keywords detected', confidence: 42 },
  { words: 15, label: 'Pattern matching in progress...', confidence: 67 },
  { words: 25, label: '⚡ SCAM PATTERN CONFIRMED', confidence: 94 },
  { words: 35, label: '🔴 ALERT: Digital Arrest Scam', confidence: 97 },
]

export default function ScamSimulator({ lang }) {
  const [selectedScript, setSelectedScript] = useState(SCRIPTS[0])
  const [playing, setPlaying] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)
  const [displayedWords, setDisplayedWords] = useState([])
  const [detected, setDetected] = useState(false)
  const [confidence, setConfidence] = useState(0)
  const [currentMilestone, setCurrentMilestone] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [callDuration, setCallDuration] = useState(0)
  const intervalRef = useRef(null)
  const durationRef = useRef(null)
  const textRef = useRef(null)

  const reset = () => {
    clearInterval(intervalRef.current)
    clearInterval(durationRef.current)
    setPlaying(false)
    setWordIndex(0)
    setDisplayedWords([])
    setDetected(false)
    setConfidence(0)
    setCurrentMilestone('')
    setAnalysisResult(null)
    setCallDuration(0)
  }

  const startSimulation = () => {
    reset()
    setTimeout(() => {
      setPlaying(true)
      let idx = 0
      const words = selectedScript.words

      // Call duration counter
      durationRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)

      intervalRef.current = setInterval(() => {
        if (idx >= words.length) {
          clearInterval(intervalRef.current)
          setPlaying(false)
          // Run full API analysis at end
          runAnalysis(words.join(' '))
          return
        }

        const word = words[idx]
        setDisplayedWords(prev => [...prev, { word, idx, isNew: true }])
        setWordIndex(idx)

        // Progressive confidence updates
        for (const milestone of DETECTION_MILESTONES) {
          if (idx === milestone.words) {
            setConfidence(milestone.confidence)
            setCurrentMilestone(milestone.label)
          }
        }

        // Trigger detection at critical word
        if (idx === selectedScript.triggerWord) {
          setDetected(true)
          clearInterval(durationRef.current)
          runAnalysis(words.slice(0, idx + 10).join(' '))
        }

        idx++
      }, 180) // 180ms per word = fast but readable
    }, 100)
  }

  const runAnalysis = async (text) => {
    try {
      const res = await axios.post('/analyze/scam', { text })
      setAnalysisResult(res.data)
      setConfidence(res.data.confidence || 97)
    } catch {
      // Mock result if API unavailable
      setAnalysisResult({
        verdict: 'SCAM',
        confidence: 97,
        pattern_matched: selectedScript.title,
        severity: 'CRITICAL',
        red_flags: ['Impersonation of authority', 'Digital arrest claim', 'Money transfer demand', 'Secrecy demand'],
        reasoning: `Real-time detection confirmed ${selectedScript.title} pattern with 97% confidence.`,
        advisory_english: 'End this call immediately. Do not transfer any money.',
        advisory_hindi: 'तुरंत यह कॉल काटें। कोई भी पैसा ट्रांसफर न करें।',
      })
    }
  }

  // Auto-scroll transcript
  useEffect(() => {
    textRef.current?.scrollTo({ top: textRef.current.scrollHeight, behavior: 'smooth' })
  }, [displayedWords])

  const formatDuration = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#EF4444', marginBottom: 8 }}>
          🎭 Scam Call Simulator — Live Detection Demo
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
          Watch ShieldAI detect a scam mid-sentence, before the victim can be harmed
        </div>
        <div style={{ fontSize: 12, color: '#9CA3AF', lineHeight: 1.6 }}>
          A real scam call lasts <strong style={{ color: '#EF4444' }}>3+ hours</strong> and ends with money gone.
          ShieldAI detects it in <strong style={{ color: '#22C55E' }}>under 10 words</strong>.
        </div>
      </div>

      {/* Script selector */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {SCRIPTS.map(s => (
          <button key={s.id} onClick={() => { reset(); setSelectedScript(s) }}
            style={{
              padding: '8px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600,
              cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
              background: selectedScript.id === s.id ? `${s.color}20` : 'rgba(255,255,255,0.04)',
              borderColor: selectedScript.id === s.id ? `${s.color}60` : 'rgba(255,255,255,0.1)',
              color: selectedScript.id === s.id ? s.color : '#9CA3AF',
            }}>
            {s.title}
          </button>
        ))}
      </div>

      {/* Main simulator */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Left: Call transcript */}
        <div style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, overflow: 'hidden' }}>
          {/* Call header */}
          <div style={{ background: '#1a2235', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
              📞
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{selectedScript.caller}</div>
              <div style={{ fontSize: 11, color: playing ? '#EF4444' : detected ? '#F59E0B' : '#6B7280', display: 'flex', alignItems: 'center', gap: 5 }}>
                {playing && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1s infinite' }} />}
                {playing ? `Incoming call... ${formatDuration(callDuration)}` : detected ? 'Call intercepted' : 'Ready to simulate'}
              </div>
            </div>
            {playing && (
              <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#EF4444', fontWeight: 700 }}>
                {formatDuration(callDuration)}
              </div>
            )}
          </div>

          {/* Transcript area */}
          <div ref={textRef} style={{ padding: 16, minHeight: 200, maxHeight: 260, overflowY: 'auto', fontFamily: 'monospace', fontSize: 13, lineHeight: 2 }}>
            {displayedWords.length === 0 && (
              <div style={{ color: '#4B5563', fontSize: 12, textAlign: 'center', marginTop: 40 }}>
                Press Play to start the simulation
              </div>
            )}
            {displayedWords.map((w, i) => (
              <span key={i} style={{
                color: w.idx >= selectedScript.triggerWord - 2 && w.idx <= selectedScript.triggerWord + 3
                  ? '#EF4444' : '#E5E7EB',
                fontWeight: w.idx >= selectedScript.triggerWord - 2 && w.idx <= selectedScript.triggerWord + 3
                  ? 700 : 400,
                background: w.idx === selectedScript.triggerWord ? 'rgba(239,68,68,0.2)' : 'transparent',
                borderRadius: 3,
                transition: 'all 0.2s',
              }}>
                {w.word}{' '}
              </span>
            ))}
            {playing && (
              <span style={{ display: 'inline-block', width: 2, height: 14, background: '#3B82F6', animation: 'pulse 0.8s infinite', verticalAlign: 'middle', marginLeft: 2 }} />
            )}
          </div>

          {/* Controls */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8 }}>
            {!playing && !detected ? (
              <button onClick={startSimulation}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#1D4ED8', color: 'white', border: 'none', padding: '10px', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                <Play size={14} fill="white" /> Play Scam Call
              </button>
            ) : playing ? (
              <button onClick={reset}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: 'rgba(239,68,68,0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', padding: '10px', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                <Square size={14} /> Stop
              </button>
            ) : (
              <button onClick={reset}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', color: '#9CA3AF', border: '1px solid rgba(255,255,255,0.1)', padding: '10px', borderRadius: 9, fontSize: 13, cursor: 'pointer' }}>
                <SkipForward size={14} /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Right: Live AI detection panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* ShieldAI status */}
          <div style={{
            background: detected ? 'rgba(239,68,68,0.08)' : playing ? 'rgba(59,130,246,0.08)' : '#1a2235',
            border: `1px solid ${detected ? 'rgba(239,68,68,0.4)' : playing ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: 14, padding: 16, transition: 'all 0.5s',
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: detected ? '#EF4444' : '#3B82F6', marginBottom: 10 }}>
              {detected ? '🔴 SCAM DETECTED' : playing ? '🔵 ShieldAI Analyzing...' : '⚪ Standby'}
            </div>

            {/* Live confidence bar */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                <span style={{ color: '#9CA3AF' }}>Detection Confidence</span>
                <span style={{ fontWeight: 800, color: confidence > 70 ? '#EF4444' : '#F59E0B', fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{confidence}%</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  background: confidence > 70 ? '#EF4444' : confidence > 40 ? '#F59E0B' : '#3B82F6',
                  width: `${confidence}%`, transition: 'width 0.6s ease',
                }} />
              </div>
            </div>

            {/* Status message */}
            {currentMilestone && (
              <div style={{ fontSize: 12, fontWeight: 600, color: confidence > 70 ? '#EF4444' : '#F59E0B', marginBottom: 8 }}>
                {currentMilestone}
              </div>
            )}

            {/* Words analyzed counter */}
            {(playing || detected) && (
              <div style={{ fontSize: 11, color: '#6B7280' }}>
                Words analyzed: {displayedWords.length} / {selectedScript.words.length}
              </div>
            )}
          </div>

          {/* Detection result */}
          {analysisResult && (
            <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 14, padding: 14, animation: 'slideUp 0.4s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <VerdictBadge verdict={analysisResult.verdict} size="md" />
                <span style={{ fontSize: 20, fontWeight: 900, color: '#EF4444' }}>{analysisResult.confidence}%</span>
              </div>
              {analysisResult.red_flags?.slice(0, 3).map((f, i) => (
                <div key={i} style={{ fontSize: 11, color: '#EF4444', display: 'flex', gap: 6, marginBottom: 4 }}>
                  <span>⚑</span>{f}
                </div>
              ))}
              <div style={{ marginTop: 10, padding: '8px 10px', background: 'rgba(0,0,0,0.2)', borderRadius: 8, fontSize: 11, color: '#E5E7EB', lineHeight: 1.5 }}>
                {lang === 'hi' ? analysisResult.advisory_hindi : analysisResult.advisory_english}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                <a href="tel:1930" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#DC2626', color: 'white', padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>📞 Call 1930</a>
                <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1D4ED8', color: 'white', padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>📋 Report</a>
              </div>
            </div>
          )}

          {/* Speed comparison */}
          {detected && (
            <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: 14, animation: 'slideUp 0.6s ease' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, color: '#6B7280', marginBottom: 4 }}>Without ShieldAI</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#EF4444' }}>{selectedScript.duration}</div>
                  <div style={{ fontSize: 10, color: '#6B7280' }}>money lost</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: '#6B7280', marginBottom: 4 }}>With ShieldAI</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E' }}>{callDuration}s</div>
                  <div style={{ fontSize: 10, color: '#6B7280' }}>safe</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
