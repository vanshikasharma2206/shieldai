import { useState, useEffect, useRef } from 'react'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import FullScan from './pages/FullScan'
import ScamCheck from './pages/ScamCheck'
import NetworkAnalysis from './pages/NetworkAnalysis'
import CurrencyScanner from './pages/CurrencyScanner'
import Dashboard from './pages/Dashboard'
import CitizenChat from './pages/CitizenChat'
import LawEnforcement from './pages/LawEnforcement'
import DeepfakeVoice from './pages/DeepfakeVoice'
import ScamSimulator from './pages/ScamSimulator'
import MultiChannel from './pages/MultiChannel'
import PushAlerts from './components/PushAlerts'
import ErrorBoundary from './components/ErrorBoundary'
import SplashScreen from './components/SplashScreen'

const TABS = [
  { id: 'full',       label: '⭐ Full Scan',     labelHi: '⭐ पूर्ण स्कैन',   short: '⭐' },
  { id: 'simulator',  label: '🎭 Simulator',      labelHi: '🎭 सिमुलेटर',      short: '🎭' },
  { id: 'chat',       label: '💬 Chat',           labelHi: '💬 चैट',            short: '💬' },
  { id: 'channels',   label: '📡 Channels',       labelHi: '📡 चैनल',           short: '📡' },
  { id: 'scam',       label: '📞 Scam',           labelHi: '📞 घोटाला',         short: '📞' },
  { id: 'network',    label: '🕸️ Network',         labelHi: '🕸️ नेटवर्क',        short: '🕸️' },
  { id: 'currency',   label: '💵 Currency',        labelHi: '💵 मुद्रा',          short: '💵' },
  { id: 'deepfake',   label: '🎙️ Voice AI',        labelHi: '🎙️ वॉयस',           short: '🎙️' },
  { id: 'dashboard',  label: '📊 Dashboard',       labelHi: '📊 डैशबोर्ड',       short: '📊' },
  { id: 'law',        label: '👮 Law Intel',       labelHi: '👮 कानून',           short: '👮' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('full')
  const [lang, setLang] = useState('en')
  const [theme, setTheme] = useState('dark')
  const tabBarRef = useRef(null)

  // Bug 4: Splash only on first visit — skip on return
  const [showSplash] = useState(() => {
    const seen = localStorage.getItem('shieldai_seen')
    if (!seen) {
      localStorage.setItem('shieldai_seen', '1')
      return true
    }
    return false
  })

  useEffect(() => {
    document.body.style.background = theme === 'dark' ? '#0A0F1E' : '#F1F5F9'
    document.body.style.color = theme === 'dark' ? '#F9FAFB' : '#0F172A'
  }, [theme])

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  // Feature 3: Keyboard shortcuts — 1-9 switch tabs, Ctrl+D demo mode
  useEffect(() => {
    const handler = (e) => {
      // Don't fire when typing in inputs
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return

      // 1-9 to switch tabs
      if (e.key >= '1' && e.key <= '9' && !e.ctrlKey && !e.metaKey) {
        const idx = parseInt(e.key) - 1
        if (TABS[idx]) setActiveTab(TABS[idx].id)
      }

      // Ctrl+D — jump to Full Scan demo
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault()
        setActiveTab('full')
      }

      // Ctrl+Shift+D — toggle dashboard
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault()
        setActiveTab('dashboard')
      }

      // Arrow keys to switch tabs
      if (e.key === 'ArrowRight' && e.altKey) {
        setActiveTab(prev => {
          const idx = TABS.findIndex(t => t.id === prev)
          return TABS[(idx + 1) % TABS.length].id
        })
      }
      if (e.key === 'ArrowLeft' && e.altKey) {
        setActiveTab(prev => {
          const idx = TABS.findIndex(t => t.id === prev)
          return TABS[(idx - 1 + TABS.length) % TABS.length].id
        })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Bug 2: Scroll active tab into view when it changes
  useEffect(() => {
    const bar = tabBarRef.current
    if (!bar) return
    const activeBtn = bar.querySelector('[data-active="true"]')
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }, [activeTab])

  return (
    <ErrorBoundary>
      {showSplash && <SplashScreen onDone={() => {}} />}
      <div className="min-h-screen" style={{ background: theme === 'dark' ? '#0A0F1E' : '#F1F5F9' }}>
        <Header lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
        <StatsBar />

        {/* Bug 2: Tab navigation — scrollable with gradient fade indicators */}
        <div className="border-b border-white/10 bg-navy/60 backdrop-blur-sm sticky top-[61px] z-40">
          <div className="max-w-7xl mx-auto relative">
            {/* Left fade */}
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0, width: 24, zIndex: 1,
              background: 'linear-gradient(to right, rgba(10,15,30,0.9), transparent)',
              pointerEvents: 'none',
            }} />
            {/* Right fade */}
            <div style={{
              position: 'absolute', right: 0, top: 0, bottom: 0, width: 24, zIndex: 1,
              background: 'linear-gradient(to left, rgba(10,15,30,0.9), transparent)',
              pointerEvents: 'none',
            }} />

            {/* Scrollable tab row */}
            <div
              ref={tabBarRef}
              style={{
                display: 'flex', gap: 2, padding: '6px 16px',
                overflowX: 'auto', scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  data-active={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  title={`${lang === 'hi' ? tab.labelHi : tab.label} (press ${idx + 1})`}
                  style={{
                    flexShrink: 0,
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: 'none',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap',
                    background: activeTab === tab.id ? '#3B82F6' : 'transparent',
                    color: activeTab === tab.id ? 'white' : '#9CA3AF',
                  }}
                  onMouseEnter={e => {
                    if (activeTab !== tab.id) e.target.style.color = 'white'
                  }}
                  onMouseLeave={e => {
                    if (activeTab !== tab.id) e.target.style.color = '#9CA3AF'
                  }}
                >
                  {lang === 'hi' ? tab.labelHi : tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Keyboard shortcut hint — shows briefly on first load */}
        <div style={{
          position: 'fixed', bottom: 16, left: 16, zIndex: 100,
          background: 'rgba(17,24,39,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 8, padding: '6px 12px', fontSize: 10, color: '#6B7280',
          pointerEvents: 'none',
          animation: 'fadeIn 0.3s ease 2s both, fadeOut 0.3s ease 6s both',
        }}>
          💡 Press 1-9 to switch tabs · Alt+← → to navigate · Ctrl+D for demo
        </div>

        {/* Page content */}
        <main className="max-w-7xl mx-auto px-4 py-6">
          {activeTab === 'full'       && <FullScan lang={lang} />}
          {activeTab === 'simulator'  && <ScamSimulator lang={lang} />}
          {activeTab === 'chat'       && <CitizenChat lang={lang} />}
          {activeTab === 'channels'   && <MultiChannel lang={lang} />}
          {activeTab === 'scam'       && <ScamCheck lang={lang} />}
          {activeTab === 'network'    && <NetworkAnalysis lang={lang} />}
          {activeTab === 'currency'   && <CurrencyScanner lang={lang} />}
          {activeTab === 'deepfake'   && <DeepfakeVoice lang={lang} />}
          {activeTab === 'dashboard'  && <Dashboard lang={lang} />}
          {activeTab === 'law'        && <LawEnforcement lang={lang} />}
        </main>

        <PushAlerts lang={lang} />

        <footer className="border-t border-white/5 mt-12 py-6">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
            <div>ShieldAI v4.0 — ET AI Hackathon 2026 | PS6: Digital Public Safety</div>
            <div className="flex items-center gap-4">
              <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-electric transition-colors">cybercrime.gov.in</a>
              <a href="tel:1930" className="hover:text-danger transition-colors font-semibold">Helpline: 1930</a>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
