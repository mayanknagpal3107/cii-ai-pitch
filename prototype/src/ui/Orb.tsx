import { useEffect, useRef } from 'react'

/** CII AI's orb: a particle sphere on canvas (adapted from Mayank's SeedToScale orb).
 *  Moods change size, spin, grain and breathing; the pointer pushes particles, a click sends a ripple. */
export type OrbMood = 'idle' | 'listening' | 'thinking' | 'responding' | 'happy' | 'curious' | 'concerned' | 'excited'
/* emotions are read from motion first, colour second:
   happy hops, curious tilts and looks around, concerned shrinks and droops, excited spins fast and sends out rings */
type M = { r: number; speed: number; grain: number; breath: number; breathHz: number; color: number[]; hop: number; hopHz: number; tilt: number; droop: number; pulse: number }
const base = { hop: 0, hopHz: 0, tilt: 0, droop: 0, pulse: 0 }
const MOODS: Record<OrbMood, M> = {
  idle: { ...base, r: 0.78, speed: 0.14, grain: 0, breath: 0.015, breathHz: 0.8, color: [58, 57, 57] },
  listening: { ...base, r: 0.85, speed: 0.09, grain: 0.05, breath: 0.02, breathHz: 0.6, color: [58, 57, 57] },
  thinking: { ...base, r: 0.6, speed: 0.6, grain: 0.16, breath: 0.05, breathHz: 2.4, color: [51, 50, 47] },
  responding: { ...base, r: 0.8, speed: 0.2, grain: 0.42, breath: 0.022, breathHz: 1.3, color: [60, 60, 60] },
  happy: { ...base, r: 0.8, speed: 0.22, grain: 0.04, breath: 0.03, breathHz: 1.6, color: [150, 98, 20], hop: 0.09, hopHz: 2.2 },
  curious: { ...base, r: 0.78, speed: 0.05, grain: 0.06, breath: 0.02, breathHz: 0.9, color: [92, 60, 170], tilt: 0.55 },
  concerned: { ...base, r: 0.66, speed: 0.06, grain: 0.02, breath: 0.012, breathHz: 0.5, color: [168, 32, 38], droop: 0.14 },
  excited: { ...base, r: 0.86, speed: 0.9, grain: 0.12, breath: 0.04, breathHz: 3, color: [34, 72, 160], hop: 0.04, hopHz: 3.2, pulse: 1 },
}
export const MOOD_LABEL: Record<OrbMood, string> = {
  idle: 'calm', listening: 'listening', thinking: 'thinking', responding: 'speaking', happy: 'pleased', curious: 'curious', concerned: 'concerned', excited: 'excited',
}

export default function Orb({ mood = 'idle', particles = 1600, size, className, onClick, label = 'CII AI' }: {
  mood?: OrbMood; particles?: number; size?: number; className?: string; onClick?: () => void; label?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const moodRef = useRef(mood)
  useEffect(() => { moodRef.current = mood }, [mood])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const pts: { x: number; y: number; z: number; s: number }[] = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < particles; i++) {
      const y = 1 - (i / (particles - 1)) * 2, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = golden * i
      const k = 0.93 + (((i * 2654435761) >>> 0) % 1000) / 1000 * 0.12
      pts.push({ x: Math.cos(th) * rad * k, y: y * k, z: Math.sin(th) * rad * k, s: 0.6 + (((i * 40503) >>> 0) % 997) / 997 * 2.3 })
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const mouse = { x: -1e5, y: -1e5 }
    const ripples: { x: number; y: number; t: number }[] = []
    const st = { ...MOODS.idle, color: [...MOODS.idle.color] }
    let raf = 0, rot = 0, last = 0, lastPulse = 0
    const fit = () => { const w = cv.clientWidth || 120; cv.width = w * dpr; cv.height = w * dpr }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(cv)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const frame = (now: number) => {
      const t = now / 1000, dt = last ? Math.min(0.1, t - last) : 0.016
      last = t
      const m = MOODS[moodRef.current] || MOODS.idle
      const L = reduce ? 1 : 0.055
      st.r += (m.r - st.r) * L; st.speed += (m.speed - st.speed) * L; st.grain += (m.grain - st.grain) * L
      st.breath += (m.breath - st.breath) * L; st.breathHz += (m.breathHz - st.breathHz) * L
      st.hop += (m.hop - st.hop) * L; st.hopHz += (m.hopHz - st.hopHz) * L; st.tilt += (m.tilt - st.tilt) * L; st.droop += (m.droop - st.droop) * L; st.pulse += (m.pulse - st.pulse) * L
      for (let c = 0; c < 3; c++) st.color[c] += (m.color[c] - st.color[c]) * L
      rot += st.speed * dt
      const W = cv.width, H = cv.height, cx = W / 2
      const hopY = reduce ? 0 : Math.abs(Math.sin(t * Math.PI * st.hopHz / 2)) * st.hop * H
      const cy = H / 2 + st.droop * H * 0.18 - hopY
      if (!reduce && st.pulse > 0.5 && now - lastPulse > 1100) { ripples.push({ x: cx, y: cy, t: now }); lastPulse = now }
      const R = (W / 2) * st.r * (1 + Math.sin(t * st.breathHz) * st.breath)
      const [r, g, b] = st.color.map(v => Math.round(v))
      const fill = `rgb(${r},${g},${b})`
      ctx.clearRect(0, 0, W, H)
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05)
      grad.addColorStop(0, `rgba(${r},${g},${b},0.10)`); grad.addColorStop(0.55, `rgba(${r},${g},${b},0.03)`); grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H)
      const mx = mouse.x > -1e4 ? (mouse.x - cx) / W : 0, my = mouse.y > -1e4 ? (mouse.y - cy) / H : 0
      const look = reduce ? 0 : Math.sin(t * 0.9) * st.tilt
      const yaw = rot + mx * 0.55 + look, pitch = -0.22 + my * 0.45 + st.tilt * 0.35 * Math.sin(t * 0.6) - st.droop * 1.4
      const sy = Math.sin(yaw), cyw = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch)
      const push = R * 0.5, dot = Math.max(W / 760, 0.2)
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        const x1 = p.x * cyw + p.z * sy
        let z1 = -p.x * sy + p.z * cyw
        const y1 = p.y * cp - z1 * sp
        z1 = p.y * sp + z1 * cp
        const persp = 1.6 / (1.6 + z1 * 0.9)
        const squash = st.hop > 0.01 ? 1 - (st.hop * 1.6) * (1 - hopY / (st.hop * H + 1e-6)) * 0.5 : 1
        let px = cx + x1 * R * persp * (2 - squash), py = cy + y1 * R * persp * squash * (1 - st.droop * 0.35 * (y1 < 0 ? 1 : 0))
        const depth = (1 - z1) / 2
        let glow = 0
        if (st.grain > 0.01) { px += Math.sin(t * 17 + i * 13.7) * st.grain * R * 0.045; py += Math.cos(t * 15 + i * 9.3) * st.grain * R * 0.045 }
        const dx = px - mouse.x, dy = py - mouse.y, d = Math.hypot(dx, dy)
        if (d < push) { const k = 1 - d / push, a = k * k * R * 0.13; px += (dx / (d || 1)) * a; py += (dy / (d || 1)) * a; glow = k * 0.55 }
        for (const rp of ripples) {
          const age = (now - rp.t) / 900
          if (age >= 1) continue
          const ring = age * R * 1.7, dd = Math.hypot(px - rp.x, py - rp.y), w = 1 - Math.min(1, Math.abs(dd - ring) / (R * 0.16))
          if (w > 0) { const a = w * (1 - age) * R * 0.11; px += ((px - rp.x) / (dd || 1)) * a; py += ((py - rp.y) / (dd || 1)) * a; glow = Math.max(glow, w * (1 - age) * 0.8) }
        }
        let alpha = 0.16 + depth * 0.74 + glow * 0.45
        if (st.grain > 0.01) alpha *= 1 + Math.sin(t * 11 + i * 3.1) * 0.3 * st.grain
        ctx.globalAlpha = Math.max(0.04, Math.min(1, alpha * (W < 200 ? 1.15 : 0.85)))
        ctx.fillStyle = fill
        ctx.beginPath(); ctx.arc(px, py, p.s * persp * dot * (1 + glow * 0.6), 0, 6.2832); ctx.fill()
      }
      ctx.globalAlpha = 1
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 950) ripples.splice(i, 1)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const pos = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr } }
    const move = (e: PointerEvent) => { const p = pos(e); mouse.x = p.x; mouse.y = p.y }
    const leave = () => { mouse.x = -1e5; mouse.y = -1e5 }
    const down = (e: PointerEvent) => { const p = pos(e); ripples.push({ ...p, t: performance.now() }) }
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerleave', leave); cv.addEventListener('pointerdown', down)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('pointerdown', down) }
  }, [particles])

  return (
    <div className={className} style={size ? { width: size, height: size, flex: 'none' } : undefined}
      onClick={onClick} role={onClick ? 'button' : 'img'} aria-label={label} tabIndex={onClick ? 0 : undefined}
      onKeyDown={e => { if (onClick && e.key === 'Enter') onClick() }}>
      <canvas ref={ref} style={{ width: '100%', aspectRatio: '1 / 1', display: 'block', cursor: onClick ? 'pointer' : 'default' }} aria-hidden />
    </div>
  )
}
