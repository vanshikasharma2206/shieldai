import { useState } from 'react'
import { HelpCircle } from 'lucide-react'

const AGENT_INFO = {
  scam: {
    title: 'Agent 1 — Scam Classifier',
    model: 'Claude Sonnet 4.6',
    how: 'Analyzes text patterns against 6 scam categories and 8+ red flag signals using a 1,200-token engineered prompt trained on MHA cybercrime data.',
    detects: ['Digital Arrest', 'KYC Fraud', 'Investment Scam', 'Job Scam', 'Lottery Scam', 'Impersonation'],
    output: 'Verdict + confidence + red flags + Hindi/Tamil/Bengali advisory',
    speed: '~800ms',
    cost: '$0.00435 per analysis',
  },
  network: {
    title: 'Agent 2 — Fraud Network Graph',
    model: 'Graph DB Lookup',
    how: 'Cross-references the input phone number or UPI ID against a database of 43 flagged identifiers from public MHA/NCRB data, then returns the full fraud cluster graph.',
    detects: ['Known scammer numbers', 'Money mule accounts', 'Fraud cluster membership'],
    output: 'Risk score + cluster name + victim count + graph nodes/edges',
    speed: '~50ms',
    cost: '$0.00000 (local DB)',
  },
  counterfeit: {
    title: 'Agent 3 — Counterfeit Detector',
    model: 'OpenCV Pipeline',
    how: 'Runs 5 computer vision checks on the uploaded currency note image: security thread density, color profile (HSV), serial number character count, microprint texture variance, and watermark region analysis.',
    detects: ['Missing security thread', 'Color deviation', 'Abnormal serial numbers', 'Smooth microprint', 'Missing watermark'],
    output: 'Verdict + per-check results + anomaly heatmap image',
    speed: '~200ms',
    cost: '$0.00000 (local CV)',
  },
  advisory: {
    title: 'Agent 4 — Citizen Advisory AI',
    model: 'Claude Sonnet 4.6',
    how: 'Synthesizes outputs from all 3 agents into a unified threat assessment using a rule-based threat level system, then generates bilingual action steps in 4 languages.',
    detects: ['Overall threat level (HIGH/MEDIUM/LOW/SAFE)', 'Most urgent actions', 'Evidence to preserve'],
    output: 'Threat level + 4-language summary + action steps + evidence checklist',
    speed: '~500ms',
    cost: '$0.00825 per synthesis',
  },
}

export default function AgentTooltip({ agent }) {
  const [open, setOpen] = useState(false)
  const info = AGENT_INFO[agent]
  if (!info) return null

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px', display: 'flex', alignItems: 'center' }}
        title="How does this agent work?"
      >
        <HelpCircle size={13} color={open ? '#3B82F6' : '#4B5563'} />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 998 }}
            onClick={() => setOpen(false)}
          />
          {/* Tooltip card */}
          <div style={{
            position: 'absolute', top: '100%', left: 0, zIndex: 999, marginTop: 6,
            background: '#1a2235', border: '1px solid rgba(59,130,246,0.3)',
            borderRadius: 12, padding: 16, width: 280,
            boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
            animation: 'fadeIn 0.2s ease',
          }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#F9FAFB', marginBottom: 4 }}>{info.title}</div>
            <div style={{ fontSize: 10, color: '#3B82F6', fontWeight: 600, marginBottom: 8, fontFamily: 'monospace' }}>{info.model}</div>

            <div style={{ fontSize: 11, color: '#9CA3AF', lineHeight: 1.6, marginBottom: 10 }}>{info.how}</div>

            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 9, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Detects</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {info.detects.map(d => (
                  <span key={d} style={{ fontSize: 9, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#93C5FD', padding: '2px 6px', borderRadius: 99 }}>{d}</span>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '6px 8px' }}>
                <div style={{ fontSize: 9, color: '#6B7280', marginBottom: 2 }}>Speed</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#22C55E', fontFamily: 'monospace' }}>{info.speed}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '6px 8px' }}>
                <div style={{ fontSize: 9, color: '#6B7280', marginBottom: 2 }}>Cost</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#F59E0B', fontFamily: 'monospace' }}>{info.cost}</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
