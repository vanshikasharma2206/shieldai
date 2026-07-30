import { AlertTriangle, CheckCircle, XCircle, HelpCircle } from 'lucide-react'

const VERDICT_CONFIG = {
  SCAM:       { color: 'text-danger',  bg: 'bg-danger/15  border-danger/50',  icon: XCircle,       label: 'SCAM' },
  SUSPECT:    { color: 'text-danger',  bg: 'bg-danger/15  border-danger/50',  icon: XCircle,       label: 'SUSPECT' },
  SUSPICIOUS: { color: 'text-warning', bg: 'bg-warning/15 border-warning/50', icon: AlertTriangle,  label: 'SUSPICIOUS' },
  UNCERTAIN:  { color: 'text-warning', bg: 'bg-warning/15 border-warning/50', icon: AlertTriangle,  label: 'UNCERTAIN' },
  LEGIT:      { color: 'text-safe',    bg: 'bg-safe/15    border-safe/50',    icon: CheckCircle,   label: 'LEGITIMATE' },
  GENUINE:    { color: 'text-safe',    bg: 'bg-safe/15    border-safe/50',    icon: CheckCircle,   label: 'GENUINE' },
  ERROR:      { color: 'text-muted',   bg: 'bg-white/5    border-white/10',   icon: HelpCircle,    label: 'ERROR' },
}

export default function VerdictBadge({ verdict, size = 'md' }) {
  const cfg = VERDICT_CONFIG[verdict] || VERDICT_CONFIG['ERROR']
  const Icon = cfg.icon

  const sizeClasses = {
    sm: 'text-xs px-2 py-1 gap-1',
    md: 'text-sm px-3 py-1.5 gap-1.5',
    lg: 'text-base px-4 py-2 gap-2 font-bold'
  }

  const iconSize = { sm: 12, md: 14, lg: 18 }

  return (
    <span className={`inline-flex items-center rounded-lg border font-semibold ${cfg.color} ${cfg.bg} ${sizeClasses[size]}`}>
      <Icon size={iconSize[size]} />
      {cfg.label}
    </span>
  )
}
