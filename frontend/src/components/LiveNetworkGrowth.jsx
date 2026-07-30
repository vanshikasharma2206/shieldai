import { useState, useEffect, useRef } from 'react'

const INITIAL_VICTIMS = 47
const BASE_NODES = [
  { id: 'sc1', type: 'scammer', risk: 0.97, label: 'Primary Scammer', x: 50, y: 20 },
  { id: 'sc2', type: 'scammer', risk: 0.91, label: 'Co-conspirator', x: 75, y: 25 },
  { id: 'mu1', type: 'mule', risk: 0.82, label: 'Mule Account #1', x: 30, y: 55 },
  { id: 'mu2', type: 'mule', risk: 0.76, label: 'Mule Account #2', x: 70, y: 55 },
]

const VICTIM_POSITIONS = [
  { x: 15, y: 35 }, { x: 25, y: 70 }, { x: 45, y: 80 },
  { x: 60, y: 75 }, { x: 80, y: 65 }, { x: 85, y: 40 },
  { x: 10, y: 55 }, { x: 40, y: 15 }, { x: 65, y: 10 },
]

const TYPE_COLORS = {
  scammer: '#EF4444',
  mule: '#F59E0B',
  victim: '#3B82F6',
}

export default function LiveNetworkGrowth() {
  const [victimCount, setVictimCount] = useState(INITIAL_VICTIMS)
  const [newVictimFlash, setNewVictimFlash] = useState(false)
  const [lostAmount, setLostAmount] = useState(12400000)
  const [isLive, setIsLive] = useState(true)
  const [visibleVictims, setVisibleVictims] = useState(
    VICTIM_POSITIONS.slice(0, 7).map((pos, i) => ({
      id: `v${i}`, type: 'victim', risk: 0, label: `Victim`, ...pos, new: false
    }))
  )
  const intervalRef = useRef(null)
  const victimIndexRef = useRef(7)

  useEffect(() => {
    if (!isLive) { clearInterval(intervalRef.current); return }

    intervalRef.current = setInterval(() => {
      const newAmount = Math.floor(Math.random() * 80000) + 30000
      setVictimCount(prev => prev + 1)
      setLostAmount(prev => prev + newAmount)
      setNewVictimFlash(true)
      setTimeout(() => setNewVictimFlash(false), 2000)

      const posIdx = victimIndexRef.current % VICTIM_POSITIONS.length
      const pos = VICTIM_POSITIONS[posIdx]
      victimIndexRef.current++

      setVisibleVictims(prev => [
        ...prev.slice(-8),
        { id: `v${Date.now()}`, type: 'victim', risk: 0, label: 'New Victim', ...pos, new: true }
      ])

      setTimeout(() => {
        setVisibleVictims(prev =>
          prev.map(v => v.new ? { ...v, new: false } : v)
        )
      }, 2000)
    }, 8000)

    return () => clearInterval(intervalRef.current)
  }, [isLive])

  const allNodes = [...BASE_NODES, ...visibleVictims]

  const formatAmount = (n) => {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
    return `₹${n.toLocaleString('en-IN')}`
  }

  return (
    <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#EF4444', marginBottom: 4 }}>
            🔴 LIVE — Operation CBI Ghost
          </div>
          <div style={{ fontSize: 13, color: '#9CA3AF' }}>Real-time fraud network growth</div>
        </div>
        <button
          onClick={() => setIsLive(p => !p)}
          style={{
            padding: '5px 12px', borderRadius: 7, border: 'none', fontSize: 11, fontWeight: 700, cursor: 'pointer',
            background: isLive ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
            color: isLive ? '#EF4444' : '#22C55E',
            border: `1px solid ${isLive ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
          }}
        >
          {isLive ? '⏸ Pause' : '▶ Resume'}
        </button>
      </div>

      {/* Live counters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Victims', value: victimCount, color: '#EF4444', flash: newVictimFlash },
          { label: 'Fraud Amount', value: formatAmount(lostAmount), color: '#F59E0B', flash: newVictimFlash },
          { label: 'Active Since', value: 'Mar 2024', color: '#9CA3AF', flash: false },
        ].map(s => (
          <div key={s.label} style={{
            background: s.flash ? `${s.color}15` : 'rgba(255,255,255,0.03)',
            border: `1px solid ${s.flash ? s.color + '40' : 'rgba(255,255,255,0.06)'}`,
            borderRadius: 10, padding: '10px 12px', textAlign: 'center',
            transition: 'all 0.4s ease',
          }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: s.color, fontVariantNumeric: 'tabular-nums' }}>
              {s.value}
            </div>
            <div style={{ fontSize: 10, color: '#6B7280', marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* New victim alert flash */}
      {newVictimFlash && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: 8, padding: '8px 14px', marginBottom: 12,
          fontSize: 12, color: '#EF4444', fontWeight: 700,
          display: 'flex', alignItems: 'center', gap: 8,
          animation: 'fadeIn 0.3s ease',
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />
          🚨 NEW VICTIM ADDED — {new Date().toLocaleTimeString('en-IN')}
        </div>
      )}

      {/* SVG Network Graph */}
      <svg
        viewBox="0 0 100 90"
        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}
      >
        {/* Edges from scammers to victims */}
        {visibleVictims.map(v => (
          <g key={`e-${v.id}`}>
            <line
              x1={BASE_NODES[0].x} y1={BASE_NODES[0].y}
              x2={v.x} y2={v.y}
              stroke={v.new ? '#EF4444' : 'rgba(59,130,246,0.25)'}
              strokeWidth={v.new ? 0.6 : 0.3}
              strokeDasharray="1,1"
            />
          </g>
        ))}

        {/* Edges from victims to mules */}
        {visibleVictims.map((v, i) => (
          <line key={`em-${v.id}`}
            x1={v.x} y1={v.y}
            x2={BASE_NODES[2 + (i % 2)].x} y2={BASE_NODES[2 + (i % 2)].y}
            stroke="rgba(245,158,11,0.2)" strokeWidth="0.3"
          />
        ))}

        {/* Mule → Scammer edges */}
        {BASE_NODES.slice(2).map((mule, i) => (
          <line key={`ms-${i}`}
            x1={mule.x} y1={mule.y}
            x2={BASE_NODES[0].x} y2={BASE_NODES[0].y}
            stroke="rgba(239,68,68,0.3)" strokeWidth="0.5"
          />
        ))}

        {/* Victim nodes */}
        {visibleVictims.map(v => (
          <g key={v.id}>
            {v.new && (
              <circle cx={v.x} cy={v.y} r="5" fill="none" stroke="#EF4444" strokeWidth="0.5">
                <animate attributeName="r" from="3" to="10" dur="1.5s" repeatCount="2" />
                <animate attributeName="opacity" from="0.8" to="0" dur="1.5s" repeatCount="2" />
              </circle>
            )}
            <circle
              cx={v.x} cy={v.y} r="2.5"
              fill={v.new ? '#EF4444' : '#3B82F6'}
              stroke={v.new ? '#FCA5A5' : '#2563EB'}
              strokeWidth="0.5"
            />
          </g>
        ))}

        {/* Base nodes (scammers + mules) */}
        {BASE_NODES.map(n => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={n.type === 'scammer' ? 4 : 3}
              fill={TYPE_COLORS[n.type]} stroke="white" strokeWidth="0.5" opacity="0.9" />
            <text x={n.x} y={n.y + 7} textAnchor="middle"
              fill="#9CA3AF" fontSize="3" fontFamily="Inter, sans-serif">
              {n.label.split(' ')[0]}
            </text>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        {[
          { color: '#EF4444', label: 'Scammer ◆' },
          { color: '#F59E0B', label: 'Mule ■' },
          { color: '#3B82F6', label: 'Victim ●' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#9CA3AF' }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />
            {l.label}
          </div>
        ))}
        {isLive && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#EF4444', marginLeft: 'auto' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1s infinite' }} />
            Growing in real time
          </div>
        )}
      </div>
    </div>
  )
}
