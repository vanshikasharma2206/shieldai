import { useState, useRef, useEffect } from 'react'
import { Send, Shield, Phone, ExternalLink } from 'lucide-react'

const BOT_NAME = 'ShieldAI'

const QUICK_REPLIES = [
  { label: '📞 I got a suspicious call', value: 'I just received a suspicious phone call and I want to check if it is a scam.' },
  { label: '💬 Got a strange message', value: 'I received a suspicious WhatsApp or SMS message.' },
  { label: '🏦 Fake bank call', value: 'Someone called claiming to be from my bank asking for OTP.' },
  { label: '👮 CBI/Police call', value: 'I got a call from someone claiming to be a CBI or police officer saying I am under arrest.' },
  { label: '💰 Investment offer', value: 'Someone offered me guaranteed high returns on investment.' },
  { label: '📦 Parcel/Customs scam', value: 'I got a call saying my parcel has been intercepted by customs.' },
]

const SCAM_KEYWORDS = {
  cbi: { verdict: 'SCAM', severity: 'CRITICAL', pattern: 'Digital Arrest Scam' },
  arrest: { verdict: 'SCAM', severity: 'CRITICAL', pattern: 'Digital Arrest Scam' },
  customs: { verdict: 'SCAM', severity: 'HIGH', pattern: 'Parcel / Customs Scam' },
  parcel: { verdict: 'SCAM', severity: 'HIGH', pattern: 'Parcel / Customs Scam' },
  otp: { verdict: 'SCAM', severity: 'HIGH', pattern: 'KYC / OTP Fraud' },
  kyc: { verdict: 'SCAM', severity: 'HIGH', pattern: 'KYC / OTP Fraud' },
  investment: { verdict: 'SCAM', severity: 'HIGH', pattern: 'Investment Scam' },
  guaranteed: { verdict: 'SCAM', severity: 'HIGH', pattern: 'Investment Scam' },
  returns: { verdict: 'SCAM', severity: 'MEDIUM', pattern: 'Investment Scam' },
  job: { verdict: 'SUSPICIOUS', severity: 'MEDIUM', pattern: 'Job / WFH Scam' },
  registration: { verdict: 'SUSPICIOUS', severity: 'MEDIUM', pattern: 'Job / WFH Scam' },
  lottery: { verdict: 'SCAM', severity: 'MEDIUM', pattern: 'Lottery / Prize Scam' },
  prize: { verdict: 'SCAM', severity: 'MEDIUM', pattern: 'Lottery / Prize Scam' },
  bank: { verdict: 'SUSPICIOUS', severity: 'MEDIUM', pattern: 'Potential Banking Fraud' },
}

const LANG_STRINGS = {
  en: {
    title: 'ShieldAI Citizen Chat',
    subtitle: 'Your 24/7 fraud protection companion',
    placeholder: 'Describe your suspicious call or message...',
    typing: 'ShieldAI is analyzing',
    quickReplies: 'Quick reports:',
  },
  hi: {
    title: 'ShieldAI नागरिक चैट',
    subtitle: 'आपका 24/7 धोखाधड़ी सुरक्षा साथी',
    placeholder: 'अपनी संदिग्ध कॉल या संदेश का वर्णन करें...',
    typing: 'ShieldAI विश्लेषण कर रहा है',
    quickReplies: 'त्वरित रिपोर्ट:',
  }
}

function analyzeText(text) {
  const lower = text.toLowerCase()
  for (const [keyword, result] of Object.entries(SCAM_KEYWORDS)) {
    if (lower.includes(keyword)) return result
  }
  return null
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }

async function getBotResponse(userText, lang) {
  await delay(900 + Math.random() * 600)
  const analysis = analyzeText(userText)
  const isHindi = lang === 'hi'

  if (!analysis) {
    return {
      type: 'text',
      text: isHindi
        ? 'मैं आपकी बात समझ गया। क्या आप अधिक विवरण दे सकते हैं? जैसे — कॉल करने वाले ने खुद को किससे बताया, और उन्होंने क्या मांगा?'
        : "I understand. Could you share more details? For example — who did the caller claim to be, and what did they ask for?",
    }
  }

  const isScam = analysis.verdict === 'SCAM'
  const isCritical = analysis.severity === 'CRITICAL'

  const responses = {
    en: {
      CRITICAL: {
        text: `🚨 **CRITICAL ALERT** — This is a **${analysis.pattern}**. This is one of India's most dangerous scam types. Stop all contact immediately.`,
        actions: [
          '🔴 Hang up or stop replying RIGHT NOW',
          '🔴 Do NOT share any OTP, Aadhaar, or bank details',
          '🔴 Do NOT transfer any money — no matter what they say',
          '📋 Screenshot everything as evidence',
          '📞 File complaint at cybercrime.gov.in or call 1930',
        ],
        note: 'Remember: CBI, ED, and Police NEVER arrest people over phone calls. This is always a scam.',
      },
      HIGH: {
        text: `⚠️ **HIGH RISK** — This matches the pattern of a **${analysis.pattern}**. You are likely being targeted by fraudsters.`,
        actions: [
          '🔴 Do not share any OTP or personal details',
          '🔴 Do not make any payments',
          '⚠️ Verify by calling the official number directly',
          '📞 Report to 1930 if you have already shared anything',
        ],
        note: 'Legitimate banks and government agencies never demand OTPs or payments over calls.',
      },
      MEDIUM: {
        text: `⚠️ **SUSPICIOUS** — This has characteristics of a **${analysis.pattern}**. Proceed with extreme caution.`,
        actions: [
          '⚠️ Do not make any upfront payments',
          '⚠️ Verify independently before taking any action',
          '⚠️ Never share personal or financial information',
        ],
        note: 'If something feels wrong, trust your instinct. It probably is wrong.',
      },
    },
    hi: {
      CRITICAL: {
        text: `🚨 **गंभीर चेतावनी** — यह **${analysis.pattern}** है। यह भारत के सबसे खतरनाक घोटालों में से एक है। तुरंत सभी संपर्क बंद करें।`,
        actions: [
          '🔴 अभी फ़ोन काटें या जवाब देना बंद करें',
          '🔴 कोई OTP, आधार, या बैंक विवरण साझा न करें',
          '🔴 कोई पैसा ट्रांसफर न करें — चाहे वे कुछ भी कहें',
          '📋 सबूत के लिए स्क्रीनशॉट लें',
          '📞 cybercrime.gov.in पर शिकायत दर्ज करें या 1930 पर कॉल करें',
        ],
        note: 'याद रखें: CBI, ED, और पुलिस कभी फ़ोन पर गिरफ्तारी नहीं करते। यह हमेशा एक घोटाला है।',
      },
      HIGH: {
        text: `⚠️ **उच्च जोखिम** — यह **${analysis.pattern}** के पैटर्न से मेल खाता है।`,
        actions: [
          '🔴 कोई OTP या व्यक्तिगत विवरण साझा न करें',
          '🔴 कोई भुगतान न करें',
          '⚠️ आधिकारिक नंबर पर सीधे कॉल करके सत्यापित करें',
          '📞 यदि आपने कुछ साझा किया है तो 1930 पर रिपोर्ट करें',
        ],
        note: 'वैध बैंक और सरकारी एजेंसियां कभी फ़ोन पर OTP या भुगतान की मांग नहीं करतीं।',
      },
      MEDIUM: {
        text: `⚠️ **संदिग्ध** — यह **${analysis.pattern}** की विशेषताएं दिखाता है।`,
        actions: [
          '⚠️ कोई अग्रिम भुगतान न करें',
          '⚠️ कोई भी कार्रवाई करने से पहले स्वतंत्र रूप से सत्यापित करें',
          '⚠️ व्यक्तिगत या वित्तीय जानकारी साझा न करें',
        ],
        note: 'अगर कुछ गलत लगे तो अपनी सहज ज्ञान पर भरोसा करें।',
      },
    }
  }

  const severity = isCritical ? 'CRITICAL' : analysis.severity === 'HIGH' ? 'HIGH' : 'MEDIUM'
  const resp = responses[isHindi ? 'hi' : 'en'][severity]

  return {
    type: 'alert',
    verdict: analysis.verdict,
    severity: analysis.severity,
    pattern: analysis.pattern,
    ...resp,
  }
}

function Message({ msg, lang }) {
  const isBot = msg.sender === 'bot'
  const isHindi = lang === 'hi'

  if (msg.type === 'typing') {
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>🛡️</div>
        <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px 18px 18px 4px', padding: '10px 14px' }}>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#3B82F6', animation: `bounce 1.2s ${i * 0.2}s infinite` }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!isBot) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
        <div style={{ background: '#1D4ED8', borderRadius: '18px 18px 4px 18px', padding: '10px 14px', maxWidth: '75%', fontSize: 13, lineHeight: 1.5 }}>
          {msg.text}
        </div>
      </div>
    )
  }

  if (msg.type === 'text') {
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>🛡️</div>
        <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px 18px 18px 4px', padding: '10px 14px', maxWidth: '80%', fontSize: 13, lineHeight: 1.6, color: '#E5E7EB' }}>
          {msg.text}
        </div>
      </div>
    )
  }

  if (msg.type === 'alert') {
    const colors = { SCAM: '#EF4444', SUSPICIOUS: '#F59E0B', LEGIT: '#22C55E' }
    const color = colors[msg.verdict] || '#F59E0B'
    const bgColor = msg.verdict === 'SCAM' ? 'rgba(239,68,68,0.06)' : 'rgba(245,158,11,0.06)'
    const borderColor = msg.verdict === 'SCAM' ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'

    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0, marginTop: 4 }}>🛡️</div>
        <div style={{ maxWidth: '85%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Verdict card */}
          <div style={{ background: bgColor, border: `1px solid ${borderColor}`, borderRadius: '18px 18px 18px 4px', padding: '14px 16px' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color, marginBottom: 6, lineHeight: 1.4 }}
              dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>Pattern: {msg.pattern}</div>
          </div>

          {/* Action steps */}
          <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 14px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>
              {isHindi ? 'तुरंत करें:' : 'Do this NOW:'}
            </div>
            {msg.actions.map((action, i) => (
              <div key={i} style={{ fontSize: 12, color: '#E5E7EB', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', lineHeight: 1.5 }}>
                {action}
              </div>
            ))}
          </div>

          {/* Note */}
          {msg.note && (
            <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12, padding: '10px 12px', fontSize: 11, color: '#93C5FD', lineHeight: 1.5 }}>
              💡 {msg.note}
            </div>
          )}

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#1D4ED8', color: 'white', padding: '8px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
              <ExternalLink size={11} /> {isHindi ? 'शिकायत दर्ज करें' : 'File Complaint'}
            </a>
            <a href="tel:1930"
              style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#DC2626', color: 'white', padding: '8px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
              <Phone size={11} /> {isHindi ? '1930 पर कॉल करें' : 'Call 1930'}
            </a>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default function CitizenChat({ lang }) {
  const isHindi = lang === 'hi'
  const strings = LANG_STRINGS[lang] || LANG_STRINGS.en

  const [messages, setMessages] = useState([
    {
      id: 0, sender: 'bot', type: 'text',
      text: isHindi
        ? 'नमस्ते! मैं ShieldAI हूँ — आपका डिजिटल धोखाधड़ी सुरक्षा साथी। 🛡️\n\nमुझे बताएं कि आपको कौन सी संदिग्ध कॉल या संदेश आया। मैं तुरंत बताऊंगा कि यह घोटाला है या नहीं।'
        : "Namaste! I'm ShieldAI — your digital fraud protection companion. 🛡️\n\nTell me about the suspicious call or message you received. I'll instantly tell you if it's a scam and what to do."
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = async (text) => {
    if (!text.trim() || isTyping) return
    const userMsg = { id: Date.now(), sender: 'user', type: 'text', text: text.trim() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    const response = await getBotResponse(text, lang)
    setIsTyping(false)
    setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', ...response }])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)', minHeight: 500, maxWidth: 700, margin: '0 auto' }}>
      {/* Chat header */}
      <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px 14px 0 0', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(59,130,246,0.2)', border: '2px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🛡️</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.title}</div>
          <div style={{ fontSize: 11, color: '#22C55E', display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
            {strings.subtitle}
          </div>
        </div>
        <a href="tel:1930" style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
          <Phone size={12} /> 1930
        </a>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', background: 'rgba(10,15,30,0.6)', border: '1px solid rgba(255,255,255,0.06)', borderTop: 'none', borderBottom: 'none' }}>
        {messages.map(msg => <Message key={msg.id} msg={msg} lang={lang} />)}
        {isTyping && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>🛡️</div>
            <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px 18px 18px 4px', padding: '10px 14px' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#3B82F6', animation: `pulse ${1 + i * 0.15}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '10px 14px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {QUICK_REPLIES.map(qr => (
          <button key={qr.value} onClick={() => sendMessage(qr.value)}
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 99, padding: '5px 10px', fontSize: 11, color: '#9CA3AF', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.color = '#fff' }}
            onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.color = '#9CA3AF' }}>
            {qr.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '0 0 14px 14px', padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
          placeholder={strings.placeholder}
          rows={2}
          style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 12px', color: '#F9FAFB', fontSize: 13, fontFamily: 'inherit', resize: 'none', outline: 'none', lineHeight: 1.5 }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isTyping}
          style={{ width: 40, height: 40, borderRadius: '50%', background: input.trim() && !isTyping ? '#3B82F6' : 'rgba(255,255,255,0.06)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !isTyping ? 'pointer' : 'not-allowed', transition: 'all 0.2s', flexShrink: 0 }}>
          <Send size={16} color={input.trim() && !isTyping ? 'white' : '#4B5563'} />
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
