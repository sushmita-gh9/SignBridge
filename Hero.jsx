export default function Hero({ setPage, scrollTo }) {
  return (
    <>
      {/* Hero Section */}
      <section style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: 'calc(var(--nav-h) + 3rem) 2rem 4rem',
        textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        {/* Background glow */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(76,175,80,0.08) 0%, transparent 70%)'
        }} />

        {/* Badge */}
        <div className="animate-fadeUp" style={{
          display:'inline-flex', alignItems:'center', gap:6,
          padding:'0.4rem 1rem', borderRadius:99,
          background:'var(--accent-pale)', border:'1px solid rgba(76,175,80,0.3)',
          fontSize:'0.82rem', fontWeight:500, color:'var(--dark-green)',
          marginBottom:'1.5rem', zIndex:1
        }}>
          <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--accent)', animation:'pulse 2s infinite' }} />
          Open Source · Free · Accessible
        </div>

        {/* Title */}
        <h1 className="animate-fadeUp animate-delay-1" style={{
          fontFamily:"'DM Serif Display', serif",
          fontSize:'clamp(2.8rem, 7vw, 5.5rem)',
          lineHeight:1.08, color:'var(--text)', zIndex:1,
          marginBottom:'1.5rem', maxWidth:800
        }}>
          Bridging <em style={{ fontStyle:'italic', color:'var(--accent)' }}>Every Voice,</em><br />
          Across Every Barrier
        </h1>

        {/* Subtitle */}
        <p className="animate-fadeUp animate-delay-2" style={{
          fontSize:'clamp(1rem, 2vw, 1.2rem)', color:'var(--text2)',
          maxWidth:560, lineHeight:1.7, zIndex:1, marginBottom:'2.5rem'
        }}>
          SignBridge enables seamless real-time communication between deaf/mute
          and hearing users using AI-powered sign language recognition and avatar signing.
        </p>

        {/* CTA Buttons */}
        <div className="animate-fadeUp animate-delay-3" style={{
          display:'flex', gap:'1rem', alignItems:'center', zIndex:1, flexWrap:'wrap', justifyContent:'center'
        }}>
          <button onClick={() => setPage('app')} style={{
            padding:'1rem 2.5rem', borderRadius:14, border:'none', cursor:'pointer',
            background:'var(--forest)', color:'white',
            fontFamily:"'DM Sans',sans-serif", fontSize:'1.05rem', fontWeight:500,
            boxShadow:'0 2px 12px rgba(11,61,46,0.25)', transition:'all 0.2s'
          }}
            onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
          >🚀 Launch App</button>

          <button onClick={() => scrollTo('how')} style={{
            padding:'1rem 2.5rem', borderRadius:14, cursor:'pointer',
            background:'transparent', border:'1.5px solid var(--border)',
            color:'var(--text2)', fontFamily:"'DM Sans',sans-serif",
            fontSize:'1.05rem', fontWeight:500, transition:'all 0.2s'
          }}>How it works ↓</button>
        </div>

        {/* Floating Cards */}
        <div className="animate-fadeUp animate-delay-4" style={{
          zIndex:1, marginTop:'4rem',
          display:'flex', gap:'1.5rem', alignItems:'center', flexWrap:'wrap', justifyContent:'center'
        }}>
          {[
            { icon:'🤟', label:'Sign Detected', val:'I Love You', delay:'0s' },
            { icon:'🔤', label:'Transcribed', val:'"I Love You"', delay:'-1.5s' },
            { icon:'🤖', label:'Avatar Signing', val:'Animated Live', delay:'-3s' },
          ].map((c) => (
            <div key={c.label} style={{
              background:'var(--bg)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', padding:'1.25rem',
              boxShadow:'var(--shadow-lg)', width:190,
              animation:`gestureFloat 4s ${c.delay} ease-in-out infinite`
            }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>{c.icon}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--text3)', fontWeight:500, textTransform:'uppercase', letterSpacing:'0.05em' }}>{c.label}</div>
              <div style={{ fontSize:'1.1rem', fontWeight:600, color:'var(--text)', marginTop:4 }}>{c.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Bar */}
      <div style={{
        background:'var(--forest)', color:'white',
        padding:'1.5rem 2rem', display:'flex',
        justifyContent:'center', gap:'4rem', flexWrap:'wrap'
      }}>
        {[['466M+','Deaf people worldwide'],['300+','Sign languages'],['<100ms','Processing latency'],['Free','Forever open source']].map(([n, l]) => (
          <div key={l} style={{ textAlign:'center' }}>
            <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:'2rem' }}>{n}</div>
            <div style={{ fontSize:'0.8rem', opacity:0.75, marginTop:2 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* How it Works */}
      <div id="how" style={{ padding:'5rem 2rem', maxWidth:1200, margin:'0 auto' }}>
        <div style={{ fontSize:'0.78rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--accent)', marginBottom:'0.75rem' }}>Process</div>
        <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:'clamp(1.8rem,4vw,3rem)', color:'var(--text)', marginBottom:'1rem' }}>How SignBridge Works</h2>
        <p style={{ color:'var(--text2)', fontSize:'1.05rem', lineHeight:1.7, maxWidth:560, marginBottom:'3rem' }}>Three intelligent layers working in real-time to make communication effortless.</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(250px, 1fr))', gap:'1.5rem' }}>
          {[
            { n:'01', icon:'📸', t:'Camera Capture', d:'Your webcam streams video at 30fps. MediaPipe processes each frame to identify hand landmarks in real time.' },
            { n:'02', icon:'🧠', t:'AI Recognition', d:'Our gesture model maps 21 hand landmarks to ASL signs. Runs locally — no data leaves your device.' },
            { n:'03', icon:'💬', t:'Text & Speech', d:'Recognized signs instantly become text subtitles and optionally spoken aloud using the Web Speech API.' },
            { n:'04', icon:'🤖', t:'Avatar Signing', d:'Type or speak — our 3D avatar performs the corresponding sign language gestures with smooth animations.' },
          ].map(c => (
            <div key={c.n} style={{
              background:'var(--bg2)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', padding:'2rem', transition:'all 0.3s', cursor:'default'
            }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='var(--shadow-lg)'; e.currentTarget.style.background='var(--bg)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.background='var(--bg2)'; }}
            >
              <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:'3rem', color:'var(--accent)', opacity:0.3, lineHeight:1, marginBottom:'1rem' }}>{c.n}</div>
              <div style={{ fontSize:'2rem', marginBottom:'0.75rem' }}>{c.icon}</div>
              <div style={{ fontWeight:600, fontSize:'1.1rem', marginBottom:'0.5rem', color:'var(--text)' }}>{c.t}</div>
              <div style={{ color:'var(--text2)', fontSize:'0.93rem', lineHeight:1.65 }}>{c.d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div id="about" style={{ background:'var(--forest)', color:'white', padding:'5rem 2rem', textAlign:'center' }}>
        <div style={{ fontSize:'0.78rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'rgba(76,175,80,0.8)', marginBottom:'0.75rem' }}>About</div>
        <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:'clamp(2rem,4vw,3rem)', marginBottom:'1.25rem' }}>Built for Inclusion</h2>
        <p style={{ fontSize:'1.05rem', opacity:0.85, lineHeight:1.75, maxWidth:600, margin:'0 auto 2.5rem' }}>
          SignBridge is an open-source project dedicated to breaking communication barriers.
          Built with MediaPipe, Three.js, and the Web Speech API.
        </p>
        <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={() => setPage('app')} style={{
            padding:'0.8rem 2rem', borderRadius:12, border:'none', cursor:'pointer',
            background:'var(--accent)', color:'white', fontFamily:"'DM Sans',sans-serif",
            fontSize:'1rem', fontWeight:500, transition:'all 0.2s'
          }}>Try SignBridge Free →</button>
        </div>
      </div>
    </>
  )
}