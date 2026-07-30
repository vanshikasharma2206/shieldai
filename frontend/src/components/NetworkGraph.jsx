import { useEffect, useRef } from 'react'

export default function NetworkGraph({ data }) {
  const containerRef = useRef(null)
  const networkRef = useRef(null)

  useEffect(() => {
    if (!data || !data.nodes || !containerRef.current) return

    const loadAndRender = async () => {
      const { Network, DataSet } = await import('vis-network/standalone')

      const NODE_COLORS = {
        scammer: { background: '#EF4444', border: '#DC2626', highlight: { background: '#F87171', border: '#EF4444' } },
        mule:    { background: '#F59E0B', border: '#D97706', highlight: { background: '#FCD34D', border: '#F59E0B' } },
        victim:  { background: '#3B82F6', border: '#2563EB', highlight: { background: '#60A5FA', border: '#3B82F6' } },
        unknown: { background: '#6B7280', border: '#4B5563', highlight: { background: '#9CA3AF', border: '#6B7280' } },
      }

      const visNodes = new DataSet(
        data.nodes.map(n => ({
          id: n.id,
          label: n.label || n.id,
          color: NODE_COLORS[n.type] || NODE_COLORS.unknown,
          font: { color: '#FFFFFF', size: 12, face: 'Inter' },
          shape: n.type === 'scammer' ? 'diamond' : n.type === 'victim' ? 'dot' : 'square',
          size: n.type === 'scammer' ? 22 : n.type === 'mule' ? 18 : 14,
          title: `${n.label}\nRisk: ${(n.risk * 100).toFixed(0)}%\nType: ${n.type}`,
        }))
      )

      const visEdges = new DataSet(
        data.edges.map((e, i) => ({
          id: i,
          from: e.from,
          to: e.to,
          label: e.label || '',
          color: {
            color: e.type === 'call' ? '#3B82F6' : '#F59E0B',
            highlight: '#FFFFFF',
            opacity: 0.8,
          },
          font: { color: '#9CA3AF', size: 10, face: 'Inter' },
          arrows: { to: { enabled: true, scaleFactor: 0.6 } },
          dashes: e.type === 'call',
          width: 1.5,
        }))
      )

      const options = {
        nodes: { borderWidth: 2, shadow: { enabled: true, color: 'rgba(0,0,0,0.5)', size: 8 } },
        edges: { smooth: { type: 'curvedCW', roundness: 0.2 } },
        physics: {
          enabled: true,
          barnesHut: { gravitationalConstant: -8000, centralGravity: 0.3, springLength: 120 },
          stabilization: { iterations: 150 }
        },
        interaction: { hover: true, tooltipDelay: 100 },
        background: { color: 'transparent' },
      }

      if (networkRef.current) {
        networkRef.current.destroy()
      }

      networkRef.current = new Network(containerRef.current, { nodes: visNodes, edges: visEdges }, options)
    }

    loadAndRender()

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy()
        networkRef.current = null
      }
    }
  }, [data])

  if (!data || !data.nodes) return null

  return (
    <div>
      <div ref={containerRef} id="fraud-graph" />
      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-3 px-1">
        {[
          { color: 'bg-danger', label: 'Scammer (◆)' },
          { color: 'bg-warning', label: 'Money Mule (■)' },
          { color: 'bg-electric', label: 'Victim (●)' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded-sm ${item.color}`} />
            <span className="text-xs text-gray-400">{item.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 bg-electric border-dashed border-t border-electric" />
          <span className="text-xs text-gray-400">Call</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 bg-warning" />
          <span className="text-xs text-gray-400">Transaction</span>
        </div>
      </div>
    </div>
  )
}
