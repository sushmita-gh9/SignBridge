import { useEffect, useRef } from 'react'

// ─── 30+ sign color palette ───────────────────────────────────────
export const SIGN_LIST = [
  'Hello','Thank you','Yes','No','Help','Love','Good','Bad','Please','Sorry',
  'Water','Food','More','Stop','Wait','Come','Go','Home','School','Work',
  'Eat','Drink','Sleep','Hurt','Happy','Sad','Angry','Friend','Family','Name',
  'Where','What','Who','How','Want',
]

const COLORS = [
  '#E8563A','#F5A623','#4CAF50','#2196F3','#9C27B0','#E91E63',
  '#00BCD4','#FF5722','#8BC34A','#FF9800','#03A9F4','#F06292',
  '#7C4DFF','#00897B','#F4511E','#C62828','#1565C0','#2E7D32',
  '#6A1B9A','#AD1457','#00838F','#558B2F','#EF6C00','#4527A0',
  '#0277BD','#283593','#BF360C','#37474F','#1B5E20','#880E4F',
  '#004D40','#E65100','#311B92','#01579B','#33691E',
]

const SIGN_COLORS = {}
SIGN_LIST.forEach((s,i) => { SIGN_COLORS[s] = COLORS[i % COLORS.length] })

export const SIGN_EMOJIS = {
  Hello:'👋','Thank you':'🙏',Yes:'✊',No:'✌️',Help:'🤜',Love:'🤟',
  Good:'👍',Bad:'👎',Please:'🙏',Sorry:'✊',Water:'💧',Food:'🍽️',
  More:'➕',Stop:'✋',Wait:'🤚',Come:'👈',Go:'👉',Home:'🏠',
  School:'🏫',Work:'💼',Eat:'🍴',Drink:'🥤',Sleep:'😴',Hurt:'💢',
  Happy:'😊',Sad:'😢',Angry:'😠',Friend:'🤝',Family:'👨‍👩‍👧',Name:'✍️',
  Where:'❓',What:'❓',Who:'❓',How:'❓',Want:'🙏',
}

const BG = '#F4F4F0'

// ─── Drawing primitives ───────────────────────────────────────────

function palm(ctx, w, h, color, lw=3.5) {
  ctx.lineWidth = lw
  ctx.strokeStyle = color
  ctx.fillStyle = color + '18'
  ctx.beginPath()
  ctx.moveTo(-w*.42, h*.5)
  ctx.bezierCurveTo(-w*.54,h*.1, -w*.52,-h*.42, -w*.36,-h*.5)
  ctx.lineTo(w*.36,-h*.5)
  ctx.bezierCurveTo(w*.52,-h*.42, w*.54,h*.1, w*.42,h*.5)
  ctx.bezierCurveTo(w*.28,h*.66, -w*.28,h*.66, -w*.42,h*.5)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // wrist crease
  ctx.globalAlpha = 0.3
  ctx.beginPath()
  ctx.moveTo(-w*.35, h*.55)
  ctx.quadraticCurveTo(0, h*.46, w*.35, h*.55)
  ctx.stroke()
  ctx.globalAlpha = 1
}

// finger: from (bx,by), list of {dx,dy} offsets per segment
function fing(ctx, bx, by, segs, color, lw=3.5, tipR=5.5) {
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  let x=bx, y=by
  segs.forEach((s,i) => {
    const nx=x+s.dx, ny=y+s.dy
    ctx.lineWidth = lw - i*0.5
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(nx,ny); ctx.stroke()
    // knuckle
    if(i < segs.length-1) {
      ctx.fillStyle = color+'99'
      ctx.beginPath(); ctx.arc(nx,ny,lw*.7,0,Math.PI*2); ctx.fill()
    }
    x=nx; y=ny
  })
  // tip
  ctx.fillStyle = color+'33'
  ctx.strokeStyle = color
  ctx.lineWidth = lw-1
  ctx.beginPath(); ctx.arc(x,y,tipR,0,Math.PI*2); ctx.fill(); ctx.stroke()
}

// knuckle bump (for curled fingers)
function knuck(ctx, kx, ky, r, color, lw=3) {
  ctx.strokeStyle = color; ctx.lineWidth = lw
  ctx.fillStyle = color+'22'
  ctx.beginPath(); ctx.arc(kx,ky,r,Math.PI,0); ctx.fill(); ctx.stroke()
}

// thumb to side
function thumb(ctx, side, color, lw=3.5) {
  const mx = side==='L' ? 1 : -1
  fing(ctx, mx*30,0, [{dx:mx*14,dy:-14},{dx:mx*10,dy:-14}], color, lw, 5)
}

// all 4 fingers straight up
function fingers4(ctx, color, lw=3.5, sc=1) {
  const bases=[[-18,-26],[-6,-28],[6,-28],[18,-26]]
  const tips =[[{dx:-2,dy:-26*sc},{dx:-1,dy:-18*sc},{dx:-1,dy:-12*sc}],
               [{dx: 0,dy:-28*sc},{dx: 0,dy:-20*sc},{dx: 0,dy:-13*sc}],
               [{dx: 0,dy:-28*sc},{dx: 0,dy:-20*sc},{dx: 0,dy:-13*sc}],
               [{dx: 2,dy:-26*sc},{dx: 1,dy:-18*sc},{dx: 1,dy:-12*sc}]]
  bases.forEach((b,i) => fing(ctx,b[0],b[1],tips[i],color,lw,5))
}

// all 4 curled knuckles
function fist4(ctx, color, lw=3) {
  ;[-18,-6,6,18].forEach(kx => knuck(ctx,kx,-22,8,color,lw))
}

// ─── Sign draw functions (all drawn at origin, ctx pre-translated) ──

const DRAWS = {

  Hello: (ctx,c,t) => {
    ctx.save(); ctx.rotate(Math.sin(t*5)*.2)
    palm(ctx,52,48,c); thumb(ctx,'L',c)
    fingers4(ctx,c); ctx.restore()
  },

  'Thank you': (ctx,c,t) => {
    const f=Math.sin(t*2)*5
    ctx.save(); ctx.translate(0,f); ctx.rotate(-.3)
    palm(ctx,52,46,c); thumb(ctx,'L',c)
    fingers4(ctx,c); ctx.restore()
  },

  Yes: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*5))*-12
    ctx.save(); ctx.translate(0,b)
    palm(ctx,50,46,c); thumb(ctx,'L',c); fist4(ctx,c)
    ctx.restore()
  },

  No: (ctx,c,t) => {
    ctx.save(); ctx.rotate(Math.sin(t*7)*.22)
    palm(ctx,50,46,c); thumb(ctx,'L',c,'curled')
    fing(ctx,-14,-26,[{dx:-2,dy:-28},{dx:-1,dy:-20},{dx:0,dy:-13}],c,3.5,5)
    fing(ctx,  1,-28,[{dx: 0,dy:-29},{dx: 0,dy:-21},{dx:0,dy:-14}],c,3.5,5)
    knuck(ctx,16,-22,7,c); knuck(ctx,26,-18,6,c)
    ctx.restore()
  },

  Help: (ctx,c,t) => {
    const lift=Math.abs(Math.sin(t*3))*-14
    ctx.save()
    // bottom flat palm
    ctx.save(); ctx.rotate(-.5); ctx.translate(-5,14)
    palm(ctx,58,42,c); fingers4(ctx,c,.8); thumb(ctx,'L',c)
    ctx.restore()
    // top fist lifts
    ctx.save(); ctx.translate(0,lift)
    palm(ctx,48,44,c); fist4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
    ctx.restore()
  },

  Love: (ctx,c,t) => {
    const p=1+Math.sin(t*4)*.05
    ctx.save(); ctx.scale(p,p)
    palm(ctx,50,46,c)
    thumb(ctx,'L',c) // thumb out
    fing(ctx,-14,-26,[{dx:-2,dy:-28},{dx:-1,dy:-20},{dx:0,dy:-13}],c,3.5,5) // index
    knuck(ctx,4,-22,8,c); knuck(ctx,14,-20,7,c) // middle+ring curled
    fing(ctx,24,-20,[{dx:6,dy:-22},{dx:4,dy:-15},{dx:2,dy:-10}],c,3.5,5) // pinky
    ctx.restore()
  },

  Good: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*4))*-10
    ctx.save(); ctx.translate(0,b); ctx.rotate(-.2)
    palm(ctx,50,46,c); fist4(ctx,c)
    fing(ctx,-8,-18,[{dx:-4,dy:-22},{dx:-3,dy:-18},{dx:-2,dy:-12}],c,4,6)
    ctx.restore()
  },

  Bad: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*4))*10
    ctx.save(); ctx.translate(0,b); ctx.scale(1,-1)
    palm(ctx,50,46,c); fist4(ctx,c)
    fing(ctx,-8,-18,[{dx:-4,dy:-22},{dx:-3,dy:-18},{dx:-2,dy:-12}],c,4,6)
    ctx.restore()
  },

  Please: (ctx,c,t) => {
    const ox=Math.cos(t*3)*12, oy=Math.sin(t*3)*12
    ctx.save(); ctx.translate(ox,oy); ctx.rotate(.5)
    palm(ctx,52,44,c); fingers4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
  },

  Sorry: (ctx,c,t) => {
    const ox=Math.cos(t*3)*12, oy=Math.sin(t*3)*12
    ctx.save(); ctx.translate(ox,oy)
    palm(ctx,50,46,c); fist4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
  },

  Water: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*5))*-10
    ctx.save(); ctx.translate(0,b)
    palm(ctx,52,46,c)
    fing(ctx,-14,-26,[{dx:-2,dy:-28},{dx:-1,dy:-20},{dx:0,dy:-13}],c,3.5,5)
    fing(ctx,  0,-28,[{dx: 0,dy:-30},{dx: 0,dy:-21},{dx:0,dy:-14}],c,3.5,5)
    fing(ctx, 14,-26,[{dx: 2,dy:-28},{dx: 1,dy:-20},{dx:0,dy:-13}],c,3.5,5)
    knuck(ctx,-28,-18,7,c); knuck(ctx,26,-18,6,c)
    ctx.restore()
  },

  Food: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*5))*-10
    ctx.save(); ctx.translate(0,b); ctx.rotate(-.15)
    palm(ctx,50,44,c)
    fing(ctx,-20,-18,[{dx:-14,dy:-18},{dx:-8,dy:-12}],c,3.5,5)
    fing(ctx, -6,-26,[{dx:-10,dy:-20},{dx:-8,dy:-14}],c,3.5,5)
    // pinch dot
    ctx.fillStyle=c+'44'; ctx.strokeStyle=c; ctx.lineWidth=2.5
    ctx.beginPath(); ctx.arc(-22,-38,5,0,Math.PI*2); ctx.fill(); ctx.stroke()
    knuck(ctx,8,-18,7,c); knuck(ctx,18,-16,6,c); knuck(ctx,26,-14,5,c)
    ctx.restore()
  },

  More: (ctx,c,t) => {
    // Both hands pinched fingertips tapping together
    const tap=Math.abs(Math.sin(t*4))*6
    ctx.save()
    ;[-1,1].forEach(side => {
      ctx.save(); ctx.translate(side*28, tap*side*.5)
      ctx.rotate(side*.3)
      palm(ctx,38,36,c,3)
      fing(ctx,-12,-18,[{dx:-8,dy:-16},{dx:-4,dy:-10}],c,3,4)
      fing(ctx, -2,-20,[{dx:-4,dy:-18},{dx:-2,dy:-12}],c,3,4)
      knuck(ctx,8,-14,5,c,2.5); knuck(ctx,16,-12,4,c,2.5)
      ctx.restore()
    })
    ctx.restore()
  },

  Stop: (ctx,c,t) => {
    ctx.save()
    palm(ctx,52,48,c)
    fingers4(ctx,c)
    thumb(ctx,'L',c)
    // vertical line = stop edge
    ctx.strokeStyle=c; ctx.lineWidth=4; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(-28,-48); ctx.lineTo(-28,20); ctx.stroke()
    ctx.restore()
  },

  Wait: (ctx,c,t) => {
    // Both hands open, palms out
    ctx.save()
    ;[-1,1].forEach(side => {
      ctx.save(); ctx.translate(side*30,0)
      palm(ctx,38,40,c,3); fingers4(ctx,c,3,.9)
      ctx.restore()
    })
    ctx.restore()
  },

  Come: (ctx,c,t) => {
    // Index finger curl toward you
    const curl=Math.sin(t*4)*.3
    ctx.save()
    palm(ctx,50,46,c)
    fing(ctx,-10,-26,[{dx:-4+curl*8,dy:-20-curl*8},{dx:curl*10,dy:-10+curl*6}],c,3.5,5)
    knuck(ctx,4,-20,7,c); knuck(ctx,14,-18,6,c); knuck(ctx,24,-16,5,c)
    thumb(ctx,'L',c)
    ctx.restore()
  },

  Go: (ctx,c,t) => {
    // Index finger pointing right, moving
    const off=Math.sin(t*4)*8
    ctx.save(); ctx.translate(off,0)
    palm(ctx,50,46,c)
    fing(ctx,-6,-26,[{dx:10,dy:-20},{dx:18,dy:-12},{dx:22,dy:-6}],c,3.5,5)
    knuck(ctx,4,-20,7,c); knuck(ctx,14,-18,6,c); knuck(ctx,22,-16,5,c)
    thumb(ctx,'L',c)
    ctx.restore()
  },

  Home: (ctx,c,t) => {
    // Flat O at cheek then flat hand
    ctx.save()
    palm(ctx,52,46,c)
    // O shape - pinch all fingers to thumb
    ;[[-14,-26],[-2,-28],[10,-26],[20,-20]].forEach(([bx,by]) => {
      fing(ctx,bx,by,[{dx:bx*.3-5,dy:-14},{dx:bx*.4-8,dy:-22}],c,3,4)
    })
    fing(ctx,-22,-16,[{dx:-14,dy:-14},{dx:-10,dy:-8}],c,3.5,5)
    ctx.restore()
  },

  School: (ctx,c,t) => {
    // Clapping motion
    const clap=Math.abs(Math.sin(t*4))*8
    ctx.save()
    ;[-1,1].forEach(side => {
      ctx.save(); ctx.translate(side*20, side*clap*.5)
      ctx.rotate(side*.2)
      palm(ctx,42,38,c,3); fingers4(ctx,c,3,.85)
      ctx.restore()
    })
    ctx.restore()
  },

  Work: (ctx,c,t) => {
    // Fist taps wrist of other fist
    const tap=Math.abs(Math.sin(t*4))*-8
    ctx.save()
    ctx.save(); ctx.translate(-20,8)
    palm(ctx,44,42,c,3); fist4(ctx,c,2.5)
    ctx.restore()
    ctx.save(); ctx.translate(20,tap)
    palm(ctx,44,42,c,3); fist4(ctx,c,2.5)
    ctx.restore()
    ctx.restore()
  },

  Eat: (ctx,c,t) => {
    const b=Math.abs(Math.sin(t*5))*-10
    ctx.save(); ctx.translate(0,b)
    palm(ctx,48,44,c)
    // all fingers pinched to thumb, move to mouth
    ;[[-14,-24],[-4,-26],[6,-26],[16,-22]].forEach(([bx,by]) => {
      fing(ctx,bx,by,[{dx:bx*.25,dy:-16}],c,3,4)
    })
    fing(ctx,-22,-14,[{dx:-12,dy:-12}],c,3.5,5)
    ctx.restore()
  },

  Drink: (ctx,c,t) => {
    const tip=Math.abs(Math.sin(t*3))*-6
    ctx.save(); ctx.translate(0,tip); ctx.rotate(.2)
    palm(ctx,50,46,c)
    // C shape / cup hand
    fing(ctx,-20,-20,[{dx:-8,dy:-18},{dx:-2,dy:-10}],c,3.5,5)
    fing(ctx,-6,-26,[{dx:-1,dy:-20},{dx:2,dy:-12}],c,3.5,5)
    fing(ctx,6,-26,[{dx:2,dy:-20},{dx:4,dy:-12}],c,3.5,5)
    fing(ctx,18,-22,[{dx:8,dy:-16},{dx:6,dy:-10}],c,3.5,5)
    fing(ctx,-24,-12,[{dx:-14,dy:-10},{dx:-8,dy:-6}],c,3.5,5)
    ctx.restore()
  },

  Sleep: (ctx,c,t) => {
    // Hand closes over eyes / flat hand tilts down
    const droop=Math.sin(t*1.5)*.15
    ctx.save(); ctx.rotate(droop)
    palm(ctx,52,46,c)
    fingers4(ctx,c)
    thumb(ctx,'L',c)
    ctx.restore()
  },

  Hurt: (ctx,c,t) => {
    // Both index fingers point at each other and touch
    const gap=Math.abs(Math.sin(t*4))*10
    ctx.save()
    ;[-1,1].forEach(side => {
      ctx.save(); ctx.translate(side*(20+gap),0); ctx.rotate(side*1.4)
      palm(ctx,36,34,c,2.5)
      fing(ctx,-4,-22,[{dx:0,dy:-22},{dx:0,dy:-16},{dx:0,dy:-11}],c,3,4)
      knuck(ctx,6,-18,6,c,2.5); knuck(ctx,14,-16,5,c,2.5); knuck(ctx,22,-14,4,c,2.5)
      ctx.restore()
    })
    ctx.restore()
  },

  Happy: (ctx,c,t) => {
    // Flat hand circles on chest, upward
    const ox=Math.cos(t*4)*10, oy=Math.sin(t*4)*-8+Math.abs(Math.sin(t*4))*-4
    ctx.save(); ctx.translate(ox,oy)
    palm(ctx,52,46,c); fingers4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
  },

  Sad: (ctx,c,t) => {
    // Both hands flat, move down face
    const drop=Math.abs(Math.sin(t*2))*8
    ctx.save(); ctx.translate(0,drop)
    palm(ctx,52,46,c); fingers4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
  },

  Angry: (ctx,c,t) => {
    // Claw hand
    const claw=Math.sin(t*3)*.1
    ctx.save(); ctx.rotate(claw)
    palm(ctx,52,46,c)
    ;[[-18,-26],[-6,-28],[6,-28],[18,-26]].forEach(([bx,by]) => {
      fing(ctx,bx,by,[{dx:bx*.1,dy:-18},{dx:bx*.3,dy:-8}],c,3.5,5)
    })
    fing(ctx,-24,-14,[{dx:-12,dy:-8},{dx:-8,dy:-2}],c,3.5,5)
    ctx.restore()
  },

  Friend: (ctx,c,t) => {
    // Index fingers hook together
    const bob=Math.sin(t*3)*4
    ctx.save(); ctx.translate(0,bob)
    ;[-1,1].forEach(side => {
      ctx.save(); ctx.translate(side*18,0); ctx.rotate(side*.4)
      palm(ctx,36,34,c,2.5)
      fing(ctx,-4,-22,[{dx:0,dy:-22},{dx:4*side,dy:-12}],c,3,4)
      knuck(ctx,6,-18,5,c,2.5); knuck(ctx,13,-16,4,c,2.5); knuck(ctx,20,-14,3,c,2.5)
      ctx.restore()
    })
    ctx.restore()
  },

  Family: (ctx,c,t) => {
    // F shape both hands form circle
    const rx=Math.cos(t*1.5)*4, ry=Math.sin(t*1.5)*4
    ctx.save(); ctx.translate(rx,ry)
    palm(ctx,52,46,c)
    fing(ctx,-18,-26,[{dx:-6,dy:-16},{dx:-2,dy:-10}],c,3.5,5) // thumb pinch
    fing(ctx,-6,-28,[{dx:-2,dy:-20},{dx:-1,dy:-13}],c,3.5,5)
    fing(ctx,6,-28,[{dx:2,dy:-20},{dx:1,dy:-13}],c,3.5,5)
    fing(ctx,18,-24,[{dx:6,dy:-16},{dx:3,dy:-10}],c,3.5,5)
    fing(ctx,-22,-14,[{dx:-10,dy:-12},{dx:-4,dy:-8}],c,3.5,5)
    ctx.restore()
  },

  Name: (ctx,c,t) => {
    // N shape - middle+index crossed tap
    const tap=Math.abs(Math.sin(t*4))*-6
    ctx.save(); ctx.translate(0,tap)
    palm(ctx,50,44,c)
    fing(ctx,-10,-26,[{dx:-1,dy:-26},{dx:0,dy:-18},{dx:0,dy:-12}],c,3.5,5)
    fing(ctx,  2,-28,[{dx: 2,dy:-27},{dx:1,dy:-19},{dx:1,dy:-13}],c,3.5,5)
    knuck(ctx,14,-20,7,c); knuck(ctx,22,-16,5,c)
    thumb(ctx,'L',c)
    ctx.restore()
  },

  Where: (ctx,c,t) => {
    // Index finger wags side to side
    const wag=Math.sin(t*5)*14
    ctx.save(); ctx.translate(wag,0)
    palm(ctx,50,44,c)
    fing(ctx,-4,-26,[{dx:0,dy:-28},{dx:0,dy:-20},{dx:0,dy:-13}],c,3.5,5)
    knuck(ctx,8,-20,7,c); knuck(ctx,17,-18,6,c); knuck(ctx,25,-14,5,c)
    thumb(ctx,'L',c)
    ctx.restore()
  },

  What: (ctx,c,t) => {
    // Open hand, slight shrug rotate
    const r=Math.sin(t*3)*.18
    ctx.save(); ctx.rotate(r)
    palm(ctx,52,48,c); fingers4(ctx,c); thumb(ctx,'L',c)
    ctx.restore()
  },

  Who: (ctx,c,t) => {
    // L shape at chin - index up, thumb out
    ctx.save()
    palm(ctx,50,44,c)
    fing(ctx,-4,-26,[{dx:0,dy:-28},{dx:0,dy:-20},{dx:0,dy:-13}],c,3.5,5)
    knuck(ctx,8,-20,7,c); knuck(ctx,17,-18,6,c); knuck(ctx,25,-14,5,c)
    fing(ctx,-22,-14,[{dx:-16,dy:-4},{dx:-12,dy:2}],c,3.5,5) // thumb
    ctx.restore()
  },

  How: (ctx,c,t) => {
    // Both fists knuckles together, roll outward
    const roll=Math.sin(t*3)*.3
    ctx.save()
    ;[-1,1].forEach(side=>{
      ctx.save(); ctx.translate(side*22,0); ctx.rotate(side*roll)
      palm(ctx,38,38,c,3); fist4(ctx,c,2.5)
      ctx.restore()
    })
    ctx.restore()
  },

  Want: (ctx,c,t) => {
    // Both open claw hands pull toward self
    const pull=Math.sin(t*3)*8
    ctx.save(); ctx.translate(pull,0)
    ;[-1,1].forEach(side=>{
      ctx.save(); ctx.translate(side*24,0)
      palm(ctx,40,38,c,3)
      ;[[-14,-22],[-4,-24],[6,-24],[16,-20]].forEach(([bx,by])=>{
        fing(ctx,bx,by,[{dx:bx*.15,dy:-14},{dx:bx*.3,dy:-6}],c,3,4)
      })
      ctx.restore()
    })
    ctx.restore()
  },
}

// ─── Idle hands ──────────────────────────────────────────────────
function idleHands(ctx, W, H, sc, t) {
  const b=Math.sin(t*1.2)*3*sc
  const col='#aaa'
  ;[[W*.3, H*.72, false],[W*.7, H*.72, true]].forEach(([cx,cy,flip])=>{
    ctx.save()
    ctx.translate(cx, cy+b)
    ctx.scale(sc, sc)
    if(flip) ctx.scale(-1,1)
    palm(ctx,48,44,col,2.5)
    ;[[-18,-22],[-6,-24],[6,-24],[18,-22]].forEach(([bx,by])=>{
      fing(ctx,bx,by,[{dx:bx*.05,dy:-20},{dx:0,dy:-14},{dx:0,dy:-10}],col,2.5,4)
    })
    fing(ctx,-24,-12,[{dx:-14,dy:-10},{dx:-8,dy:-6}],col,2.5,4)
    ctx.restore()
  })
}

// ─── Main component ───────────────────────────────────────────────
export default function AvatarCanvas({ currentSign, isAnimating }) {
  const canvasRef = useRef(null)
  const rafRef    = useRef(null)
  const tRef      = useRef(0)
  const signRef   = useRef(null)

  useEffect(()=>{ signRef.current = currentSign||null },[currentSign,isAnimating])

  useEffect(()=>{
    const canvas = canvasRef.current
    if(!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = ()=>{
      const dpr=window.devicePixelRatio||1
      const w=canvas.parentElement.clientWidth
      const h=canvas.parentElement.clientHeight
      canvas.width=w*dpr; canvas.height=h*dpr
      canvas.style.width=w+'px'; canvas.style.height=h+'px'
      ctx.setTransform(dpr,0,0,dpr,0,0)
    }
    resize()
    const ro=new ResizeObserver(resize)
    ro.observe(canvas.parentElement)

    const loop=()=>{
      rafRef.current=requestAnimationFrame(loop)
      tRef.current+=0.016
      const t=tRef.current
      const W=canvas.clientWidth, H=canvas.clientHeight
      const sign=signRef.current
      const drawFn=sign?DRAWS[sign]:null
      const color=sign?(SIGN_COLORS[sign]||'#4CAF50'):'#aaa'
      const sc=Math.min(W,H)/380

      ctx.clearRect(0,0,W,H)

      // Background
      const bg=ctx.createLinearGradient(0,0,0,H)
      bg.addColorStop(0,'#f8f8f4'); bg.addColorStop(1,'#eeeeea')
      ctx.fillStyle=bg; ctx.fillRect(0,0,W,H)

      // Dot grid
      ctx.fillStyle='rgba(0,0,0,0.022)'
      for(let gx=20;gx<W;gx+=30) for(let gy=20;gy<H;gy+=30){
        ctx.beginPath(); ctx.arc(gx,gy,1,0,Math.PI*2); ctx.fill()
      }

      if(drawFn){
        // Glow
        const glow=Math.sin(t*3)*.2+.8
        const rg=ctx.createRadialGradient(W/2,H*.65,0,W/2,H*.65,W*.45)
        rg.addColorStop(0,color+'28'); rg.addColorStop(1,'transparent')
        ctx.fillStyle=rg; ctx.globalAlpha=glow; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1

        ctx.save()
        ctx.translate(W/2, H*.72)
        ctx.scale(sc,sc)
        drawFn(ctx,color,t)
        ctx.restore()
      } else {
        idleHands(ctx,W,H,sc,t)
      }

      // Label
      ctx.save(); ctx.textAlign='center'
      if(sign){
        const emoji=SIGN_EMOJIS[sign]||''
        const label=`${emoji}  ${sign}`
        const fs=Math.max(14,Math.round(15*sc))
        ctx.font=`700 ${fs}px "DM Sans",system-ui,sans-serif`
        const tw=ctx.measureText(label).width
        const px=18,py=9
        const bx=W/2-tw/2-px, by=H-fs-py*2-14
        ctx.fillStyle=color; ctx.globalAlpha=.9
        ctx.beginPath()
        if(ctx.roundRect) ctx.roundRect(bx,by,tw+px*2,fs+py*2,999)
        else ctx.rect(bx,by,tw+px*2,fs+py*2)
        ctx.fill(); ctx.globalAlpha=1
        ctx.fillStyle='#fff'
        ctx.fillText(label,W/2,by+fs+py*.9)
      } else {
        ctx.font=`${Math.max(11,Math.round(12*sc))}px "DM Sans",system-ui,sans-serif`
        ctx.fillStyle='#bbb'
        ctx.fillText('Waiting for sign…',W/2,H-16)
      }
      ctx.restore()
    }
    loop()
    return ()=>{ cancelAnimationFrame(rafRef.current); ro.disconnect() }
  },[])

  return (
    <div style={{width:'100%',height:340,background:BG,position:'relative'}}>
      <canvas ref={canvasRef} style={{display:'block',width:'100%',height:'100%'}} />
    </div>
  )
}