import { Shield, ExternalLink, Phone, AlertTriangle, CheckCircle } from 'lucide-react'

const LEVEL_CONFIG = {
  HIGH:   { border: 'border-danger',  bg: 'bg-danger/10',  text: 'text-danger',  icon: AlertTriangle, pulse: true },
  MEDIUM: { border: 'border-warning', bg: 'bg-warning/10', text: 'text-warning', icon: AlertTriangle, pulse: false },
  LOW:    { border: 'border-electric',bg: 'bg-electric/10',text: 'text-electric',icon: Shield,        pulse: false },
  SAFE:   { border: 'border-safe',    bg: 'bg-safe/10',    text: 'text-safe',    icon: CheckCircle,   pulse: false },
}

export default function ThreatBanner({ advisory, lang, processingTimeMs }) {
  if (!advisory) return null

  const cfg = LEVEL_CONFIG[advisory.threat_level] || LEVEL_CONFIG['SAFE']
  const Icon = cfg.icon

  const summary = lang === 'hi' ? advisory.summary_hindi : advisory.summary_english
  const actions = lang === 'hi' ? advisory.immediate_actions_hindi : advisory.immediate_actions

  return (
    <div className={`rounded-xl border-2 ${cfg.border} ${cfg.bg} p-5 animate-slide-up ${cfg.pulse ? 'threat-high' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg border ${cfg.border} bg-black/20 flex items-center justify-center`}>
            <Icon size={20} className={cfg.text} />
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-widest mb-0.5">Threat Level</div>
            <div className={`text-xl font-black ${cfg.text}`}>{advisory.threat_level}</div>
          </div>
        </div>
        {processingTimeMs && (
          <div className="text-right">
            <div className="text-xs text-gray-500">Analysis time</div>
            <div className="text-sm font-semibold text-white">{(processingTimeMs / 1000).toFixed(1)}s</div>
          </div>
        )}
      </div>

      {/* Summary */}
      <p className="text-gray-200 text-sm leading-relaxed mb-4">{summary}</p>

      {/* Immediate actions */}
      {actions && actions.length > 0 && (
        <div className="mb-4">
          <div className="text-xs text-gray-400 uppercase tracking-wide mb-2 font-semibold">Immediate Actions</div>
          <ol className="space-y-1.5">
            {actions.map((action, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-200">
                <span className={`w-5 h-5 rounded-full ${cfg.bg} border ${cfg.border} flex items-center justify-center text-xs font-bold ${cfg.text} flex-shrink-0 mt-0.5`}>
                  {i + 1}
                </span>
                {action}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Evidence to preserve */}
      {advisory.evidence_to_preserve && advisory.evidence_to_preserve.length > 0 && (
        <div className="mb-4 p-3 bg-black/20 rounded-lg">
          <div className="text-xs text-gray-400 uppercase tracking-wide mb-2 font-semibold">Preserve as Evidence</div>
          <ul className="space-y-1">
            {advisory.evidence_to_preserve.map((item, i) => (
              <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                <span className="text-gray-500 mt-0.5">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <a
          href={advisory.report_url || 'https://cybercrime.gov.in'}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-electric hover:bg-blue-600 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-all duration-200"
        >
          <ExternalLink size={14} />
          File Complaint
        </a>
        <a
          href={`tel:${advisory.helpline || '1930'}`}
          className="flex items-center gap-2 bg-danger hover:bg-red-600 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-all duration-200"
        >
          <Phone size={14} />
          Call {advisory.helpline || '1930'} — {advisory.helpline_label || 'Cybercrime Helpline'}
        </a>
      </div>
    </div>
  )
}
