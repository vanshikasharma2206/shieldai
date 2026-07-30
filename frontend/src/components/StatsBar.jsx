import { useEffect, useState } from 'react'
import axios from 'axios'

const FALLBACK_STATS = {
  total_complaints_2023: 1140000,
  yoy_increase_pct: 60,
  digital_arrest_losses_crore: 1776,
  fraud_clusters_tracked: 3,
  known_victims_total: 101,
  shield_response_seconds: 8
}

function AnimatedNumber({ target, prefix = '', suffix = '', duration = 1500 }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const steps = 60
    const increment = target / steps
    let step = 0
    const timer = setInterval(() => {
      step++
      setCurrent(Math.min(Math.round(increment * step), target))
      if (step >= steps) clearInterval(timer)
    }, duration / steps)
    return () => clearInterval(timer)
  }, [target])

  return <span>{prefix}{current.toLocaleString('en-IN')}{suffix}</span>
}

export default function StatsBar() {
  const [stats, setStats] = useState(FALLBACK_STATS)

  useEffect(() => {
    axios.get('/stats').then(r => setStats(r.data)).catch(() => {})
  }, [])

  const items = [
    { value: stats.total_complaints_2023, label: 'Complaints 2023', suffix: '', color: 'text-danger', prefix: '' },
    { value: stats.yoy_increase_pct, label: 'YoY Increase', suffix: '%', color: 'text-warning', prefix: '+' },
    { value: stats.digital_arrest_losses_crore, label: 'Crore Lost (9mo)', suffix: 'Cr', color: 'text-danger', prefix: '₹' },
    { value: stats.fraud_clusters_tracked, label: 'Fraud Clusters Tracked', suffix: '', color: 'text-electric', prefix: '' },
    { value: stats.known_victims_total, label: 'Known Victims DB', suffix: '+', color: 'text-warning', prefix: '' },
    { value: stats.shield_response_seconds, label: 'Sec ShieldAI Response', suffix: 's', color: 'text-safe', prefix: '' },
  ]

  return (
    <div className="border-b border-white/5 bg-navy-light overflow-x-auto">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex gap-6 min-w-max sm:min-w-0 sm:flex-wrap">
          {items.map(item => (
            <div key={item.label} className="flex items-baseline gap-1.5 flex-shrink-0">
              <span className={`text-sm font-black tabular-nums ${item.color}`}>
                <AnimatedNumber target={item.value} prefix={item.prefix} suffix={item.suffix} />
              </span>
              <span className="text-xs text-gray-500 whitespace-nowrap">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
