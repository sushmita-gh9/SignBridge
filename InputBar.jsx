export default function InputBar({ inputText, setInputText, onSend, onMic, isMicOn }) {

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  return (
    <div style={{
      background: 'var(--bg)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem',
      boxShadow: 'var(--shadow)', marginTop: '1rem',
      display: 'flex', gap: '0.75rem', alignItems: 'flex-end'
    }}>
      {/* Text input */}
      <div style={{ flex: 1 }}>
        <textarea
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message to have the avatar sign it… (or use the mic)"
          rows={1}
          style={{
            width: '100%', padding: '0.75rem 1rem',
            borderRadius: 10, border: '1.5px solid var(--border)',
            background: 'var(--bg2)', color: 'var(--text)',
            fontFamily: "'DM Sans', sans-serif", fontSize: '0.95rem',
            resize: 'none', minHeight: 48, lineHeight: 1.5,
            outline: 'none', transition: 'border-color 0.2s',
            boxSizing: 'border-box'
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
      </div>

      {/* Mic button */}
      <button
        onClick={onMic}
        title={isMicOn ? 'Stop listening' : 'Start voice input'}
        style={{
          width: 48, height: 48, borderRadius: 12, border: 'none',
          cursor: 'pointer', fontSize: '1.3rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, transition: 'all 0.2s', position: 'relative',
          background: isMicOn ? '#f44336' : 'var(--accent-pale)',
          color: isMicOn ? 'white' : 'var(--forest)',
          animation: isMicOn ? 'glow 1.5s infinite' : 'none'
        }}
      >
        {isMicOn ? '⬛' : '🎤'}
      </button>

      {/* Send button */}
      <button
        onClick={onSend}
        disabled={!inputText.trim()}
        style={{
          height: 48, padding: '0 1.25rem', borderRadius: 12,
          background: inputText.trim() ? 'var(--forest)' : 'var(--bg2)',
          color: inputText.trim() ? 'white' : 'var(--text3)',
          border: 'none', cursor: inputText.trim() ? 'pointer' : 'default',
          fontSize: '0.9rem', fontWeight: 500,
          fontFamily: "'DM Sans', sans-serif",
          transition: 'all 0.2s', whiteSpace: 'nowrap'
        }}
        onMouseEnter={e => { if (inputText.trim()) e.target.style.background = 'var(--dark-green)' }}
        onMouseLeave={e => { if (inputText.trim()) e.target.style.background = 'var(--forest)' }}
      >
        Send to Avatar →
      </button>
    </div>
  )
}