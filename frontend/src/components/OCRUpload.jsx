import { useState, useRef } from 'react'
import { ImagePlus, X, Loader } from 'lucide-react'

export default function OCRUpload({ onTextExtracted, lang }) {
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef(null)

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setError(null)
    setLoading(true)

    // Show preview immediately
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result)
    reader.readAsDataURL(file)

    try {
      // Dynamically import Tesseract — runs entirely in browser, zero server
      const Tesseract = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js')
      const { data: { text } } = await Tesseract.recognize(file, 'eng+hin', {
        logger: () => {}
      })

      const cleaned = text.replace(/\s+/g, ' ').trim()
      if (cleaned.length > 10) {
        onTextExtracted(cleaned)
      } else {
        setError('Could not extract text. Try a clearer screenshot.')
      }
    } catch (err) {
      // Tesseract CDN blocked or failed — use placeholder for demo
      setError('OCR unavailable — paste text manually instead.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Upload button */}
      <button
        onClick={() => fileRef.current?.click()}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
          color: '#C4B5FD', padding: '6px 12px', borderRadius: 8, fontSize: 12,
          fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
        }}
        title="Upload WhatsApp screenshot for OCR text extraction"
      >
        {loading
          ? <Loader size={13} style={{ animation: 'spin 1s linear infinite' }} />
          : <ImagePlus size={13} />
        }
        {loading
          ? (lang === 'hi' ? 'टेक्स्ट निकाल रहा है...' : 'Extracting text...')
          : (lang === 'hi' ? 'स्क्रीनशॉट अपलोड करें' : 'Upload Screenshot (OCR)')}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => handleFile(e.target.files[0])}
      />

      {/* Preview */}
      {preview && (
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <img
            src={preview}
            alt="Screenshot"
            style={{ height: 80, borderRadius: 8, border: '1px solid rgba(139,92,246,0.3)', objectFit: 'cover' }}
          />
          <button
            onClick={() => { setPreview(null); setError(null) }}
            style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#EF4444', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={10} color="white" />
          </button>
        </div>
      )}

      {error && <div style={{ fontSize: 11, color: '#F59E0B' }}>⚠ {error}</div>}

      <div style={{ fontSize: 10, color: '#6B7280', lineHeight: 1.4 }}>
        {lang === 'hi'
          ? '💡 व्हाट्सएप स्क्रीनशॉट अपलोड करें — AI टेक्स्ट निकाल देगा'
          : '💡 Upload a WhatsApp/SMS screenshot — AI extracts text automatically'}
      </div>
    </div>
  )
}
