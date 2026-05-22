export default function SubtitleBar({ subtitleText, isActive, isMicOn }) {
  return (
    <div style={{
      background: 'var(--bg)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
      boxShadow: 'var(--shadow)', marginTop: '1.25rem'
    }}>
      {/* Label */}
      <div style={{
        fontSize: '0.72rem', fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: '0.08em',
        color: 'var(--text3)', marginBottom: '0.6rem',
        display: 'flex', alignItems: 'center', gap: '0.5rem'
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: isActive ? 'var(--accent)' : 'var(--text3)',
          animation: isActive ? 'pulse 2s infinite' : 'none'
        }} />
        Live Subtitles

        {/* Waveform when mic is on */}
        {isActive && isMicOn && (
          <div style={{ display:'flex', alignItems:'center', gap:2, height:24, marginLeft:8 }}>
            {[24,18,32,22,28].map((h, i) => (
              <div key={i} style={{
                width: 3, height: h, borderRadius: 99,
                background: 'var(--accent)',
                animation: `wave 0.9s ${i * 0.1}s infinite ease-in-out`
              }} />
            ))}
          </div>
        )}
      </div>

      {/* Subtitle text */}
      <div style={{
        fontSize: '1.4rem', fontWeight: 500,
        color: 'var(--text)', minHeight: '2rem', lineHeight: 1.4
      }}>
        {subtitleText ? (
          <>
            {subtitleText}
            {isActive && (
              <span style={{
                display: 'inline-block', width: 2, height: '1.2em',
                background: 'var(--accent)', marginLeft: 2,
                animation: 'pulse 1s infinite', verticalAlign: 'text-bottom'
              }} />
            )}
          </>
        ) : (
          <span style={{ color: 'var(--text3)', fontStyle: 'italic', fontSize: '1.1rem' }}>
            Waiting for signs…
          </span>
        )}
      </div>
    </div>
  )
}