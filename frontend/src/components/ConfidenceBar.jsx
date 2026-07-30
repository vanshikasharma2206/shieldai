export default function ConfidenceBar({ confidence, verdict }) {
  const getColor = () => {
    if (['SCAM', 'SUSPECT'].includes(verdict)) return 'bg-danger'
    if (['SUSPICIOUS', 'UNCERTAIN'].includes(verdict)) return 'bg-warning'
    if (['LEGIT', 'GENUINE'].includes(verdict)) return 'bg-safe'
    return 'bg-muted'
  }

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Confidence</span>
        <span className="text-sm font-bold text-white">{confidence}%</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${getColor()}`}
          style={{ width: `${confidence}%` }}
        />
      </div>
    </div>
  )
}
