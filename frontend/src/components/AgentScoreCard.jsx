import VerdictBadge from './VerdictBadge'

const SEVERITY_COLOR = {
  CRITICAL: '#EF4444', HIGH: '#F59E0B', MEDIUM: '#3B82F6', LOW: '#22C55E'
}

export default function AgentScoreCard({ result, processingMs }) {
  if (!result) return null

  const scam = result.scam_result
  const network = result.network_result
  const counterfeit = result.counterfeit_result
  const advisory = result.advisory_result

  const overallColor = {
    HIGH: '#EF4444', MEDIUM: '#F59E0B', LOW: '#3B82F6', SAFE: '#22C55E'
  }[advisory?.threat_level] || '#6B7280'

  const agents = [
    {
      id: 1, icon: '🧠', name: 'Scam Classifier',
      active: !!scam,
      status: scam ? scam.verdict : 'NOT RUN',
      detail: scam ? `${scam.confidence}% confidence` : 'No text provided',
      sub: scam?.pattern_matched || null,
      color: scam?.verdict === 'SCAM' ? '#EF4444' : scam?.verdict === 'LEGIT' ? '#22C55E' : '#F59E0B',
    },
    {
      id: 2, icon: '🕸️', name: 'Fraud Network',
      active: !!network,
      status: network ? (network.found ? 'MATCH FOUND' : 'CLEAN') : 'NOT RUN',
      detail: network?.found
        ? `${network.total_victims} victims · ${network.estimated_fraud_amount}`
        : network ? 'No known association' : 'No identifier provided',
      sub: network?.cluster_name || null,
      color: network?.found ? '#EF4444' : network ? '#22C55E' : '#6B7280',
    },
    {
      id: 3, icon: '💵', name: 'Counterfeit Detector',
      active: !!counterfeit,
      status: counterfeit ? counterfeit.verdict : 'NOT RUN',
      detail: counterfeit
        ? `${counterfeit.checks_passed}/${counterfeit.checks_total} checks passed`
        : 'No image provided',
      sub: counterfeit?.recommendation?.slice(0, 60) || null,
      color: counterfeit?.verdict === 'SUSPECT' ? '#EF4444' : counterfeit?.verdict === 'GENUINE' ? '#22C55E' : '#F59E0B',
    },
    {
      id: 4, icon: '🛡️', name: 'Advisory AI',
      active: !!advisory,
      status: advisory?.threat_level || 'NOT RUN',
      detail: advisory ? 'Synthesis complete' : 'Awaiting agents',
      sub: advisory?.summary_english?.slice(0, 70) + '...' || null,
      color: overallColor,
    },
  ]

  return (
    <div style={{
      background: '#1a2235',
      border: `1px solid ${overallColor}30`,
      borderRadius: 14,
      padding: 20,
      marginBottom: 16,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#6B7280', marginBottom: 3 }}>
            Analysis Summary
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: overallColor }}>
            {advisory?.threat_level === 'HIGH' && '🔴 HIGH THREAT DETECTED'}
            {advisory?.threat_level === 'MEDIUM' && '🟡 MEDIUM RISK DETECTED'}
            {advisory?.threat_level === 'LOW' && '🔵 LOW RISK'}
            {advisory?.threat_level === 'SAFE' && '🟢 ALL CLEAR'}
          </div>
        </div>
        {processingMs && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: '#6B7280' }}>Total analysis time</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E' }}>
              {(processingMs / 1000).toFixed(1)}s
            </div>
          </div>
        )}
      </div>

      {/* Agent cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
        {agents.map(agent => (
          <div key={agent.id} style={{
            background: agent.active ? `${agent.color}08` : 'rgba(255,255,255,0.02)',
            border: `1px solid ${agent.active ? agent.color + '30' : 'rgba(255,255,255,0.06)'}`,
            borderRadius: 10,
            padding: '12px 14px',
            opacity: agent.active ? 1 : 0.4,
          }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{agent.icon}</div>
            <div style={{ fontSize: 10, color: '#6B7280', marginBottom: 4, fontWeight: 600 }}>
              Agent {agent.id}
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#E5E7EB', marginBottom: 4 }}>
              {agent.name}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 800,
              color: agent.active ? agent.color : '#4B5563',
              marginBottom: 3,
            }}>
              {agent.status}
            </div>
            <div style={{ fontSize: 10, color: '#9CA3AF', lineHeight: 1.4 }}>
              {agent.detail}
            </div>
            {agent.sub && (
              <div style={{ fontSize: 9, color: agent.color, marginTop: 4, fontStyle: 'italic', lineHeight: 1.3 }}>
                {agent.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Parallel execution proof */}
      <div style={{
        marginTop: 14,
        padding: '8px 14px',
        background: 'rgba(245,158,11,0.06)',
        border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: 8,
        fontSize: 11,
        color: '#F59E0B',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}>
        ⚡ Agents 1, 2 & 3 executed in <strong>true parallel</strong> via asyncio.gather — Agent 4 synthesized after all completed
        {processingMs && (
          <span style={{ marginLeft: 'auto', fontFamily: 'monospace', color: '#22C55E' }}>
            {processingMs}ms
          </span>
        )}
      </div>
    </div>
  )
}
