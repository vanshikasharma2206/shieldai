import { useState, useRef } from 'react'
import { Mic, MicOff, Square } from 'lucide-react'

export default function VoiceInput({ onTranscript, lang }) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [supported] = useState(() => 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
  const recognitionRef = useRef(null)

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'ta' ? 'ta-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN'

    recognition.onstart = () => setListening(true)

    recognition.onresult = (e) => {
      let final = ''
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) final += t
        else interim += t
      }
      setTranscript(prev => prev + final)
      if (final) onTranscript(prev => prev + final)
    }

    recognition.onerror = () => {
      setListening(false)
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  if (!supported) return null

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button
        onClick={listening ? stopListening : startListening}
        title={listening ? 'Stop recording' : 'Start voice input'}
        style={{
          width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: listening ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.15)',
          border: `1px solid ${listening ? 'rgba(239,68,68,0.5)' : 'rgba(59,130,246,0.3)'}`,
          transition: 'all 0.2s',
          animation: listening ? 'pulse 1.5s infinite' : 'none',
        }}
      >
        {listening
          ? <Square size={14} color="#EF4444" fill="#EF4444" />
          : <Mic size={14} color="#3B82F6" />
        }
      </button>
      {listening && (
        <span style={{
          fontSize: 11, color: '#EF4444', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 4
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%', background: '#EF4444',
            animation: 'pulse 1s infinite', display: 'inline-block'
          }} />
          {lang === 'hi' ? 'सुन रहा है...' : lang === 'ta' ? 'கேட்கிறது...' : 'Listening...'}
        </span>
      )}
    </div>
  )
}
