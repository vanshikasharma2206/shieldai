export default function HeatmapViewer({ originalBase64, heatmapBase64, verdict }) {
  if (!heatmapBase64) return null

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Original */}
        {originalBase64 && (
          <div className="space-y-1.5">
            <div className="text-xs text-gray-400 uppercase tracking-wide font-medium">Original</div>
            <img
              src={`data:image/jpeg;base64,${originalBase64}`}
              alt="Original note"
              className="w-full rounded-lg border border-white/10 object-contain max-h-48"
            />
          </div>
        )}

        {/* Anomaly heatmap */}
        <div className="space-y-1.5">
          <div className="text-xs text-gray-400 uppercase tracking-wide font-medium">
            Anomaly Heatmap
            <span className="ml-2 text-electric">← Red zones = suspect areas</span>
          </div>
          <img
            src={`data:image/jpeg;base64,${heatmapBase64}`}
            alt="Anomaly heatmap"
            className="w-full rounded-lg border border-white/10 object-contain max-h-48"
          />
        </div>
      </div>

      {/* Heatmap scale */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-400">Anomaly intensity:</span>
        <div className="flex-1 h-2 rounded-full" style={{
          background: 'linear-gradient(to right, #000080, #0000FF, #00FFFF, #00FF00, #FFFF00, #FF0000)'
        }} />
        <div className="flex justify-between text-xs text-gray-500 w-20">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    </div>
  )
}
