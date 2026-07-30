import { useState } from 'react'
import { ExternalLink, MessageCircle, Phone, Send, Check } from 'lucide-react'

const DEMO_CONVERSATION = [
  { from: 'user', text: 'I just got a call from someone saying they are from CBI and I am under digital arrest. They want ₹50,000.' },
  { from: 'bot', text: null, typing: true, delay: 1200 },
  {
    from: 'bot',
    verdict: 'SCAM',
    severity: 'CRITICAL',
    text: '🚨 *SCAM DETECTED — Digital Arrest Scam*\n\nConfidence: 97%\n\n*DO THIS RIGHT NOW:*\n1. Hang up immediately\n2. Do NOT transfer any money\n3. CBI NEVER arrests people over phone calls\n\n📋 Report: https://cybercrime.gov.in\n📞 Helpline: *1930*',
    delay: 2800,
  },
  { from: 'user', text: 'They said if I don\'t pay they will send police to my home', delay: 4500 },
  {
    from: 'bot',
    text: '⚠ This is a classic *pressure tactic* used in digital arrest scams. Real police do not call and demand money.\n\n*Your number:* 9876543210 — *already flagged* in our fraud database. 47 other victims from same network.\n\nBlock this number immediately.',
    delay: 6000,
  },
]

const CHANNELS = [
  {
    name: 'WhatsApp Bot',
    icon: '💬',
    number: '+91 9167992222',
    desc: 'Forward any suspicious message to this number for instant AI analysis',
    color: '#22C55E',
    cta: 'Open WhatsApp',
    link: 'https://wa.me/919167992222?text=I%20received%20a%20suspicious%20call%20and%20want%20to%20verify%20if%20it%20is%20a%20scam',
    status: 'LIVE DEMO',
  },
  {
    name: 'IVR Helpline',
    icon: '📞',
    number: '1930',
    desc: 'National Cyber Crime Helpline — available 24/7 in 12 regional languages',
    color: '#EF4444',
    cta: 'Call 1930',
    link: 'tel:1930',
    status: 'OFFICIAL',
  },
  {
    name: 'SMS Shortcode',
    icon: '📱',
    number: 'SMS "SCAM" to 14422',
    desc: 'Text any suspicious UPI ID or phone number to receive instant risk assessment',
    color: '#3B82F6',
    cta: 'Send SMS',
    link: 'sms:14422?body=SCAM',
    status: 'COMING SOON',
  },
  {
    name: 'Telegram Bot',
    icon: '✈️',
    number: '@ShieldAI_Bot',
    desc: 'Telegram channel for real-time scam alerts and fraud network updates',
    color: '#0EA5E9',
    cta: 'Open Telegram',
    link: 'https://t.me/ShieldAI_Bot',
    status: 'COMING SOON',
  },
]

function WAChatDemo({ lang }) {
  const [messages, setMessages] = useState([])
  const [started, setStarted] = useState(false)
  const [input, setInput] = useState('')

  const runDemo = () => {
    setStarted(true)
    setMessages([])
    DEMO_CONVERSATION.forEach((msg, i) => {
      const delay = msg.delay || i * 1000
      setTimeout(() => {
        if (!msg.typing) {
          setMessages(prev => [...prev.filter(m => !m.typing), msg])
        } else {
          setMessages(prev => [...prev, msg])
        }
      }, delay)
    })
  }

  const sendMessage = () => {
    if (!input.trim()) return
    setMessages(prev => [...prev, { from: 'user', text: input }])
    setInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, {
        from: 'bot',
        text: '🛡️ ShieldAI is analyzing your message...\n\nFor full analysis, visit the Scam Check tab or call 1930.',
      }])
    }, 1200)
  }

  return (
    <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, overflow: 'hidden', maxWidth: 420 }}>
      {/* WA Header */}
      <div style={{ background: '#1a2235', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(34,197,94,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🛡️</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>ShieldAI Bot</div>
          <div style={{ fontSize: 11, color: '#22C55E' }}>● Online · 24/7 fraud protection</div>
        </div>
        <div style={{ fontSize: 11, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#22C55E', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>WhatsApp</div>
      </div>

      {/* Chat area */}
      <div style={{ padding: 14, minHeight: 280, maxHeight: 320, overflowY: 'auto', background: 'rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>💬</div>
            <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>
              Forward any suspicious message to ShieldAI on WhatsApp for instant AI analysis
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.typing ? (
              <div style={{ background: '#1a2235', borderRadius: '12px 12px 12px 0', padding: '10px 14px', maxWidth: '80%' }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#3B82F6', animation: `pulse ${1+i*0.15}s infinite` }} />
                  ))}
                </div>
              </div>
            ) : (
              <div style={{
                background: msg.from === 'user' ? '#1D4ED8' : msg.verdict === 'SCAM' ? 'rgba(239,68,68,0.15)' : '#1a2235',
                border: msg.verdict === 'SCAM' ? '1px solid rgba(239,68,68,0.3)' : 'none',
                borderRadius: msg.from === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                padding: '10px 14px', maxWidth: '82%',
                fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-line',
              }}>
                {msg.text}
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 4, textAlign: 'right' }}>
                  {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: '10px 12px', background: '#1a2235', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message or paste suspicious text..."
          style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '8px 14px', color: '#F9FAFB', fontSize: 12, outline: 'none' }}
        />
        <button onClick={sendMessage} style={{ width: 34, height: 34, borderRadius: '50%', background: '#22C55E', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Send size={14} color="white" />
        </button>
      </div>

      {/* Demo button */}
      {!started && (
        <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
          <button onClick={runDemo} style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#22C55E', padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            ▶ Run Demo Conversation
          </button>
        </div>
      )}
    </div>
  )
}

export default function MultiChannel({ lang }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#22C55E', marginBottom: 8 }}>
          📡 Multi-Channel Citizen Reach
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>ShieldAI on Every Channel</div>
        <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>
          Fraud happens on phone calls, WhatsApp, SMS, and Telegram.
          ShieldAI meets citizens where they are — not just in an app.
        </div>
      </div>

      {/* Channel cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
        {CHANNELS.map(ch => (
          <div key={ch.name} style={{ background: '#1a2235', border: `1px solid ${ch.color}25`, borderRadius: 14, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 22 }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{ch.name}</div>
                  <div style={{ fontSize: 11, color: ch.color, fontWeight: 700, fontFamily: 'monospace' }}>{ch.number}</div>
                </div>
              </div>
              <span style={{
                fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 99,
                background: ch.status === 'LIVE DEMO' ? 'rgba(34,197,94,0.15)' : ch.status === 'OFFICIAL' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)',
                color: ch.status === 'LIVE DEMO' ? '#22C55E' : ch.status === 'OFFICIAL' ? '#EF4444' : '#6B7280',
                border: `1px solid ${ch.status === 'LIVE DEMO' ? 'rgba(34,197,94,0.3)' : ch.status === 'OFFICIAL' ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.1)'}`,
              }}>
                {ch.status}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#9CA3AF', lineHeight: 1.5, marginBottom: 12 }}>{ch.desc}</div>
            <a href={ch.link} target={ch.link.startsWith('http') ? '_blank' : '_self'} rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${ch.color}15`, border: `1px solid ${ch.color}35`, color: ch.color, padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.2s' }}>
              <ExternalLink size={12} /> {ch.cta}
            </a>
          </div>
        ))}
      </div>

      {/* WhatsApp demo */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: '#E5E7EB' }}>
            💬 Live WhatsApp Bot Demo
          </div>
          <WAChatDemo lang={lang} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 12 }}>Scalability Path</div>
            {[
              { label: 'Phase 1 (Now)', detail: 'Web app + standalone demo + WhatsApp mock', color: '#22C55E' },
              { label: 'Phase 2 (3mo)', detail: 'WhatsApp Business API via Meta · 500M WhatsApp users reachable', color: '#3B82F6' },
              { label: 'Phase 3 (6mo)', detail: 'IVR integration with 1930 helpline · 12 regional languages', color: '#8B5CF6' },
              { label: 'Phase 4 (12mo)', detail: 'Telecom provider integration · Flag numbers before call connects', color: '#F59E0B' },
            ].map(s => (
              <div key={s.label} style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.label}</div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2, lineHeight: 1.4 }}>{s.detail}</div>
              </div>
            ))}
          </div>
          <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#22C55E', marginBottom: 6 }}>Impact at Scale</div>
            <div style={{ fontSize: 12, color: '#E5E7EB', lineHeight: 1.6 }}>
              500M WhatsApp users in India. If just <strong>0.1%</strong> forward one suspicious message per month —
              that's <strong>500,000 scam attempts analyzed</strong> every month.
              At ₹50,000 avg loss prevented per detection: <strong>₹2,500 crore protected annually.</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
