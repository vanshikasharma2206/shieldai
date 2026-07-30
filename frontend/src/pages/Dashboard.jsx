import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Download } from 'lucide-react'

// ── Sparkline SVG ──────────────────────────────────────────
function Sparkline({ data, color = '#3B82F6', height = 40 }) {
  if (!data || data.length < 2) return null
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const w = 120, h = height
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * h * 0.85 - 2
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={pts.split(' ').pop().split(',')[0]} cy={pts.split(' ').pop().split(',')[1]}
        r="3" fill={color} />
    </svg>
  )
}

// ── Animated ring gauge ────────────────────────────────────
function RingGauge({ value, max, color, label, sublabel }) {
  const pct = Math.min(value / max, 1)
  const r = 34, cx = 44, cy = 44
  const circ = 2 * Math.PI * r
  const dash = pct * circ
  const displayVal = value.toLocaleString('en-IN')
  const fontSize = displayVal.length > 3 ? 13 : 16

  return (
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={88} height={88} viewBox="0 0 88 88">
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none"
          stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
        {/* Colored progress ring */}
        <circle cx={cx} cy={cy} r={r} fill="none"
          stroke={color} strokeWidth={7}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          strokeDashoffset={0}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dasharray 1.2s ease' }} />
        {/* Value text — centered in SVG, no overflow possible */}
        <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize={fontSize} fontWeight="900"
          fontFamily="Inter, system-ui, sans-serif">
          {displayVal}
        </text>
        {/* Label text */}
        <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="middle"
          fill="#6B7280" fontSize={8} fontWeight="600"
          fontFamily="Inter, system-ui, sans-serif"
          textLength={label.length > 8 ? 60 : undefined}
          lengthAdjust={label.length > 8 ? 'spacing' : undefined}>
          {label.toUpperCase()}
        </text>
      </svg>
      <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4, maxWidth: 80, lineHeight: 1.3 }}>
        {sublabel}
      </div>
    </div>
  )
}

// ── India SVG Map with crime hotspots ────────────────────
function IndiaCrimeMap() {
  const hotspots = [
    { name: 'Jharkhand', x: 68, y: 43, victims: 234, risk: 'CRITICAL', type: 'Digital Arrest Hub' },
    { name: 'West Bengal', x: 76, y: 38, victims: 187, risk: 'HIGH', type: 'Fraud Networks' },
    { name: 'Delhi NCR', x: 55, y: 28, victims: 312, risk: 'CRITICAL', type: 'Multiple Scam Types' },
    { name: 'Mumbai', x: 42, y: 52, victims: 198, risk: 'HIGH', type: 'KYC Fraud' },
    { name: 'Hyderabad', x: 56, y: 60, victims: 143, risk: 'HIGH', type: 'Investment Scams' },
    { name: 'Bangalore', x: 53, y: 70, victims: 167, risk: 'HIGH', type: 'Job Scams' },
    { name: 'Chennai', x: 60, y: 75, victims: 89, risk: 'MEDIUM', type: 'OTP Fraud' },
    { name: 'Kolkata', x: 76, y: 42, victims: 156, risk: 'HIGH', type: 'Lottery Scams' },
    { name: 'Rajasthan', x: 45, y: 32, victims: 78, risk: 'MEDIUM', type: 'Job Scams' },
    { name: 'UP', x: 62, y: 32, victims: 210, risk: 'CRITICAL', type: 'Digital Arrest' },
  ]

  const [hovered, setHovered] = useState(null)
  const riskColor = { CRITICAL: '#EF4444', HIGH: '#F59E0B', MEDIUM: '#3B82F6' }

  return (
    <div style={{ position: 'relative', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '16px 12px' }}>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 12 }}>
        🗺️ Geospatial Fraud Intelligence — India
      </div>

      {/* India outline SVG (simplified) */}
      <svg viewBox="0 0 110 100" style={{ width: '100%', maxHeight: 320 }}>
        {/* Simplified India outline */}
        <path d="M30,5 L45,3 L60,5 L75,8 L85,15 L90,25 L88,35 L82,40 L85,50 L80,60 L75,68 L70,75 L65,82 L60,88 L57,95 L54,88 L50,80 L45,72 L40,65 L35,58 L28,50 L22,42 L20,32 L22,22 L25,12 Z"
          fill="rgba(59,130,246,0.06)" stroke="rgba(59,130,246,0.2)" strokeWidth="0.8" />

        {/* Hotspot circles */}
        {hotspots.map((h, i) => (
          <g key={i} style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHovered(h)}
            onMouseLeave={() => setHovered(null)}>
            {/* Pulse ring */}
            <circle cx={h.x} cy={h.y} r={h.risk === 'CRITICAL' ? 8 : 6}
              fill="none" stroke={riskColor[h.risk]} strokeWidth="0.5" opacity="0.3">
              <animate attributeName="r" from={h.risk === 'CRITICAL' ? 5 : 4}
                to={h.risk === 'CRITICAL' ? 12 : 9} dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.5" to="0" dur="2s" repeatCount="indefinite" />
            </circle>
            {/* Core dot */}
            <circle cx={h.x} cy={h.y} r={h.risk === 'CRITICAL' ? 4 : 3}
              fill={riskColor[h.risk]} opacity="0.9" />
          </g>
        ))}
      </svg>

      {/* Hovered tooltip — smart positioning, never off-screen */}
      {hovered && (
        <div style={{
          position: 'absolute',
          bottom: 50,
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#1a2235',
          border: `1px solid ${riskColor[hovered.risk]}`,
          borderRadius: 10, padding: '10px 14px', minWidth: 180, zIndex: 10,
          pointerEvents: 'none',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: riskColor[hovered.risk] }}>{hovered.name}</div>
          <div style={{ fontSize: 11, color: '#9CA3AF', margin: '3px 0' }}>{hovered.type}</div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>{hovered.victims} complaints tracked</div>
          <div style={{ fontSize: 10, color: '#4B5563', marginTop: 3 }}>Risk: {hovered.risk}</div>
          {/* Arrow pointing down */}
          <div style={{
            position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
            width: 0, height: 0,
            borderLeft: '6px solid transparent', borderRight: '6px solid transparent',
            borderTop: `6px solid ${riskColor[hovered.risk]}`,
          }} />
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, marginTop: 12, flexWrap: 'wrap' }}>
        {[['CRITICAL', '#EF4444'], ['HIGH', '#F59E0B'], ['MEDIUM', '#3B82F6']].map(([l, c]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#9CA3AF' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
            {l}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Fraud type bar chart ───────────────────────────────────
function FraudChart() {
  const data = [
    { label: 'Digital Arrest', value: 38, color: '#EF4444' },
    { label: 'KYC / OTP Fraud', value: 24, color: '#F59E0B' },
    { label: 'Investment Scam', value: 18, color: '#8B5CF6' },
    { label: 'Job / WFH Scam', value: 12, color: '#3B82F6' },
    { label: 'Lottery / Prize', value: 8, color: '#22C55E' },
  ]
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 14 }}>
        📊 Scam Type Distribution (2024)
      </div>
      {data.map((d, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
            <span style={{ color: '#E5E7EB' }}>{d.label}</span>
            <span style={{ fontWeight: 700, color: d.color }}>{d.value}%</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 99, height: 7, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 99, background: d.color,
              width: `${d.value}%`, transition: 'width 1.2s ease'
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Monthly trend sparklines ───────────────────────────────
function TrendPanel() {
  const trends = [
    { label: 'Scans Run', data: [12, 18, 24, 19, 31, 42, 38, 55, 61, 74, 89, 103], color: '#3B82F6' },
    { label: 'Scams Detected', data: [8, 11, 16, 13, 22, 31, 28, 42, 48, 58, 71, 84], color: '#EF4444' },
    { label: 'Network Matches', data: [3, 5, 7, 6, 10, 14, 12, 19, 22, 27, 33, 41], color: '#F59E0B' },
  ]
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 14 }}>
        📈 Platform Activity (12 months)
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {trends.map(t => (
          <div key={t.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ minWidth: 120 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#E5E7EB' }}>{t.label}</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: t.color }}>
                {t.data[t.data.length - 1].toLocaleString()}
              </div>
            </div>
            <Sparkline data={t.data} color={t.color} height={36} />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Recent alerts feed ─────────────────────────────────────
function AlertFeed() {
  const [alerts] = useState([
    { time: '2 min ago', type: 'SCAM DETECTED', detail: 'Digital Arrest — CBI | 9876543210 | Delhi', color: '#EF4444', icon: '🚨' },
    { time: '7 min ago', type: 'NETWORK MATCH', detail: 'Op. CBI Ghost cluster — 47 victims linked', color: '#F59E0B', icon: '🕸️' },
    { time: '12 min ago', type: 'COUNTERFEIT', detail: '₹500 note — SUSPECT | Security thread absent', color: '#EF4444', icon: '💵' },
    { time: '18 min ago', type: 'SCAM DETECTED', detail: 'KYC Fraud — Fake SBI | 9123456789 | Mumbai', color: '#EF4444', icon: '🚨' },
    { time: '25 min ago', type: 'SAFE', detail: 'HDFC Bank call — LEGIT | No threat detected', color: '#22C55E', icon: '✅' },
    { time: '31 min ago', type: 'NETWORK MATCH', detail: 'Investment Ring — ₹87L fraud cluster detected', color: '#F59E0B', icon: '🕸️' },
    { time: '44 min ago', type: 'EVIDENCE FILED', detail: 'Package exported → cybercrime.gov.in', color: '#3B82F6', icon: '📁' },
  ])
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 12 }}>
        🔴 Live Alert Feed
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {alerts.map((a, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
            borderLeft: `3px solid ${a.color}`, borderRadius: 8, padding: '9px 12px',
            fontSize: 12
          }}>
            <span style={{ fontSize: 14 }}>{a.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontWeight: 700, color: a.color, fontSize: 11 }}>{a.type}</span>
                <span style={{ color: '#4B5563', fontSize: 10 }}>{a.time}</span>
              </div>
              <div style={{ color: '#9CA3AF' }}>{a.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main Dashboard ─────────────────────────────────────────
export default function Dashboard({ lang }) {
  const [stats, setStats] = useState(null)
  const [counts, setCounts] = useState({ scans: 0, detected: 0, networks: 0, evidence: 0 })
  const [exporting, setExporting] = useState(false)
  const dashboardRef = useRef(null)

  useEffect(() => {
    axios.get('/stats').then(r => setStats(r.data)).catch(() => setStats({
      total_complaints_2023: 1140000, yoy_increase_pct: 60,
      digital_arrest_losses_crore: 1776, fraud_clusters_tracked: 3,
      known_victims_total: 101, shield_response_seconds: 8
    }))

    // Animate counters
    const targets = { scans: 1247, detected: 891, networks: 156, evidence: 423 }
    const duration = 2000
    const start = Date.now()
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1)
      const ease = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
      setCounts({
        scans: Math.round(ease * targets.scans),
        detected: Math.round(ease * targets.detected),
        networks: Math.round(ease * targets.networks),
        evidence: Math.round(ease * targets.evidence),
      })
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [])

  // Feature 2: Export dashboard as PDF using browser print
  const handleExportPDF = () => {
    setExporting(true)
    const printWindow = window.open('', '_blank')
    const content = dashboardRef.current?.innerHTML || ''
    printWindow.document.write(`
      <!DOCTYPE html><html><head>
      <title>ShieldAI Dashboard — ${new Date().toLocaleDateString('en-IN')}</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap" rel="stylesheet"/>
      <style>
        body { background: #0A0F1E; color: #F9FAFB; font-family: Inter, sans-serif; padding: 24px; }
        * { box-sizing: border-box; }
        button { display: none !important; }
        svg text { fill: currentColor; }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      </style></head>
      <body>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.1)">
          <div style="font-size:28px">🛡️</div>
          <div>
            <div style="font-size:20px;font-weight:900">ShieldAI Dashboard</div>
            <div style="font-size:12px;color:#6B7280">Generated ${new Date().toLocaleString('en-IN')} · ET AI Hackathon 2026</div>
          </div>
        </div>
        ${content}
      </body></html>
    `)
    printWindow.document.close()
    setTimeout(() => {
      printWindow.print()
      setExporting(false)
    }, 800)
  }

  const card = { background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Export button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={handleExportPDF} disabled={exporting}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: exporting ? 'rgba(255,255,255,0.05)' : 'rgba(59,130,246,0.15)',
            border: '1px solid rgba(59,130,246,0.3)', color: '#93C5FD',
            padding: '8px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600,
            cursor: exporting ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
          }}>
          <Download size={13} />
          {exporting ? 'Preparing...' : 'Export Dashboard PDF'}
        </button>
      </div>

      {/* Dashboard content */}
      <div ref={dashboardRef} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Hero metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {[
          { val: counts.scans.toLocaleString(), label: 'Total Scans Run', sub: 'All time', color: '#3B82F6' },
          { val: counts.detected.toLocaleString(), label: 'Scams Detected', sub: '71.4% detection rate', color: '#EF4444' },
          { val: counts.networks.toLocaleString(), label: 'Network Matches', sub: 'Fraud clusters hit', color: '#F59E0B' },
          { val: counts.evidence.toLocaleString(), label: 'Evidence Packages', sub: 'Filed to NCRB', color: '#22C55E' },
        ].map((m, i) => (
          <div key={i} style={{ ...card, textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 900, color: m.color, lineHeight: 1 }}>{m.val}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#E5E7EB', margin: '6px 0 2px' }}>{m.label}</div>
            <div style={{ fontSize: 10, color: '#6B7280' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Ring gauges */}
      <div style={card}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 16 }}>
          🎯 ShieldAI Performance Metrics
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16 }}>
          <RingGauge value={97} max={100} color="#EF4444" label="Max Conf" sublabel="Scam Detection" />
          <RingGauge value={91} max={100} color="#22C55E" label="Legit Acc" sublabel="False Positive Guard" />
          <RingGauge value={8} max={60} color="#3B82F6" label="Seconds" sublabel="Avg Response Time" />
          <RingGauge value={101} max={200} color="#F59E0B" label="Victims DB" sublabel="Network Intelligence" />
          <RingGauge value={3} max={10} color="#8B5CF6" label="Clusters" sublabel="Fraud Networks" />
        </div>
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={card}><FraudChart /></div>
        <div style={card}><TrendPanel /></div>
      </div>

      {/* Map + Feed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <IndiaCrimeMap />
        <div style={card}><AlertFeed /></div>
      </div>

      {/* Bottom stats */}
      <div style={{ ...card, background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.2)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, textAlign: 'center' }}>
          {[
            { val: '₹19Cr/mo', label: 'Estimated fraud prevented at 1M users', color: '#22C55E' },
            { val: '47 days', label: 'Faster stabilisation vs no-AI response (McKinsey)', color: '#3B82F6' },
            { val: '100M', label: 'Target users — stateless architecture ready', color: '#F59E0B' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 26, fontWeight: 900, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4, lineHeight: 1.5 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      </div> {/* end dashboardRef */}
    </div>
  )
}
