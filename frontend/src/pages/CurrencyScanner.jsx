import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, Search } from 'lucide-react'
import VerdictBadge from '../components/VerdictBadge'
import ConfidenceBar from '../components/ConfidenceBar'
import HeatmapViewer from '../components/HeatmapViewer'

export default function CurrencyScanner({ lang }) {
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setResult(null)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  const handleAnalyze = async () => {
    if (!imageFile) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('image', imageFile)
      const res = await axios.post('/analyze/counterfeit', formData)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="card space-y-4">
        <div>
          <h2 className="text-white font-semibold text-base mb-1">Currency Authenticity Scanner</h2>
          <p className="text-gray-400 text-sm">Upload a photo of an Indian currency note to check for counterfeiting indicators using computer vision.</p>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-white/15 hover:border-electric/50 rounded-xl p-8 text-center cursor-pointer transition-all duration-200 group"
        >
          {imagePreview ? (
            <img src={imagePreview} alt="Currency note" className="max-h-48 mx-auto rounded-lg object-contain" />
          ) : (
            <div className="space-y-3">
              <Upload size={32} className="mx-auto text-gray-500 group-hover:text-electric transition-colors" />
              <div>
                <div className="text-sm text-gray-400 group-hover:text-white transition-colors font-medium">Click to upload currency note image</div>
                <div className="text-xs text-gray-600 mt-1">Works best with: flat, well-lit photos of ₹500 / ₹2000 notes</div>
              </div>
            </div>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />

        <button onClick={handleAnalyze} disabled={loading || !imageFile} className="btn-primary w-full">
          <Search size={16} />
          {loading ? 'Scanning...' : 'Scan for Counterfeiting'}
        </button>
      </div>

      {error && <div className="card border-danger/30 text-danger text-sm">⚠ {error}</div>}

      {loading && (
        <div className="card flex items-center gap-3 py-6 justify-center">
          <div className="w-5 h-5 border-2 border-electric border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-sm">Computer Vision Agent scanning...</span>
        </div>
      )}

      {result && !loading && (
        <div className="card space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-gray-300">Counterfeit Analysis</div>
            <VerdictBadge verdict={result.verdict} size="lg" />
          </div>

          <ConfidenceBar confidence={result.confidence} verdict={result.verdict} />

          <div className="text-sm text-gray-400">
            {result.checks_passed} of {result.checks_total} checks passed
          </div>

          {result.checks && Object.keys(result.checks).length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-gray-500 uppercase tracking-wide">Security Feature Checks</div>
              {Object.entries(result.checks).map(([key, check]) => (
                <div key={key} className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${
                  check.status === 'PASS' ? 'bg-safe/5 border-safe/20' :
                  check.status === 'FAIL' ? 'bg-danger/5 border-danger/20' :
                  'bg-warning/5 border-warning/20'
                }`}>
                  <span className={`font-bold text-base ${check.status === 'PASS' ? 'text-safe' : check.status === 'FAIL' ? 'text-danger' : 'text-warning'}`}>
                    {check.status === 'PASS' ? '✓' : check.status === 'FAIL' ? '✗' : '?'}
                  </span>
                  <div>
                    <div className="text-white font-medium capitalize">{key.replace(/_/g, ' ')}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{check.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <HeatmapViewer
            originalBase64={result.original_base64}
            heatmapBase64={result.heatmap_base64}
            verdict={result.verdict}
          />

          <div className={`p-4 rounded-lg border text-sm font-medium ${
            result.verdict === 'SUSPECT' ? 'bg-danger/10 border-danger/30 text-danger' :
            result.verdict === 'UNCERTAIN' ? 'bg-warning/10 border-warning/30 text-warning' :
            'bg-safe/10 border-safe/30 text-safe'
          }`}>
            {result.recommendation}
          </div>
        </div>
      )}
    </div>
  )
}
