import { animate, AnimatePresence, motion, useInView } from 'motion/react'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'

export type Horizon = 0 | 1 | 2
export const HORIZONS = ['Now', 'Q2 2027', 'Q4 2027'] as const
export const HorizonCtx = createContext<{ h: Horizon; setH: (h: Horizon) => void }>({ h: 0, setH: () => {} })
export const useHorizon = () => useContext(HorizonCtx)

export const spring = { type: 'spring', stiffness: 380, damping: 32, mass: 0.8 } as const
export const ease = [0.22, 1, 0.36, 1] as const

/** Number that rolls up when it scrolls into view (transitions.dev "number pop-in"). */
export function NumberRoll({ to, decimals = 0, prefix = '', suffix = '', duration = 1.1 }: { to: number; decimals?: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    const el = ref.current
    const c = animate(0, to, {
      duration,
      ease,
      onUpdate: v => { el.textContent = prefix + v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix },
    })
    return () => c.stop()
  }, [inView, to, decimals, prefix, suffix, duration])
  return <span ref={ref}>{prefix}0{suffix}</span>
}

/** Text that swaps with a blur (transitions.dev "text states swap"). */
export function TextSwap({ text, className }: { text: string; className?: string }) {
  return (
    <span style={{ display: 'inline-grid' }} className={className}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
          transition={{ duration: 0.35, ease }}
          style={{ gridArea: '1 / 1' }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Fade-up stagger container. */
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
}
export const rise = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease } },
}

/** Magnetic hover pull (beUI). */
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [p, setP] = useState({ x: 0, y: 0 })
  return (
    <motion.div
      ref={ref}
      style={{ display: 'inline-flex' }}
      animate={p}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      onMouseMove={e => {
        const r = ref.current!.getBoundingClientRect()
        setP({ x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength })
      }}
      onMouseLeave={() => setP({ x: 0, y: 0 })}
    >
      {children}
    </motion.div>
  )
}

/** Small "horizon" badge showing which release a feature arrives in. */
export function Since({ h }: { h: Horizon }) {
  if (h === 0) return null
  return (
    <span className="chip line" style={{ height: 20, fontSize: 11, gap: 5 }}>
      <span className="dot live" style={{ width: 6, height: 6 }} />
      {HORIZONS[h]}
    </span>
  )
}

export function Typewriter({ text, speed = 14, onDone }: { text: string; speed?: number; onDone?: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    const id = setInterval(() => {
      setN(v => {
        if (v >= text.length) { clearInterval(id); onDone?.(); return v }
        return v + 3
      })
    }, speed)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return <>{text.slice(0, n)}</>
}

/** True on phone-width screens; follows resizes and rotation. */
export function useNarrow(max = 640) {
  const q = `(max-width: ${max}px)`
  const [n, setN] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q); const on = () => setN(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, [q])
  return n
}

/** Roadmap tag for features that are not in the first release. */
export function Planned({ q, style }: { q: 'Q2' | 'Q3'; style?: CSSProperties }) {
  return <span className="chip line" style={{ height: 22, fontSize: 11, gap: 5, color: 'var(--cii)', borderColor: '#c9d6ee', background: '#f3f6fc', fontWeight: 500, whiteSpace: 'nowrap', letterSpacing: 'normal', fontFamily: 'var(--text)', lineHeight: 1, ...style }}>Roadmap · planned for {q} 2027</span>
}
