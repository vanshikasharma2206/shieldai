import { useState } from 'react'
import axios from 'axios'
import { Download, FileText, CheckCircle } from 'lucide-react'

export default function EvidenceExport({ result }) {
  const [loading, setLoading] = useState(false)
  const [exported, setExported] = useState(false)

  if (!result || !result.advisory_result) return null

  const shouldShow = ['HIGH', 'MEDIUM'].includes(result.advisory_result?.threat_level)
  if (!shouldShow) return null

  const handleExport = async () => {
    setLoading(true)
    try {
      const res = await axios.post('/evidence/generate', result)
      const pkg = res.data

      // Create downloadable JSON file
      const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `shieldai-evidence-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setExported(true)
      setTimeout(() => setExported(false), 3000)
    } catch (err) {
      console.error('Evidence export failed:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card border-electric/20 bg-electric/5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 bg-electric/20 border border-electric/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText size={16} className="text-electric" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white mb-0.5">Export Evidence Package</div>
            <div className="text-xs text-gray-400">
              Download a structured JSON evidence file for submission to{' '}
              <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="text-electric hover:underline">
                cybercrime.gov.in
              </a>{' '}
              or your local cyber cell.
            </div>
          </div>
        </div>
        <button
          onClick={handleExport}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex-shrink-0 ${
            exported
              ? 'bg-safe/20 border border-safe/40 text-safe'
              : 'bg-electric hover:bg-blue-600 text-white'
          }`}
        >
          {exported ? (
            <><CheckCircle size={14} /> Downloaded</>
          ) : loading ? (
            <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating...</>
          ) : (
            <><Download size={14} /> Export Evidence</>
          )}
        </button>
      </div>
    </div>
  )
}
