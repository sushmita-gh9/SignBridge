import { useState, useRef, useCallback } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import AvatarCanvas, { SIGN_LIST, SIGN_EMOJIS } from './components/AvatarCanvas'
import CameraPanel from './components/CameraPanel'
import SubtitleBar from './components/SubtitleBar'
import InputBar from './components/InputBar'

const ASL_GESTURES = Object.fromEntries(SIGN_LIST.map(s => [s, { emoji: SIGN_EMOJIS[s]||'✋' }]))
const SIGN_PHRASES = SIGN_LIST

function Toast({ msg, onClose }) {
  return (
    <div style={{
      position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 999,
      background: 'var(--forest)', color: 'white',
      padding: '0.85rem 1.5rem', borderRadius: 12,
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      fontSize: '0.9rem', fontWeight: 500,
      animation: 'slideIn 0.3s ease',
      display: 'flex', alignItems: 'center', gap: '0.5rem'
    }}>
      ✓ {msg}
    </div>
  )
}

export default function App() {
  const [dark, setDark] = useState(false)
  const [page, setPage] = useState('home')
  const [isActive, setIsActive] = useState(false)
  const [isMicOn, setIsMicOn] = useState(false)
  const [currentGesture, setCurrentGesture] = useState(null)
  const [currentSign, setCurrentSign] = useState(null)
  const [confidence, setConfidence] = useState(0)
  const [subtitleText, setSubtitleText] = useState('')
  const [inputText, setInputText] = useState('')
  const [history, setHistory] = useState([])
  const [toast, setToast] = useState(null)
  const [avatarAnimating, setAvatarAnimating] = useState(false)
  const [emotions, setEmotions] = useState([
    { name: 'Neutral', emoji: '😐', score: 0 },
    { name: 'Happy', emoji: '😊', score: 0 },
    { name: 'Urgent', emoji: '😮', score: 0 },
    { name: 'Calm', emoji: '😌', score: 0 },
  ])

  const recognitionRef = useRef(null)
  const toastTimer = useRef(null)
  const signTimer = useRef(null)

  // Apply dark mode to body
  document.body.className = dark ? 'dark' : ''

  const showToast = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  // Emotion detection from gesture
  const updateEmotions = (sign) => {
    const map = {
      'Hello':     [20, 70, 10, 0],
      'Thank you': [10, 60, 0,  30],
      'Help':      [0,  10, 80, 10],
      'Love':      [5,  75, 5,  15],
      'Yes':       [20, 50, 20, 10],
      'No':        [10, 10, 60, 20],
      'Good':      [10, 75, 5,  10],
      'Sorry':     [30, 5,  30, 35],
    }
    const scores = map[sign] || [60, 15, 10, 15]
    setEmotions(prev => prev.map((e, i) => ({ ...e, score: scores[i] })))
  }

  const handleGestureDetected = useCallback((sign, conf) => {
    setCurrentGesture(sign)
    setConfidence(conf)
    updateEmotions(sign)
    const now = new Date()
    setHistory(h => [...h.slice(-19), {
      sign, text: sign, who: 'you',
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      emoji: ASL_GESTURES[sign]?.emoji || '✋'
    }])
  }, [])

  const handleSend = useCallback(() => {
    const msg = inputText.trim()
    if (!msg) return
    setInputText('')

    // Find matching sign and animate avatar
    const matched = SIGN_PHRASES.find(s => msg.toLowerCase().includes(s.toLowerCase()))
    if (matched) {
      setCurrentSign(matched)
      setAvatarAnimating(a => !a)
      showToast(`Avatar signing: ${matched}`)
    } else {
      showToast('Message sent to avatar')
    }

    // Text to speech
    if (window.speechSynthesis) {
      const utt = new SpeechSynthesisUtterance(msg)
      utt.rate = 0.9; utt.pitch = 1
      window.speechSynthesis.speak(utt)
    }

    const now = new Date()
    setHistory(h => [...h.slice(-19), {
      text: msg, who: 'other',
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
  }, [inputText])

  const handleMic = () => {
    if (isMicOn) {
      recognitionRef.current?.stop()
      setIsMicOn(false)
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { showToast('Speech recognition not supported'); return }
    const rec = new SR()
    rec.continuous = false; rec.interimResults = false; rec.lang = 'en-US'
    rec.onresult = e => {
      const transcript = e.results[0][0].transcript
      setInputText(transcript)
      setIsMicOn(false)
      showToast(`Heard: "${transcript}"`)
    }
    rec.onerror = () => { setIsMicOn(false); showToast('Mic error — check permissions') }
    rec.onend = () => setIsMicOn(false)
    rec.start()
    recognitionRef.current = rec
    setIsMicOn(true)
  }

  // Smart suggestions based on last gesture
  const getSuggestions = () => {
    const last = history.filter(h => h.who === 'you').slice(-1)[0]
    const map = {
      'Hello':     ['How are you?', 'Nice to meet you', 'Good morning'],
      'Thank you': ["You're welcome", 'No problem', 'Anytime'],
      'Help':      ['I need assistance', 'Please call someone', 'Emergency'],
      'Good':      ['Thank you', 'I agree', 'That works'],
    }
    return map[last?.sign] || ['How are you?', 'Please help me', 'Thank you', 'Good morning']
  }

  return (
    <>
      <Navbar dark={dark} setDark={setDark} page={page} setPage={setPage} scrollTo={scrollTo} />

      {/* HOME PAGE */}
      {page === 'home' && <Hero setPage={setPage} scrollTo={scrollTo} />}

      {/* APP PAGE */}
      {page === 'app' && (
        <div style={{
          background: 'var(--bg2)', minHeight: '100vh',
          paddingTop: 'calc(var(--nav-h) + 1.5rem)', paddingBottom: '3rem'
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem' }}>

            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
              <div>
                <div style={{ fontSize:'0.78rem', color:'var(--text3)', marginBottom:4 }}>SignBridge · Communication Interface</div>
                <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:'1.6rem', color:'var(--text)' }}>Real-Time Session</div>
              </div>
              <button
                onClick={() => { setIsActive(a => !a); if (!isActive) showToast('Session started — show your hands!'); else { showToast('Session ended'); setCurrentGesture(null); setSubtitleText('') } }}
                style={{
                  padding:'0.7rem 1.75rem', borderRadius:12, border: isActive ? '1.5px solid var(--border)' : 'none',
                  background: isActive ? 'transparent' : 'var(--forest)',
                  color: isActive ? 'var(--text2)' : 'white',
                  fontFamily:"'DM Sans',sans-serif", fontSize:'0.95rem', fontWeight:500,
                  cursor:'pointer', transition:'all 0.2s'
                }}
              >
                {isActive ? '⏹ End Session' : '▶ Start Session'}
              </button>
            </div>

            {/* Split Screen */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem' }}>

              {/* LEFT — Camera */}
              <div style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden', boxShadow:'var(--shadow)' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontWeight:600, fontSize:'0.92rem', color:'var(--text)' }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background: isActive ? 'var(--accent)' : 'var(--text3)', animation: isActive ? 'pulse 2s infinite' : 'none' }} />
                    Camera Input — Sign Language
                  </div>
                  <span style={{ fontSize:'0.78rem', color:'var(--text3)' }}>🤚 ASL/ISL</span>
                </div>

                <CameraPanel
                  isActive={isActive}
                  onGestureDetected={handleGestureDetected}
                  onSentenceUpdate={(s) => setSubtitleText(s)}
                  currentGesture={currentGesture}
                  confidence={confidence}
                />

                {/* Emotion detector */}
                <div style={{ padding:'1rem 1.25rem', borderTop:'1px solid var(--border)' }}>
                  <div style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--text3)', marginBottom:'0.5rem' }}>
                    🧠 Emotion Context {isActive ? '(Live)' : ''}
                  </div>
                  <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                    {emotions.map(e => (
                      <div key={e.name} style={{
                        display:'flex', alignItems:'center', gap:5,
                        padding:'4px 10px', borderRadius:99, fontSize:'0.78rem', fontWeight:500,
                        border:'1px solid var(--border)',
                        background: e.score > 40 ? 'var(--accent-pale)' : 'var(--bg2)',
                        color: e.score > 40 ? 'var(--forest)' : 'var(--text)',
                        transition:'all 0.3s'
                      }}>
                        <span>{e.emoji}</span>
                        <span>{e.name}</span>
                        {isActive && <span style={{ fontSize:'0.7rem', opacity:0.7 }}>{e.score}%</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT — Avatar */}
              <div style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden', boxShadow:'var(--shadow)' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontWeight:600, fontSize:'0.92rem', color:'var(--text)' }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background: isActive ? 'var(--accent)' : 'var(--text3)', animation: isActive ? 'pulse 2s infinite' : 'none' }} />
                    Avatar — Signing Output
                  </div>
                  <span style={{ fontSize:'0.78rem', color:'var(--text3)' }}>Three.js · Realtime</span>
                </div>

                <AvatarCanvas currentSign={currentSign} isAnimating={avatarAnimating} />

                {/* Quick Signs - all words */}
                <div style={{ padding:'0.75rem 1.25rem', borderTop:'1px solid var(--border)' }}>
                  <div style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--text3)', marginBottom:'0.5rem' }}>
                    ✨ Quick Signs
                  </div>
                  <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', maxHeight:130, overflowY:'auto' }}>
                    {SIGN_LIST.map(s => (
                      <button key={s} onClick={() => {
                        setCurrentSign(s)
                        setAvatarAnimating(a => !a)
                        clearTimeout(signTimer.current)
                        signTimer.current = setTimeout(() => setCurrentSign(null), 3500)
                      }} style={{
                        padding:'4px 10px', borderRadius:8,
                        border: currentSign === s ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                        background: currentSign === s ? 'var(--accent-pale)' : 'var(--bg2)',
                        color: currentSign === s ? 'var(--forest)' : 'var(--text)',
                        fontSize:'0.78rem', cursor:'pointer',
                        fontFamily:"'DM Sans',sans-serif", transition:'all 0.2s',
                        whiteSpace:'nowrap'
                      }}>
                        {SIGN_EMOJIS[s]} {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Subtitle bar */}
            <SubtitleBar subtitleText={subtitleText} isActive={isActive} isMicOn={isMicOn} />

            {/* Input bar */}
            <InputBar
              inputText={inputText}
              setInputText={setInputText}
              onSend={handleSend}
              onMic={handleMic}
              isMicOn={isMicOn}
            />

            {/* Conversation history */}
            {history.length > 0 && (
              <div style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden', boxShadow:'var(--shadow)', marginTop:'1.25rem' }}>
                <div style={{ padding:'0.85rem 1.25rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ fontSize:'0.88rem', fontWeight:600, color:'var(--text)' }}>💬 Conversation Log</div>
                  <button onClick={() => setHistory([])} style={{ fontSize:'0.78rem', color:'var(--text3)', background:'none', border:'none', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Clear</button>
                </div>
                <div style={{ maxHeight:200, overflowY:'auto', padding:'0.5rem' }}>
                  {[...history].reverse().map((item, i) => (
                    <div key={i} style={{ display:'flex', gap:'0.75rem', padding:'0.6rem 0.75rem', borderRadius:10 }}>
                      <div style={{
                        width:30, height:30, borderRadius:'50%', flexShrink:0,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:'0.75rem', fontWeight:600,
                        background: item.who === 'you' ? 'var(--accent-pale)' : 'rgba(11,61,46,0.1)',
                        color: item.who === 'you' ? 'var(--forest)' : 'var(--dark-green)'
                      }}>
                        {item.who === 'you' ? item.emoji || '✋' : '💬'}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginBottom:2 }}>
                          {item.who === 'you' ? 'Sign Input' : 'Text/Voice'}
                        </div>
                        <div style={{ fontSize:'0.88rem', color:'var(--text)' }}>{item.text}</div>
                      </div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text3)', alignSelf:'flex-end', flexShrink:0 }}>{item.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{ background:'#071a12', color:'rgba(255,255,255,0.6)', padding:'2rem', textAlign:'center', fontSize:'0.85rem' }}>
        <div style={{ fontFamily:"'DM Serif Display',serif", color:'var(--accent)', fontSize:'1.2rem', marginBottom:'0.5rem' }}>SignBridge</div>
        <div>Open source · Built with ❤️ for accessibility · MediaPipe + Three.js + Web Speech API</div>
      </footer>

      {toast && <Toast msg={toast} />}
    </>
  )
}