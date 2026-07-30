import { Shield, Phone, Sun, Moon } from 'lucide-react'

export default function Header({ lang, setLang, theme, setTheme }) {
  return (
    <header className="border-b border-white/10 bg-navy/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-electric/20 border border-electric/40 rounded-lg flex items-center justify-center">
            <Shield size={20} className="text-electric" />
          </div>
          <div>
            <div className="font-bold text-lg text-white leading-tight">ShieldAI</div>
            <div className="text-xs text-gray-500 leading-tight hidden sm:block">India's Digital Fraud Defense Network</div>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Helpline */}
          <a
            href="tel:1930"
            className="flex items-center gap-2 bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200"
          >
            <Phone size={14} />
            <span className="hidden sm:inline">1930</span>
          </a>

          {/* Feature 9: Dark/Light toggle */}
          <button
            onClick={() => setTheme && setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all"
            title="Toggle dark/light mode"
          >
            {theme === 'dark'
              ? <Sun size={14} className="text-yellow-400" />
              : <Moon size={14} className="text-blue-400" />
            }
          </button>

          {/* 4-language toggle */}
          <div className="flex bg-navy border border-white/10 rounded-lg overflow-hidden">
            {[
              { code: 'en', label: 'EN' },
              { code: 'hi', label: 'हिं' },
              { code: 'ta', label: 'தமி' },
              { code: 'bn', label: 'বাং' },
            ].map(l => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${lang === l.code ? 'bg-electric text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
