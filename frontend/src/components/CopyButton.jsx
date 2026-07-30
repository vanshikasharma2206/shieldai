import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export default function CopyButton({ text, label = 'Copy', size = 'sm' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const sizes = {
    sm: { fontSize: 10, padding: '3px 8px', iconSize: 11 },
    md: { fontSize: 12, padding: '5px 10px', iconSize: 13 },
  }
  const s = sizes[size] || sizes.sm

  return (
    <button
      onClick={handleCopy}
      title={`Copy ${text}`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        background: copied ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.05)',
        border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.1)'}`,
        color: copied ? '#22C55E' : '#9CA3AF',
        padding: s.padding, borderRadius: 6,
        fontSize: s.fontSize, fontWeight: 600, cursor: 'pointer',
        transition: 'all 0.2s', fontFamily: 'monospace',
      }}
    >
      {copied ? <Check size={s.iconSize} /> : <Copy size={s.iconSize} />}
      {copied ? 'Copied!' : text}
    </button>
  )
}
