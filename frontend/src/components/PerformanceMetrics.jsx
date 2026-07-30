import { useState } from 'react'
import { ChevronDown, ChevronUp, Cpu, Clock, DollarSign, Zap } from 'lucide-react'

// Claude Sonnet 4.6 pricing (public)
const INPUT_COST_PER_MTK = 0.003   // $3 per 1M input tokens
const OUTPUT_COST_PER_MTK = 0.015  // $15 per 1M output tokens

// Approximate token counts per agent
const AGENT_TOKENS = {
  scam:       { input: 1200, output: 250, label: 'Scam Classifier',     model: 'claude-sonnet-4-6' },
  advisory:   { input: 1800, output: 400, label: 'Advisory AI',         model: 'claude-sonnet-4-6' },
  network:    { input: 0,    output: 0,   label: 'Fraud Network DB',    model: 'Graph Lookup' },
  counterfeit:{ input: 0,    output: 0,   label: 'Counterfeit Detector', model: 'OpenCV Local' },
}

function costUSD(input, output) {
  return (input * INPUT_COST_PER_MTK + output * OUTPUT_COST_PER_MTK) / 1000
}

function formatINR(usd) {
  return `₹${(usd * 84).toFixed(4)}`  // ~₹84 per $1
}

export default function PerformanceMetrics({ result }) {
  const [expanded, setExpanded] = useState(false)

  if (!result?.advisory_result) return null

  const ms = result.processing_time_ms || 0
  const agentsRun = result.agents_run || ['scam', 'advisory']

  // Calculate costs
  const scamCost = result.scam_result ? costUSD(AGENT_TOKENS.scam.input, AGENT_TOKENS.scam.output) : 0
  const advisoryCost = result.advisory_result ? costUSD(AGENT_TOKENS.advisory.input, AGENT_TOKENS.advisory.output) : 0
  const totalCostUSD = scamCost + advisoryCost
  const totalInputTokens = (result.scam_result ? AGENT_TOKENS.scam.input : 0) + AGENT_TOKENS.advisory.input
  const totalOutputTokens = (result.scam_result ? AGENT_TOKENS.scam.output : 0) + AGENT_TOKENS.advisory.output

  // Scale calculations
  const costPer1000 = totalCostUSD * 1000
  const costPerMillion = totalCostUSD * 1000000
  const detectionsPerRupee = 1 / (totalCostUSD * 84)

  const agentBreakdown = [
    { key: 'scam', active: !!result.scam_result },
    { key: 'advisory', active: !!result.advisory_result },
    { key: 'network', active: !!result.network_result },
    { key: 'counterfeit', active: !!result.counterfeit_result },
  ]

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 12,
      overflow: 'hidden',
      marginTop: 12,
    }}>
      {/* Toggle header */}
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
          <Cpu size={13} color="#6B7280" />
          Performance & Cost Metrics
          <span style={{ fontSize: 10, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#93C5FD', padding: '1px 6px', borderRadius: 99 }}>
            {ms}ms · {formatINR(totalCostUSD)} per scan
          </span>
        </div>
        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {expanded && (
        <div style={{ padding: '0 16px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Top metrics row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 14, marginBottom: 16 }}>
            {[
              { icon: Clock, label: 'Total Time', value: `${ms}ms`, sub: `${(ms/1000).toFixed(2)}s`, color: '#22C55E' },
              { icon: Zap, label: 'Parallel Agents', value: '3', sub: 'asyncio.gather', color: '#3B82F6' },
              { icon: DollarSign, label: 'Cost (USD)', value: `$${totalCostUSD.toFixed(5)}`, sub: formatINR(totalCostUSD), color: '#F59E0B' },
              { icon: Cpu, label: 'Tokens Used', value: (totalInputTokens + totalOutputTokens).toLocaleString(), sub: `${totalInputTokens}in · ${totalOutputTokens}out`, color: '#8B5CF6' },
            ].map((m, i) => {
              const Icon = m.icon
              return (
                <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                    <Icon size={12} color={m.color} />
                    <span style={{ fontSize: 9, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1 }}>{m.label}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 900, color: m.color, fontVariantNumeric: 'tabular-nums' }}>{m.value}</div>
                  <div style={{ fontSize: 9, color: '#6B7280', marginTop: 2, fontFamily: 'monospace' }}>{m.sub}</div>
                </div>
              )
            })}
          </div>

          {/* Agent breakdown */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Agent Breakdown</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {agentBreakdown.map(({ key, active }) => {
                const agent = AGENT_TOKENS[key]
                const agentCost = active && (agent.input || agent.output) ? costUSD(agent.input, agent.output) : 0
                return (
                  <div key={key} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
                    background: active ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8,
                    opacity: active ? 1 : 0.4,
                  }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: active ? '#22C55E' : '#4B5563', flexShrink: 0 }} />
                    <div style={{ flex: 1, fontSize: 12, fontWeight: 600 }}>{agent.label}</div>
                    <div style={{ fontSize: 10, color: '#6B7280', fontFamily: 'monospace' }}>{agent.model}</div>
                    {agent.input > 0 ? (
                      <div style={{ fontSize: 10, color: '#F59E0B', fontFamily: 'monospace' }}>
                        ${agentCost.toFixed(5)}
                      </div>
                    ) : (
                      <div style={{ fontSize: 10, color: '#22C55E', fontFamily: 'monospace' }}>$0.00000</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Scale economics */}
          <div style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Scale Economics</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {[
                { label: 'Cost per 1,000 scans', value: `$${costPer1000.toFixed(2)}`, sub: formatINR(costPer1000 / 1000) + ' each', color: '#3B82F6' },
                { label: 'Cost per 1M scans', value: `$${costPerMillion.toFixed(0)}`, sub: `₹${(costPerMillion * 84).toLocaleString()}`, color: '#8B5CF6' },
                { label: 'Detections per ₹1', value: Math.round(detectionsPerRupee).toLocaleString(), sub: 'at current pricing', color: '#22C55E' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 900, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: '#E5E7EB', fontWeight: 600, margin: '2px 0' }}>{s.label}</div>
                  <div style={{ fontSize: 9, color: '#6B7280' }}>{s.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* vs traditional note */}
          <div style={{ marginTop: 10, fontSize: 11, color: '#6B7280', lineHeight: 1.6, textAlign: 'center' }}>
            Traditional cyber cell investigation: ₹15,000–50,000 per case · 2–6 weeks ·
            ShieldAI: <span style={{ color: '#22C55E', fontWeight: 700 }}>{formatINR(totalCostUSD)}</span> · <span style={{ color: '#22C55E', fontWeight: 700 }}>{ms}ms</span>
          </div>
        </div>
      )}
    </div>
  )
}
