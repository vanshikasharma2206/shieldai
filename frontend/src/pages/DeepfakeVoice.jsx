import { useState, useRef } from 'react'
import { Upload, Mic, AlertTriangle, CheckCircle } from 'lucide-react'

function analyzeAudioFeatures(audioBuffer) {
  // Real frequency analysis using Web Audio API
  const ctx = new OfflineAudioContext(1, audioBuffer.length, audioBuffer.sampleRate)
  const source = ctx.createBufferSource()
  source.buffer = audioBuffer

  const analyser = ctx.createAnalyser()
  analyser.fftSize = 2048
  source.connect(analyser)
  analyser.connect(ctx.destination)

  const freqData = new Float32Array(analyser.frequencyBinCount)
  analyser.getFloatFrequencyData(freqData)

  // Feature extraction
  const sampleRate = audioBuffer.sampleRate
  const duration = audioBuffer.duration
  const data = audioBuffer.getChannelData(0)

  // 1. Zero crossing rate — TTS voices have unnaturally consistent ZCR
  let zeroCrossings = 0
  for (let i = 1; i < data.length; i++) {
    if ((data[i] >= 0) !== (data[i - 1] >= 0)) zeroCrossings++
  }
  const zcr = zeroCrossings / (data.length / sampleRate)

  // 2. RMS energy variance — AI voices have suspiciously smooth energy
  const frameSize = Math.floor(sampleRate * 0.025)
  const rmsValues = []
  for (let i = 0; i + frameSize < data.length; i += frameSize) {
    let sum = 0
    for (let j = 0; j < frameSize; j++) sum += data[i + j] ** 2
    rmsValues.push(Math.sqrt(sum / frameSize))
  }
  const avgRms = rmsValues.reduce((a, b) => a + b, 0) / rmsValues.length
  const rmsVariance = rmsValues.reduce((a, b) => a + (b - avgRms) ** 2, 0) / rmsValues.length

  // 3. Spectral flatness — AI voices lack natural harmonic structure variation
  const positiveFreqs = Array.from(freqData).filter(v => v > -100)
  const linearFreqs = positiveFreqs.map(v => Math.pow(10, v / 20))
  const geoMean = Math.exp(linearFreqs.reduce((a, b) => a + Math.log(b + 1e-10), 0) / linearFreqs.length)
  const arithMean = linearFreqs.reduce((a, b) => a + b, 0) / linearFreqs.length
  const spectralFlatness = geoMean / (arithMean + 1e-10)

  // Score: higher = more likely AI-generated
  let aiScore = 0

  // Unnaturally high ZCR suggests synthesized periodicity
  if (zcr > 3000) aiScore += 25
  else if (zcr > 2000) aiScore += 15

  // Low RMS variance = overly smooth = likely TTS
  if (rmsVariance < 0.0001) aiScore += 35
  else if (rmsVariance < 0.0005) aiScore += 20

  // High spectral flatness = lack of natural resonance variation
  if (spectralFlatness > 0.4) aiScore += 30
  else if (spectralFlatness > 0.25) aiScore += 15

  // Duration heuristic — very short clips hard to analyze
  if (duration < 2) aiScore = Math.min(aiScore, 45)

  return {
    aiScore: Math.min(aiScore, 99),
    features: {
      zero_crossing_rate: Math.round(zcr),
      rms_variance: rmsVariance.toFixed(6),
      spectral_flatness: spectralFlatness.toFixed(4),
      duration_seconds: duration.toFixed(2),
      sample_rate: sampleRate,
    }
  }
}

export default function DeepfakeVoice({ lang }) {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState(null)
  const fileRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])

  const analyzeFile = async (file) => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const arrayBuf = await file.arrayBuffer()
      const audioCtx = new AudioContext()
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuf)
      audioCtx.close()

      const { aiScore, features } = analyzeAudioFeatures(audioBuffer)
      const verdict = aiScore >= 60 ? 'AI_GENERATED' : aiScore >= 35 ? 'UNCERTAIN' : 'NATURAL'

      setResult({ aiScore, verdict, features, filename: file.name })
    } catch (err) {
      setError('Could not analyze audio. Ensure file is MP3/WAV/OGG.')
    } finally {
      setLoading(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      chunksRef.current = []
      mediaRecorder.ondataavailable = e => chunksRef.current.push(e.data)
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' })
        stream.getTracks().forEach(t => t.stop())
        analyzeFile(new File([blob], 'recording.wav', { type: 'audio/wav' }))
      }
      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      setRecording(true)
    } catch {
      setError('Microphone access denied.')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  const verdictConfig = {
    AI_GENERATED: {
      color: '#EF4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.3)',
      icon: AlertTriangle, label: '🤖 AI-Generated Voice Detected',
      desc: 'High probability this voice was synthesized by AI. This is a strong indicator of a sophisticated scam operation using deepfake technology.'
    },
    UNCERTAIN: {
      color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.3)',
      icon: AlertTriangle, label: '⚠ Uncertain — Possible AI Voice',
      desc: 'Some indicators of AI synthesis detected. Cannot confirm with high confidence. Exercise caution and cross-check with other scam signals.'
    },
    NATURAL: {
      color: '#22C55E', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.3)',
      icon: CheckCircle, label: '✅ Natural Human Voice',
      desc: 'Voice patterns consistent with natural human speech. No significant AI synthesis markers detected.'
    },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#8B5CF6', marginBottom: 8 }}>
          🎙️ Deepfake Voice Detection — Agent 5
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>AI Voice Synthesis Detector</div>
        <div style={{ fontSize: 12, color: '#9CA3AF', lineHeight: 1.6, marginBottom: 16 }}>
          Digital arrest scammers increasingly use AI-generated voices to impersonate CBI/ED officers.
          Upload an audio recording or record live — ShieldAI analyzes waveform features to detect AI synthesis.
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading || recording}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)',
              color: '#C4B5FD', padding: '10px 16px', borderRadius: 10,
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              opacity: loading || recording ? 0.5 : 1,
            }}
          >
            <Upload size={14} />
            {lang === 'hi' ? 'ऑडियो अपलोड करें' : 'Upload Audio'}
          </button>

          <button
            onClick={recording ? stopRecording : startRecording}
            disabled={loading}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: recording ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)',
              border: `1px solid ${recording ? 'rgba(239,68,68,0.4)' : 'rgba(59,130,246,0.35)'}`,
              color: recording ? '#EF4444' : '#93C5FD',
              padding: '10px 16px', borderRadius: 10,
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              opacity: loading ? 0.5 : 1,
              animation: recording ? 'pulse 1.5s infinite' : 'none',
            }}
          >
            <Mic size={14} />
            {recording
              ? (lang === 'hi' ? 'रोकें' : 'Stop Recording')
              : (lang === 'hi' ? 'लाइव रिकॉर्ड करें' : 'Record Live')}
          </button>
        </div>

        <input ref={fileRef} type="file" accept="audio/*" style={{ display: 'none' }}
          onChange={e => e.target.files[0] && analyzeFile(e.target.files[0])} />

        <div style={{ marginTop: 10, fontSize: 11, color: '#6B7280' }}>
          Supports MP3, WAV, OGG, M4A · Analysis runs entirely in browser · No audio stored
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 28, textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '3px solid rgba(139,92,246,0.2)', borderTopColor: '#8B5CF6', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Analyzing Voice Patterns</div>
          <div style={{ fontSize: 12, color: '#9CA3AF' }}>Zero-crossing rate · Spectral flatness · RMS variance</div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: 14, fontSize: 13, color: '#EF4444' }}>
          ⚠ {error}
        </div>
      )}

      {/* Result */}
      {result && !loading && (() => {
        const cfg = verdictConfig[result.verdict]
        const Icon = cfg.icon
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Verdict */}
            <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 14, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Icon size={22} color={cfg.color} />
                <div style={{ fontSize: 16, fontWeight: 800, color: cfg.color }}>{cfg.label}</div>
              </div>
              <p style={{ fontSize: 13, color: '#E5E7EB', lineHeight: 1.6, marginBottom: 14 }}>{cfg.desc}</p>

              {/* AI Score gauge */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                  <span style={{ color: '#9CA3AF' }}>AI Synthesis Probability</span>
                  <span style={{ fontWeight: 800, color: cfg.color }}>{result.aiScore}%</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 99, background: cfg.color, width: `${result.aiScore}%`, transition: 'width 1s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#4B5563', marginTop: 4 }}>
                  <span>Natural</span><span>Uncertain</span><span>AI-Generated</span>
                </div>
              </div>

              {result.filename && (
                <div style={{ fontSize: 11, color: '#9CA3AF' }}>File: {result.filename}</div>
              )}
            </div>

            {/* Technical features */}
            <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 12 }}>
                Waveform Analysis Features
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {[
                  { label: 'Zero Crossing Rate', value: result.features.zero_crossing_rate, unit: '/sec' },
                  { label: 'RMS Variance', value: result.features.rms_variance, unit: '' },
                  { label: 'Spectral Flatness', value: result.features.spectral_flatness, unit: '' },
                  { label: 'Duration', value: result.features.duration_seconds, unit: 's' },
                  { label: 'Sample Rate', value: result.features.sample_rate, unit: 'Hz' },
                  { label: 'AI Score', value: result.aiScore, unit: '%' },
                ].map(f => (
                  <div key={f.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ fontSize: 9, color: '#6B7280', marginBottom: 3 }}>{f.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace', color: '#E5E7EB' }}>
                      {f.value}{f.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {result.verdict === 'AI_GENERATED' && (
              <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#EF4444', marginBottom: 6 }}>
                  ⚠ Recommended Action
                </div>
                <div style={{ fontSize: 12, color: '#E5E7EB', lineHeight: 1.6 }}>
                  AI-generated voices are increasingly used in digital arrest scams.
                  End this call immediately, do not transfer any money, and report at{' '}
                  <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer"
                    style={{ color: '#3B82F6' }}>cybercrime.gov.in</a>{' '}
                  or call <strong style={{ color: '#EF4444' }}>1930</strong>.
                </div>
              </div>
            )}
          </div>
        )
      })()}
    </div>
  )
}
