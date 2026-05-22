import { useState, useEffect } from 'react'

export default function Navbar({ dark, setDark, page, setPage, scrollTo }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 'var(--nav-h)', display: 'flex', alignItems: 'center',
      padding: '0 2rem',
      background: dark ? 'rgba(10,31,23,0.88)' : 'rgba(255,255,255,0.85)',
      backdropFilter: 'blur(18px)',
      borderBottom: '1px solid var(--border)',
      boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.08)' : 'none',
      transition: 'all 0.3s ease'
    }}>
      {/* Logo */}
      <div onClick={() => setPage('home')} style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', textDecoration:'none' }}>
        <div style={{
          width:38, height:38, borderRadius:10,
          background: 'linear-gradient(135deg, #0B3D2E, #4CAF50)',
          display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem'
        }}>🤝</div>
        <span style={{
          fontFamily: "'DM Serif Display', serif", fontSize:'1.5rem',
          color: dark ? '#81C784' : '#0B3D2E'
        }}>SignBridge</span>
      </div>

      {/* Nav Links */}
      {page === 'home' && (
        <div style={{ display:'flex', gap:'0.25rem', marginLeft:'2.5rem' }}>
          {[['Launch App', () => setPage('app')], ['How it Works', () => scrollTo('how')], ['About', () => scrollTo('about')]].map(([label, fn]) => (
            <button key={label} onClick={fn} style={{
              padding:'0.45rem 1rem', borderRadius:8, background:'none', border:'none',
              cursor:'pointer', fontFamily:"'DM Sans', sans-serif", fontSize:'0.92rem',
              color:'var(--text2)', fontWeight:500, transition:'all 0.2s'
            }}
              onMouseEnter={e => e.target.style.background = 'var(--accent-pale)'}
              onMouseLeave={e => e.target.style.background = 'none'}
            >{label}</button>
          ))}
        </div>
      )}

      <div style={{ flex:1 }} />

      {/* Actions */}
      <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
        <button onClick={() => setDark(d => !d)} style={{
          width:38, height:38, borderRadius:10, border:'none', cursor:'pointer',
          background:'var(--accent-pale)', fontSize:'1.1rem',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'all 0.2s'
        }}>{dark ? '☀️' : '🌙'}</button>

        {page === 'home' && (
          <button onClick={() => setPage('app')} style={{
            padding:'0.55rem 1.35rem', borderRadius:10, border:'none', cursor:'pointer',
            background:'var(--forest)', color:'white', fontFamily:"'DM Sans',sans-serif",
            fontSize:'0.9rem', fontWeight:500, transition:'all 0.2s'
          }}>Launch App →</button>
        )}
        {page === 'app' && (
          <button onClick={() => setPage('home')} style={{
            padding:'0.55rem 1.35rem', borderRadius:10, cursor:'pointer',
            background:'transparent', border:'1.5px solid var(--border)',
            color:'var(--text2)', fontFamily:"'DM Sans',sans-serif",
            fontSize:'0.9rem', fontWeight:500, transition:'all 0.2s'
          }}>← Home</button>
        )}
      </div>
    </nav>
  )
}