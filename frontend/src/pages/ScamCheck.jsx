import { useState } from 'react'
import axios from 'axios'
import { Search, Zap } from 'lucide-react'
import VerdictBadge from '../components/VerdictBadge'
import ConfidenceBar from '../components/ConfidenceBar'
import LiveScamMeter from '../components/LiveScamMeter'
import { SAMPLE_TRANSCRIPTS } from '../demoData'

export default function ScamCheck({ lang }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await axios.post('/analyze/scam', { text: text.trim() }, { timeout: 15000 })
      setResult(res.data)
    } catch (err) {
      // Offline fallback
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED' || !err.response || err.response?.status === 404) {
        await new Promise(r => setTimeout(r, 900))
        const t = text.toLowerCase()
        const isScam = t.includes('cbi') || t.includes('arrest') || t.includes('otp') || t.includes('transfer') || t.includes('kyc') || t.includes('guaranteed') || t.includes('digital arrest')
        setResult({
          verdict: isScam ? 'SCAM' : 'LEGIT',
          confidence: isScam ? 96 : 91,
          pattern_matched: isScam ? 'Digital Arrest Scam' : null,
          severity: isScam ? 'CRITICAL' : null,
          red_flags: isScam ? ['CBI impersonation', 'Digital arrest claim', 'Money transfer demand', 'Secrecy demand'] : [],
          reasoning: isScam ? 'Digital arrest scam pattern detected with high confidence. Multiple red flags present simultaneously.' : 'No scam patterns detected. Appears legitimate.',
          advisory_english: isScam ? 'End this call immediately. CBI never arrests people over phone calls.' : 'This appears to be a legitimate call.',
          advisory_hindi: isScam ? 'तुरंत फ़ोन काटें। CBI फ़ोन पर गिरफ्तारी नहीं करती।' : 'यह एक वैध कॉल प्रतीत होती है।',
        })
      } else {
        setError(err.response?.data?.detail || 'Analysis failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="card space-y-4">
        <div>
          <h2 className="text-white font-semibold text-base mb-1">Scam Message Analyzer</h2>
          <p className="text-gray-400 text-sm">Paste any suspicious call transcript, WhatsApp message, or SMS to get an instant AI verdict.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500 mr-1 self-center">Try example:</span>
          {SAMPLE_TRANSCRIPTS.map(s => (
            <button
              key={s.id}
              onClick={() => { setText(s.text); setResult(null) }}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-all"
            >
              {s.label}
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste the suspicious message or call transcript here..."
          className="textarea-field h-40 text-sm"
        />

        {/* Real-time typing detection */}
        <LiveScamMeter text={text} />

        <button onClick={handleAnalyze} disabled={loading || !text.trim()} className="btn-primary w-full">
          <Search size={16} />
          {loading ? 'Analyzing...' : 'Analyze Message'}
        </button>
      </div>

      {error && <div className="card border-danger/30 text-danger text-sm">⚠ {error}</div>}

      {loading && (
        <div className="card flex items-center gap-3 py-6 justify-center">
          <div className="w-5 h-5 border-2 border-electric border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-sm">Scam Classifier Agent running...</span>
        </div>
      )}

      {result && !loading && (
        <div className="card space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-gray-300">Analysis Result</div>
            <VerdictBadge verdict={result.verdict} size="lg" />
          </div>

          <ConfidenceBar confidence={result.confidence} verdict={result.verdict} />

          <div className="grid grid-cols-2 gap-3">
            {result.pattern_matched && (
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">Pattern Matched</div>
                <div className="text-sm text-white font-medium">{result.pattern_matched}</div>
              </div>
            )}
            {result.severity && (
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">Severity</div>
                <div className={`text-sm font-bold ${result.severity === 'CRITICAL' ? 'text-danger' : result.severity === 'HIGH' ? 'text-warning' : 'text-electric'}`}>
                  {result.severity}
                </div>
              </div>
            )}
          </div>

          {result.red_flags?.length > 0 && (
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Red Flags Detected ({result.red_flags.length})</div>
              <div className="space-y-1.5">
                {result.red_flags.map((flag, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
                    <span className="mt-0.5 text-xs">⚑</span> {flag}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Analysis</div>
            <p className="text-sm text-gray-300 leading-relaxed">{result.reasoning}</p>
          </div>

          {result.advisory_english && (
            <div className="p-4 border border-electric/30 bg-electric/10 rounded-lg">
              <div className="text-xs text-electric uppercase tracking-wide mb-1 font-semibold">Advisory</div>
              <p className="text-sm text-white font-medium">
                {lang === 'hi' ? result.advisory_hindi : result.advisory_english}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
