import { useEffect, useRef, useState, useCallback } from 'react'

const ASL_REFERENCE = {
  'A': '✊ Fist, thumb on side',   'B': '🖐 4 fingers up, thumb in',
  'C': '🤌 Curved C shape',        'D': '☝️ Index up, curl others to thumb',
  'E': '🤜 All fingers bent down', 'F': '👌 Index+thumb circle, others up',
  'G': '👉 Index+thumb sideways',  'H': '🤞 Index+middle sideways',
  'I': '🤙 Pinky only up',         'K': '✌️ Index+middle+thumb up',
  'L': '👆 L shape thumb+index',   'M': '🤛 3 fingers over thumb',
  'N': '✊ 2 fingers over thumb',   'O': '👌 All fingers form O',
  'R': '🤞 Index+middle crossed',  'S': '✊ Fist, thumb over fingers',
  'U': '✌️ Index+middle together', 'V': '✌️ Index+middle spread',
  'W': '🖖 3 fingers up spread',   'X': '☝️ Index hooked',
  'Y': '🤙 Thumb+pinky out',
}

const WORD_DICT = [
  'hello','help','good','bad','please','sorry','thank','you','yes','no',
  'water','food','love','need','want','have','can','the','and','are',
  'how','what','where','when','who','why','name','my','is','am','hi',
  'happy','sad','okay','fine','great','nice','meet','see','bye','come',
  'hungry','thirsty','tired','sick','well','time','again','more','stop',
  'understand','repeat','slow','fast','wait','ready','go','here','that',
  'morning','night','today','i','a','to','do','not','with','this','was',
]

// ─── Landmark indices ─────────────────────────────────────────────
// Wrist=0
// Thumb:  CMC=1, MCP=2, IP=3,  TIP=4
// Index:  MCP=5, PIP=6, DIP=7, TIP=8
// Middle: MCP=9, PIP=10,DIP=11,TIP=12
// Ring:   MCP=13,PIP=14,DIP=15,TIP=16
// Pinky:  MCP=17,PIP=18,DIP=19,TIP=20

function classifyLetter(lm) {
  // Palm size for normalization (wrist to middle MCP)
  const palmLen = Math.hypot(lm[9].x-lm[0].x, lm[9].y-lm[0].y) || 0.001

  // ── Finger extension: tip Y vs PIP Y, normalized ──────────────
  // Positive = tip above PIP = extended. Use palm-normalized value.
  const ext = (tip, pip) => (lm[pip].y - lm[tip].y) / palmLen

  const iE = ext(8,  6)   // index
  const mE = ext(12, 10)  // middle
  const rE = ext(16, 14)  // ring
  const pE = ext(20, 18)  // pinky

  // ── Finger curl: tip Y vs MCP Y ───────────────────────────────
  // Positive = tip below MCP = curled inward
  const curled = (tip, mcp) => (lm[tip].y - lm[mcp].y) / palmLen > 0.05

  const iC = curled(8,  5)
  const mC = curled(12, 9)
  const rC = curled(16, 13)
  const pC = curled(20, 17)

  // Extended threshold — RAISED to reduce false positives
  // A finger must be clearly up to count as extended
  const EXT = 0.25

  const I = iE > EXT
  const M = mE > EXT
  const R = rE > EXT
  const P = pE > EXT

  // ── Thumb ─────────────────────────────────────────────────────
  // Use TWO checks for thumb:
  // 1. Distance from thumb tip to INDEX MCP (far = out)
  // 2. Distance from thumb tip to PINKY MCP (to distinguish A vs L)
  const tToIdx  = Math.hypot(lm[4].x-lm[5].x,  lm[4].y-lm[5].y)  / palmLen
  const tToPink = Math.hypot(lm[4].x-lm[17].x, lm[4].y-lm[17].y) / palmLen
  const tToMid  = Math.hypot(lm[4].x-lm[9].x,  lm[4].y-lm[9].y)  / palmLen

  // Thumb is OUT only if it's clearly away from the palm center
  // Require BOTH: far from index MCP AND not hiding behind fingers
  const T = tToIdx > 0.8   // HIGH threshold — thumb must be clearly out

  // Thumb tucked = tip close to middle of palm
  const thumbTucked = tToMid < 0.5

  // ── Spread ────────────────────────────────────────────────────
  const imSpread = Math.abs(lm[8].x - lm[12].x) / palmLen

  // ── Rules (priority: most specific first) ─────────────────────

  // B: ALL 4 up, no thumb — most common, check first
  if (I && M && R && P) return 'B'

  // W: index+middle+ring up — pinky must be clearly NOT up
  if (I && M && R && !P && pE < 0.1) return 'W'

  // V: index+middle spread
  if (I && M && !R && !P && !T && imSpread > 0.3) return 'V'

  // K: index+middle+thumb — need thumb CLEARLY out
  if (I && M && !R && !P && T) return 'K'

  // U: index+middle together, no thumb
  if (I && M && !R && !P && !T) return 'U'

  // L: index up + thumb clearly out, middle/ring/pinky curled
  if (I && !M && !R && !P && T && mC && rC) return 'L'

  // D: index up only, others curled toward thumb
  if (I && !M && !R && !P && !T && mC && rC && pC) return 'D'

  // Y: thumb out + pinky up, index/middle/ring down
  if (!I && !M && !R && P && T) return 'Y'

  // I: pinky only, rest curled
  if (!I && !M && !R && P && !T && iC && mC && rC) return 'I'

  // Fist group — all 4 fingers curled down
  if (iC && mC && rC && pC) {
    if (T) return 'A'   // thumb out to side
    return 'S'           // thumb tucked over
  }

  // E: fingers bent but not fully fisted — tips drooping forward
  // All tips below their own PIPs
  if (iE < 0 && mE < 0 && rE < 0 && pE < 0 && !T) return 'E'

  // O: rounded — tips close to thumb tip
  if (!I && !M && !R && !P) {
    const d = Math.hypot(lm[4].x-lm[8].x, lm[4].y-lm[8].y) / palmLen
    if (d < 0.3) return 'O'
  }

  return null
}

function getSuggestions(partial) {
  if (!partial || partial.length < 1) return []
  return WORD_DICT.filter(w => w.startsWith(partial.toLowerCase())).slice(0, 6)
}

export default function CameraPanel({
  isActive, onGestureDetected, onSentenceUpdate, currentGesture, confidence
}) {
  const videoRef    = useRef(null)
  const canvasRef   = useRef(null)
  const handsRef    = useRef(null)
  const cameraRef   = useRef(null)
  const lastDetect  = useRef(0)
  const spaceTimer  = useRef(null)
  const wordBuffer  = useRef([])
  const sentenceRef = useRef('')
  const stableRef   = useRef({ letter: null, count: 0 })

  const [camError,     setCamError]     = useState(false)
  const [loading,      setLoading]      = useState(false)
  const [detected,     setDetected]     = useState(false)
  const [sentence,     setSentence]     = useState('')
  const [curLetter,    setCurLetter]    = useState('')
  const [curWord,      setCurWord]      = useState('')
  const [suggestions,  setSuggestions]  = useState([])
  const [holdProgress, setHoldProgress] = useState(0)
  const [showRef,      setShowRef]      = useState(false)
  const [debugLetter,  setDebugLetter]  = useState('')

  const STABLE_NEEDED = 5   // frames to hold before accepting
  const COOLDOWN      = 900 // ms between letters

  const updateSentence = useCallback((s) => {
    setSentence(s); onSentenceUpdate?.(s)
  }, [onSentenceUpdate])

  const addLetter = useCallback((letter) => {
    setCurLetter(letter)
    wordBuffer.current.push(letter)
    const word = wordBuffer.current.join('')
    setCurWord(word)
    setSuggestions(getSuggestions(word))

    clearTimeout(spaceTimer.current)
    spaceTimer.current = setTimeout(() => {
      if (wordBuffer.current.length > 0) {
        const finalWord = wordBuffer.current.join('')
        const newSent = (sentenceRef.current + ' ' + finalWord).trim()
        sentenceRef.current = newSent
        updateSentence(newSent)
        onGestureDetected?.(finalWord, 90)
        wordBuffer.current = []
        setCurWord(''); setCurLetter(''); setSuggestions([])
      }
    }, 2200)
  }, [updateSentence, onGestureDetected])

  const acceptSuggestion = (word) => {
    clearTimeout(spaceTimer.current)
    wordBuffer.current = []
    const newSent = (sentenceRef.current + ' ' + word).trim()
    sentenceRef.current = newSent
    updateSentence(newSent)
    onGestureDetected?.(word, 95)
    setCurWord(''); setCurLetter(''); setSuggestions([])
  }

  const addSpace = () => {
    clearTimeout(spaceTimer.current)
    if (!wordBuffer.current.length) return
    const word = wordBuffer.current.join('')
    const newSent = (sentenceRef.current + ' ' + word).trim()
    sentenceRef.current = newSent
    updateSentence(newSent)
    onGestureDetected?.(word, 90)
    wordBuffer.current = []
    setCurWord(''); setCurLetter(''); setSuggestions([])
  }

  const deleteLetter = () => {
    wordBuffer.current.pop()
    const word = wordBuffer.current.join('')
    setCurWord(word); setSuggestions(getSuggestions(word))
  }

  const clearAll = () => {
    clearTimeout(spaceTimer.current)
    sentenceRef.current = ''
    wordBuffer.current  = []
    setSentence(''); setCurWord(''); setCurLetter('')
    setSuggestions([]); setHoldProgress(0)
    updateSentence('')
  }

  const drawLandmarks = (ctx, lm, w, h) => {
    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ]
    ctx.strokeStyle = 'rgba(76,175,80,0.85)'
    ctx.lineWidth = 2.5
    connections.forEach(([a,b]) => {
      ctx.beginPath()
      ctx.moveTo((1-lm[a].x)*w, lm[a].y*h)
      ctx.lineTo((1-lm[b].x)*w, lm[b].y*h)
      ctx.stroke()
    })
    lm.forEach((p,i) => {
      ctx.beginPath()
      ctx.arc((1-p.x)*w, p.y*h, i===0?7:4, 0, Math.PI*2)
      ctx.fillStyle = i===0 ? '#4CAF50' : 'white'
      ctx.fill()
    })
  }

  useEffect(() => {
    if (!isActive) {
      cameraRef.current?.stop()
      cameraRef.current = null; handsRef.current = null
      setDetected(false); setLoading(false)
      return
    }
    setLoading(true)

    const hands = new window.Hands({
      locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`
    })
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.75,
      minTrackingConfidence: 0.65,
    })

    hands.onResults(results => {
      setLoading(false)
      const canvas = canvasRef.current
      const video  = videoRef.current
      if (!canvas || !video) return

      const ctx = canvas.getContext('2d')
      canvas.width  = video.videoWidth  || 640
      canvas.height = video.videoHeight || 480

      ctx.save(); ctx.scale(-1,1)
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height)
      ctx.restore()

      if (results.multiHandLandmarks?.length > 0) {
        setDetected(true)
        const lm = results.multiHandLandmarks[0]
        drawLandmarks(ctx, lm, canvas.width, canvas.height)

        const letter = classifyLetter(lm)
        setDebugLetter(letter || '—')

        if (letter) {
          if (letter === stableRef.current.letter) {
            stableRef.current.count++
            setHoldProgress(Math.min(100, stableRef.current.count / STABLE_NEEDED * 100))

            if (stableRef.current.count >= STABLE_NEEDED) {
              const now = Date.now()
              if (now - lastDetect.current > COOLDOWN) {
                lastDetect.current = now
                addLetter(letter)
              }
              stableRef.current = { letter: null, count: 0 }
              setHoldProgress(0)
            }
          } else {
            stableRef.current = { letter, count: 1 }
            setHoldProgress(0)
          }
        } else {
          stableRef.current = { letter: null, count: 0 }
          setHoldProgress(0)
        }
      } else {
        setDetected(false)
        stableRef.current = { letter: null, count: 0 }
        setHoldProgress(0)
        ctx.save(); ctx.scale(-1,1)
        ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height)
        ctx.restore()
      }
    })

    const camera = new window.Camera(videoRef.current, {
      onFrame: async () => {
        if (handsRef.current) await handsRef.current.send({ image: videoRef.current })
      },
      width: 640, height: 480,
    })
    handsRef.current  = hands
    cameraRef.current = camera
    camera.start()
      .then(() => setLoading(false))
      .catch(() => { setCamError(true); setLoading(false) })

    return () => { camera.stop(); handsRef.current = null }
  }, [isActive, addLetter])

  return (
    <div style={{ display:'flex', flexDirection:'column' }}>

      {/* Camera view */}
      <div style={{ position:'relative', height:'280px', background:'#0d0d0d', overflow:'hidden' }}>
        <video ref={videoRef} autoPlay muted playsInline style={{ display:'none' }} />

        {isActive && !camError && (
          <canvas ref={canvasRef} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
        )}

        {isActive && !camError && (
          <div style={{ position:'absolute', top:10, left:10, display:'flex', alignItems:'center', gap:6, background:'rgba(0,0,0,0.65)', color:'white', padding:'3px 8px', borderRadius:6, fontSize:'0.72rem', fontWeight:600 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background:'#f44336', animation:'pulse 1.2s infinite' }} />
            LIVE
          </div>
        )}

        {isActive && !camError && (
          <div style={{ position:'absolute', top:10, right:10, background: detected ? 'rgba(76,175,80,0.85)' : 'rgba(0,0,0,0.55)', color:'white', padding:'3px 8px', borderRadius:6, fontSize:'0.72rem', fontWeight:600, transition:'all 0.3s' }}>
            {detected ? '✋ Hand Detected' : '🖐 Show your hand'}
          </div>
        )}

        {/* Debug: show detected letter live (no hold needed) */}
        {detected && debugLetter && (
          <div style={{ position:'absolute', bottom:18, left:12, background:'rgba(0,0,0,0.6)', color:'#4CAF50', padding:'2px 10px', borderRadius:6, fontSize:'0.8rem', fontWeight:700, fontFamily:'monospace' }}>
            Seeing: {debugLetter}
          </div>
        )}

        {/* Big letter shown when held */}
        {curLetter && detected && (
          <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontSize:'6rem', fontWeight:700, color:'white', textShadow:'0 0 30px rgba(76,175,80,1)', pointerEvents:'none', lineHeight:1 }}>
            {curLetter}
          </div>
        )}

        {/* Hold progress bar */}
        {detected && holdProgress > 0 && (
          <div style={{ position:'absolute', bottom:0, left:0, right:0, height:5, background:'rgba(255,255,255,0.15)' }}>
            <div style={{ height:'100%', background:'#4CAF50', width:`${holdProgress}%`, transition:'width 0.08s ease' }} />
          </div>
        )}

        {loading && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.75)', color:'white', flexDirection:'column', gap:'0.75rem' }}>
            <div style={{ width:36, height:36, border:'3px solid #4CAF50', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
            <div style={{ fontSize:'0.88rem' }}>Loading hand detection…</div>
            <div style={{ fontSize:'0.75rem', opacity:0.6 }}>First load may take 10-15s</div>
          </div>
        )}

        {!isActive && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'0.75rem', background:'#0d1a14', color:'#555' }}>
            <div style={{ fontSize:'3rem', opacity:0.4 }}>📸</div>
            <div style={{ fontSize:'0.9rem' }}>Click Start Session to enable camera</div>
          </div>
        )}

        {camError && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'0.75rem', background:'#0d1a14' }}>
            <div style={{ fontSize:'2.5rem' }}>🎥</div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontWeight:600, color:'white', marginBottom:4 }}>Camera Error</div>
              <div style={{ fontSize:'0.82rem', color:'#aaa' }}>Allow camera access and refresh</div>
            </div>
          </div>
        )}
      </div>

      {/* Spelling interface */}
      {isActive && (
        <div style={{ background:'var(--bg)', borderTop:'1px solid var(--border)' }}>

          <div style={{ padding:'0.5rem 1rem', background:'var(--accent-pale)', borderBottom:'1px solid var(--border)', fontSize:'0.75rem', color:'var(--forest)', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            💡 Hold each letter steady until bar fills → pause 2s to complete word
            <button onClick={() => setShowRef(r => !r)} style={{ marginLeft:'auto', padding:'2px 8px', borderRadius:6, border:'1px solid var(--accent)', background:'transparent', color:'var(--forest)', fontSize:'0.72rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
              {showRef ? 'Hide' : 'Show'} Letter Guide
            </button>
          </div>

          {showRef && (
            <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid var(--border)', background:'var(--bg2)' }}>
              <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text3)', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.07em' }}>ASL Finger Spelling Guide</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px, 1fr))', gap:'0.35rem' }}>
                {Object.entries(ASL_REFERENCE).map(([letter, desc]) => (
                  <div key={letter} style={{ display:'flex', gap:'0.4rem', alignItems:'flex-start', padding:'3px 6px', borderRadius:6, background:'var(--bg)', border:'1px solid var(--border)' }}>
                    <span style={{ fontWeight:700, color:'var(--accent)', minWidth:14, fontSize:'0.85rem' }}>{letter}</span>
                    <span style={{ fontSize:'0.68rem', color:'var(--text3)', lineHeight:1.3 }}>{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Word builder */}
          <div style={{ padding:'0.85rem 1rem', borderBottom:'1px solid var(--border)' }}>
            <div style={{ fontSize:'0.7rem', color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:4 }}>
              Spelling word:
            </div>
            <div style={{ display:'flex', gap:'0.3rem', flexWrap:'wrap', minHeight:'2.5rem', alignItems:'center', marginBottom:'0.5rem' }}>
              {curWord.split('').map((ch, i) => (
                <div key={i} style={{
                  width:32, height:40, borderRadius:8,
                  background: i===curWord.length-1 ? 'var(--accent)' : 'var(--accent-pale)',
                  color: i===curWord.length-1 ? 'white' : 'var(--forest)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontWeight:700, fontSize:'1.1rem',
                  border: i===curWord.length-1 ? '2px solid var(--accent)' : '1px solid rgba(76,175,80,0.3)',
                  transition:'all 0.2s'
                }}>{ch.toUpperCase()}</div>
              ))}
              {curWord && <div style={{ width:32, height:40, borderRadius:8, border:'2px dashed var(--border)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text3)', fontSize:'1.2rem' }}>+</div>}
              {!curWord && <span style={{ color:'var(--text3)', fontStyle:'italic', fontSize:'0.88rem' }}>Sign letters to spell a word…</span>}
            </div>

            {suggestions.length > 0 && (
              <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', alignItems:'center', marginBottom:'0.5rem' }}>
                <span style={{ fontSize:'0.7rem', color:'var(--text3)' }}>Suggestions:</span>
                {suggestions.map(s => (
                  <button key={s} onClick={() => acceptSuggestion(s)} style={{ padding:'3px 10px', borderRadius:6, border:'1px solid var(--accent)', background:'var(--accent-pale)', color:'var(--forest)', fontSize:'0.8rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:500 }}>{s}</button>
                ))}
              </div>
            )}

            <div style={{ display:'flex', gap:'0.4rem' }}>
              <button onClick={addSpace} disabled={!curWord} style={{ padding:'3px 10px', borderRadius:7, border:'1px solid var(--border)', background: curWord ? 'var(--forest)' : 'var(--bg2)', color: curWord ? 'white' : 'var(--text3)', fontSize:'0.75rem', cursor: curWord ? 'pointer' : 'default', fontFamily:"'DM Sans',sans-serif" }}>
                ␣ Add Word
              </button>
              <button onClick={deleteLetter} disabled={!curWord} style={{ padding:'3px 10px', borderRadius:7, border:'1px solid var(--border)', background:'var(--bg2)', color:'var(--text3)', fontSize:'0.75rem', cursor: curWord ? 'pointer' : 'default', fontFamily:"'DM Sans',sans-serif" }}>
                ⌫ Delete
              </button>
            </div>
          </div>

          {/* Full sentence */}
          <div style={{ padding:'0.85rem 1rem' }}>
            <div style={{ fontSize:'0.7rem', color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:4 }}>Full sentence:</div>
            <div style={{ fontSize:'1.05rem', color:'var(--text)', minHeight:'1.5rem', lineHeight:1.6, wordBreak:'break-word', marginBottom:'0.5rem' }}>
              {sentence || <span style={{ color:'var(--text3)', fontStyle:'italic', fontSize:'0.88rem' }}>Your sentence will appear here…</span>}
              {curWord && <span style={{ color:'var(--accent)', fontWeight:600 }}> {curWord}…</span>}
            </div>
            <div style={{ display:'flex', gap:'0.4rem' }}>
              <button onClick={clearAll} style={{ padding:'3px 10px', borderRadius:7, border:'1px solid var(--border)', background:'var(--bg2)', color:'var(--text3)', fontSize:'0.75rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                🗑 Clear All
              </button>
              {sentence && (
                <button onClick={() => navigator.clipboard?.writeText(sentence)} style={{ padding:'3px 10px', borderRadius:7, border:'1px solid var(--border)', background:'var(--bg2)', color:'var(--text3)', fontSize:'0.75rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                  📋 Copy
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}