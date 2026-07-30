import { Shield } from 'lucide-react'

export default function LoadingScanner({ agents = [] }) {
  const allAgents = [
    { key: 'scam',        label: 'Scam Classifier',      emoji: '🧠' },
    { key: 'network',     label: 'Fraud Network Graph',   emoji: '🕸️' },
    { key: 'counterfeit', label: 'Counterfeit Detector',  emoji: '💵' },
    { key: 'advisory',   label: 'Citizen Advisory AI',   emoji: '🛡️' },
  ]

  return (
    <div className="card animate-fade-in">
      <div className="flex flex-col items-center py-6 gap-6">
        {/* Animated shield */}
        <div className="relative">
          <div className="w-16 h-16 bg-electric/10 border-2 border-electric/30 rounded-full flex items-center justify-center">
            <Shield size={28} className="text-electric animate-pulse" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-electric/20 animate-ping" />
        </div>

        <div className="text-center">
          <div className="text-white font-semibold text-lg mb-1">ShieldAI Analyzing</div>
          <div className="text-gray-400 text-sm flex items-center gap-1 justify-center">
            Running parallel agents
            <span className="loading-dots">
              <span className="inline-block w-1 h-1 bg-electric rounded-full mx-0.5" />
              <span className="inline-block w-1 h-1 bg-electric rounded-full mx-0.5" />
              <span className="inline-block w-1 h-1 bg-electric rounded-full mx-0.5" />
            </span>
          </div>
        </div>

        {/* Agent status list */}
        <div className="w-full max-w-sm space-y-2">
          {allAgents.map((agent, i) => {
            const isActive = agents.includes(agent.key) || (agent.key === 'advisory' && agents.length > 0)
            return (
              <div
                key={agent.key}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all duration-300 ${
                  isActive
                    ? 'bg-electric/10 border-electric/30 text-white'
                    : 'bg-white/5 border-white/5 text-gray-500'
                }`}
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <span className="text-base">{agent.emoji}</span>
                <span className="text-sm font-medium flex-1">{agent.label}</span>
                {isActive && (
                  <div className="w-2 h-2 bg-electric rounded-full animate-pulse" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
