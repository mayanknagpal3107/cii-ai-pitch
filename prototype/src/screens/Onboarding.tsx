import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, useEffect, useRef } from 'react'
import { Check, ArrowRight, ArrowUp, Mic, Sun, Search, Paperclip, X, FileText, BellRing, MessageCircle } from 'lucide-react'
import { ease, spring, NumberRoll, TextSwap } from '../ui/kit'
import { indiaDots, indiaPath, project, PLACES } from '../ui/india'
import { ADVISORS, AdvisorIcon } from '../ui/advisors'
import type { Route } from '../App'
import { readAuth, type AuthSession } from './Auth'

type Node = { id: string; label: string; group: 'Company' | 'Products' | 'Markets' | 'Challenges' | 'Goals' | 'Interests' | 'Working style' }

const BASE_KNOWN = [
  { k: 'You', v: 'Rakesh Gupta · Managing Director', s: 'MD', src: 'Your login' },
  { k: 'Company', v: 'Gupta Precision Forgings Pvt Ltd', s: 'Gupta Forgings', src: 'MyCII membership #NR-48213' },
  { k: 'Location', v: 'Sector 24, Faridabad, Haryana', s: 'Faridabad', src: 'GST registration' },
  { k: 'Size', v: '140 employees · ₹38 Cr turnover', s: '₹38 Cr · 140 people', src: 'MyCII profile' },
  { k: 'Sector', v: 'Engineering · Auto components · Forging', s: 'Auto components', src: 'MyCII profile' },
  { k: 'Category', v: 'Small enterprise (MSME) · Udyam registered', s: 'MSME · Small', src: 'Udyam' },
  { k: 'Membership', v: 'CII member since 2019 · Northern Region, Haryana', s: 'CII North', src: 'MyCII' },
  { k: 'Products', v: 'HS 7326.19 forgings · 7307.91 flanges · 8708.99 auto parts', s: 'Forgings · flanges · auto parts', src: 'Your last 2 shipping bills' },
]

/* after LinkedIn / Google sign-in, the same facts come from the login, enrichment and the email domain */
const PROVIDER: Record<AuthSession['method'], string> = { google: 'Google', linkedin: 'LinkedIn', email: 'Verified email', phone: 'Verified mobile' }
const withAuth = (a: AuthSession | null) => !a ? BASE_KNOWN : BASE_KNOWN.map(x => {
  const src: Record<string, string> = {
    You: `${PROVIDER[a.method]} + enrichment`, Company: `guptaprecision.in${a.mode === 'login' ? ' · MyCII #NR-48213' : ''}`,
    Location: 'Company website · GST', Size: 'Domain lookup (est.)', Sector: 'Domain lookup',
  }
  if (x.k === 'Membership' && a.mode === 'signup') return { ...x, v: 'Not a member yet · application started', s: 'Applying', src: 'MyCII check' }
  return src[x.k] ? { ...x, src: src[x.k] } : x
})
let KNOWN = BASE_KNOWN


/* ---------------- the CII brain ---------------- */
function Brain({ nodes, thinking, open, onToggle }: { nodes: Node[]; thinking: boolean; open: boolean; onToggle: () => void }) {
  const W = 520, H = 520, cx = W / 2, cy = H / 2
  const groups = ['Company', 'Products', 'Markets', 'Challenges', 'Goals', 'Interests', 'Working style'] as const
  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [gulp, setGulp] = useState(0)
  const prev = useRef(nodes.length)
  useEffect(() => { if (nodes.length > prev.current) setGulp(g => g + 1); prev.current = nodes.length }, [nodes.length])
  const ring = useMemo(() => {
    const pts: { x: number; y: number; r: number; o: number }[] = []
    for (let i = 0; i < 520; i++) {
      const t = i / 520, inc = Math.acos(1 - 2 * t), az = Math.PI * (1 + Math.sqrt(5)) * i
      const x = Math.sin(inc) * Math.cos(az), y = Math.sin(inc) * Math.sin(az), z = Math.cos(inc)
      pts.push({ x: x * 92, y: y * 92, r: 1.1 + (z + 1) * 0.9, o: 0.15 + (z + 1) * 0.35 })
    }
    return pts
  }, [])
  // the core grows with what it knows, and the orbit opens when expanded
  const grow = 0.78 + Math.min(nodes.length, 24) * 0.012
  const spread = open ? 1 : 0.72
  const placed = nodes.map(n => {
    const gi = groups.indexOf(n.group)
    const same = nodes.filter(m => m.group === n.group)
    const k = same.indexOf(n)
    const base = (gi / groups.length) * Math.PI * 2 - Math.PI / 2
    const ang = base + (k - (same.length - 1) / 2) * Math.min(0.36, (Math.PI * 2 / groups.length) * 0.62 / Math.max(1, same.length - 1))
    const rad = (158 + (k % 2) * 62) * spread
    return { ...n, x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad }
  })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxHeight: '100%', overflow: 'visible', cursor: 'pointer' }} onClick={onToggle}
      role="button" aria-label={open ? 'Collapse what CII AI is learning' : 'Expand what CII AI is learning'}>
      {/* breathing core: slow breath while idle, faster while thinking, a gulp on each new signal */}
      <motion.g key={gulp} initial={{ scale: gulp ? 1.14 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 9 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <motion.g animate={{ scale: thinking ? [grow * 0.95, grow * 1.06, grow * 0.95] : [grow, grow * 1.025, grow] }}
          transition={{ duration: thinking ? 1.1 : 3.2, repeat: Infinity, ease: 'easeInOut' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <g transform={`translate(${cx} ${cy})`}>
            <motion.g animate={{ rotate: 360 }} transition={{ duration: thinking ? 14 : 60, repeat: Infinity, ease: 'linear' }}>
              {ring.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#0a0a0a" opacity={p.o} />)}
            </motion.g>
          </g>
        </motion.g>
      </motion.g>
      {[130, 200, 250].map(r => <motion.circle key={r} cx={cx} cy={cy} animate={{ r: r * spread, opacity: open ? 1 : 0.5 }} transition={spring} fill="none" stroke="#e7e5e4" strokeDasharray="2 6" />)}
      <AnimatePresence>
        {open && groups.map((g, gi) => {
          const a = (gi / groups.length) * Math.PI * 2 - Math.PI / 2
          const on = focus === g
          return (
            <motion.text key={g} initial={{ opacity: 0 }} animate={{ opacity: focus && !on ? 0.35 : 1 }} exit={{ opacity: 0 }}
              x={cx + Math.cos(a) * 268} y={cy + Math.sin(a) * 268 + 4} textAnchor="middle"
              onClick={e => { e.stopPropagation(); setFocus(on ? null : g) }}
              style={{ font: `${on ? 700 : 500} 10.5px var(--mono)`, fill: on ? '#0a0a0a' : '#a1a1aa', cursor: 'pointer' }}>{g.toUpperCase()}</motion.text>
          )
        })}
      </AnimatePresence>
      {placed.map(n => {
        const dim = focus && n.group !== focus
        const showLabel = (open && !dim) || hover === n.id
        return (
          <motion.g key={n.id} initial={{ opacity: 0 }} animate={{ opacity: dim ? 0.2 : 1 }}
            onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)}>
            <motion.line x1={cx} y1={cy} stroke="#0a0a0a" strokeOpacity={0.14} initial={{ x2: cx, y2: cy }} animate={{ x2: n.x, y2: n.y }} transition={spring} />
            <motion.circle r={open ? 4 : 3.2} fill="#0a0a0a" initial={{ cx, cy }} animate={{ cx: n.x, cy: n.y }} transition={spring} />
            <motion.circle r={12} fill="transparent" animate={{ cx: n.x, cy: n.y }} transition={spring} />
            <AnimatePresence>
              {showLabel && (
                <motion.foreignObject initial={{ opacity: 0 }} animate={{ opacity: 1, x: n.x - 60, y: n.y + 6 }} exit={{ opacity: 0 }} width={120} height={40} style={{ pointerEvents: 'none' }}>
                  <div style={{ textAlign: 'center', fontSize: 11, lineHeight: 1.25, color: '#3f3f46', fontWeight: 500 }}>{n.label}</div>
                </motion.foreignObject>
              )}
            </AnimatePresence>
          </motion.g>
        )
      })}
    </svg>
  )
}

/* ---------------- the ecosystem map moment ---------------- */
function EcosystemMap({ onDone }: { onDone: () => void }) {
  const W = 760, H = 760
  const dots = useMemo(() => indiaDots(0.42), [])
  const members = useMemo(() => dots.map((d, i) => ({ d, lit: (i * 7919) % 13 < 4 })), [dots])
  const outline = useMemo(() => indiaPath(W, H), [])
  const [hx, hy] = project(PLACES.home.lon, PLACES.home.lat, W, H)
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const t = [setTimeout(() => setPhase(1), 900), setTimeout(() => setPhase(2), 2200), setTimeout(() => setPhase(3), 4200)]
    return () => t.forEach(clearTimeout)
  }, [])
  const status = ['Locating you in the CII network…', 'Matching 9,214 members to your products…', 'Connecting advisors, chapters, policies and tenders…', 'Your CII is ready.'][phase]
  const counts = [
    { n: 312, l: 'relevant members' }, { n: 27, l: 'open tenders' }, { n: 14, l: 'policies you must watch' }, { n: 9, l: 'events this quarter' }, { n: 6, l: 'advisors assigned' },
  ]
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
      style={{ position: 'absolute', inset: 0, background: '#0b0b0c', color: '#fff', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', overflow: 'hidden' }}>
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', padding: 24 }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 720, maxHeight: '100%' }}>
          <motion.path d={outline} fill="none" stroke="#3f3f46" strokeWidth={1} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 2.2, ease }} />
          {members.map(({ d, lit }, i) => {
            const [x, y] = project(d[0], d[1], W, H)
            const dist = Math.hypot(x - hx, y - hy)
            return (
              <motion.circle key={i} cx={x} cy={y} r={lit ? 2.1 : 1.5}
                fill={lit && phase >= 1 ? '#fff' : '#5b5b63'}
                initial={{ opacity: 0, scale: 0 }} animate={{ opacity: lit && phase >= 1 ? 0.95 : 0.7, scale: 1 }}
                transition={{ delay: dist / 900, duration: 0.5 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
            )
          })}
          {phase >= 2 && PLACES.links.map((p, i) => {
            const [x, y] = project(p.lon, p.lat, W, H)
            const mx = (x + hx) / 2 + (y - hy) * 0.18, my = (y + hy) / 2 - (x - hx) * 0.18
            return (
              <g key={p.name}>
                <motion.path d={`M ${hx} ${hy} Q ${mx} ${my} ${x} ${y}`} fill="none" stroke="url(#arc)" strokeWidth={1.2}
                  initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: i * 0.12, duration: 0.9, ease }} />
                <motion.circle cx={x} cy={y} r={4} fill="#fff" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.12 + 0.8, ...spring }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                <motion.text x={x + 8} y={y + 3} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12 + 1 }} style={{ font: '500 10px var(--mono)', fill: '#a1a1aa' }}>{p.kind}</motion.text>
              </g>
            )
          })}
          {phase >= 2 && (
            <motion.path d={`M ${hx} ${hy} C ${hx - 200} ${hy - 160}, ${-40} ${hy - 200}, ${-60} ${hy - 120}`} fill="none" stroke="#8b5cf6" strokeWidth={1.2} strokeDasharray="3 4"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.6, duration: 1.2 }} />
          )}
          {phase >= 2 && <motion.text x={6} y={hy - 132} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }} style={{ font: '500 10px var(--mono)', fill: '#c4b5fd' }}>EU buyers →</motion.text>}
          <defs>
            <linearGradient id="arc" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient>
          </defs>
          {phase >= 1 && [0, 1, 2].map(k => (
            <motion.circle key={k} cx={hx} cy={hy} r={6} fill="none" stroke="#fff" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 6, opacity: 0 }}
              transition={{ duration: 2.4, repeat: Infinity, delay: k * 0.8 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          ))}
          <circle cx={hx} cy={hy} r={6} fill="#fff" />
          <text x={hx + 12} y={hy - 8} style={{ font: '600 12px var(--text)', fill: '#fff' }}>You · Faridabad</text>
        </svg>
      </div>
      <div style={{ borderLeft: '1px solid #1f1f22', padding: 32, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="meta" style={{ color: '#71717a' }}>CII AI · mapping your ecosystem</div>
        <div style={{ fontFamily: 'var(--display)', fontSize: 28, lineHeight: 1.15, letterSpacing: '-0.02em', minHeight: 66 }}><TextSwap text={status} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {counts.map((c, i) => (
            <motion.div key={c.l} initial={{ opacity: 0, x: 12 }} animate={phase >= 2 ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.3 + i * 0.15, duration: 0.5, ease }}
              style={{ display: 'flex', alignItems: 'baseline', gap: 12, borderBottom: '1px solid #1f1f22', paddingBottom: 10 }}>
              <span style={{ fontFamily: 'var(--display)', fontWeight: 300, fontSize: 30, width: 70 }}>{phase >= 2 ? <NumberRoll to={c.n} /> : 0}</span>
              <span style={{ color: '#a1a1aa' }}>{c.l}</span>
            </motion.div>
          ))}
        </div>
        <AnimatePresence>
          {phase >= 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 6 }}>{ADVISORS.map(a => <AdvisorIcon key={a.id} id={a.id} size={34} />)}</div>
              <button className="btn" style={{ background: '#fff', color: '#0a0a0a', height: 44 }} onClick={onDone}>Open my CII <ArrowRight size={15} /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

/* ---------------- conversational onboarding ---------------- */
const EXPORT = ['Yes, regularly', 'A little', 'Not yet, but I want to', 'No']
const MARKETS = ['USA', 'European Union', 'UK', 'Middle East', 'Southeast Asia', 'Africa', 'Latin America']
const CERTS = ['ISO 9001', 'IATF 16949', 'ISO 14001', 'ZED certified', 'BIS', 'None yet']
const INTERESTS = ['Policy updates', 'Events and trade fairs', 'Buyer connects', 'Tenders', 'Training and skilling', 'Reports and research', 'Mentoring']
const CHALLENGES = ['Finding new buyers', 'BIS and CBAM compliance', 'Entering export markets', 'Working capital', 'Skilled workforce', 'Winning tenders', 'Rising input costs']
const GOALS = ['Export to the EU', 'Become a Tier-1 supplier', 'Win government contracts', 'Double revenue', 'Go green / net zero']
const APPROACH = [
  { id: 'brief', icon: Sun, t: 'Brief me every morning', d: 'A 2-minute brief at 8 AM: what changed and what to do.' },
  { id: 'alert', icon: BellRing, t: 'Only when something important happens', d: 'Deadlines, tenders and buyers that match you.' },
  { id: 'ask', icon: MessageCircle, t: 'Only when I ask', d: 'I stay quiet until you message me.' },
]
const CHANNELS = ['CII AI app', 'WhatsApp', 'Email', 'Voice, in Hindi']

type Widget = 'start' | 'form' | 'known' | 'export' | 'markets' | 'certs' | 'interests' | 'challenges' | 'goals' | 'approach' | 'channels' | 'plan' | null
type Msg = { id: number; who: 'ai' | 'me'; text: string; widget?: Widget }

function Stream({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0)
  const done = useRef(false)
  useEffect(() => {
    const id = setInterval(() => setN(v => Math.min(text.length, v + 2)), 16)
    return () => clearInterval(id)
  }, [text])
  useEffect(() => { if (n >= text.length && !done.current) { done.current = true; onDone() } }, [n, text, onDone])
  return <>{text.slice(0, n)}{n < text.length && <span className="caret" />}</>
}

function Thinking() {
  return (
    <div style={{ display: 'flex', gap: 5, height: 22, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <motion.span key={i} style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--ink)' }}
          animate={{ opacity: [0.2, 1, 0.2], y: [0, -3, 0] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </div>
  )
}

function Chip({ on, children, onClick }: { on?: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <motion.button whileTap={{ scale: 0.95 }} onClick={onClick} layout
      style={{ height: 36, padding: '0 14px', borderRadius: 999, border: '1px solid ' + (on ? 'var(--ink)' : 'var(--line)'), background: on ? 'var(--ink)' : 'var(--panel)', color: on ? '#fff' : 'var(--ink)', fontWeight: 500, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
      {on && <Check size={13} />}{children}
    </motion.button>
  )
}

export default function Onboarding({ go }: { go: (r: Route) => void }) {
  KNOWN = withAuth(readAuth())
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  return <Flow key={mode} go={go} mode={mode} setMode={setMode} />
}

/* new members: a form inside the chat, prefilled from the GST number */
const FORM_FIELDS = [
  { k: 'You', label: 'Your name and role', v: 'Rakesh Gupta · Managing Director' },
  { k: 'Company', label: 'Company (legal name)', v: 'Gupta Precision Forgings Pvt Ltd', gst: true },
  { k: 'Location', label: 'Registered address', v: 'Sector 24, Faridabad, Haryana', gst: true },
  { k: 'Sector', label: 'Sector', v: 'Engineering · Auto components · Forging' },
  { k: 'Category', label: 'MSME category', v: 'Small enterprise · Udyam registered', gst: true },
  { k: 'Size', label: 'Employees and turnover', v: '140 employees · ₹38 Cr' },
  { k: 'Products', label: 'Main products', v: 'Forgings, flanges, auto parts', gst: true },
]

function ProfileForm({ onSubmit }: { onSubmit: () => void }) {
  const [gst, setGst] = useState('06AABCG4821K1Z5')
  const [stage, setStage] = useState<'gst' | 'fetching' | 'filled'>('gst')
  const [vals, setVals] = useState<Record<string, string>>({})
  const fetchGst = () => {
    setStage('fetching')
    setTimeout(() => {
      setStage('filled')
      FORM_FIELDS.forEach((f, i) => setTimeout(() => setVals(v => ({ ...v, [f.k]: f.gst || f.k === 'You' ? f.v : '' })), i * 140))
    }, 900)
  }
  const missing = FORM_FIELDS.filter(f => !vals[f.k]).length
  return (
    <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="meta">GST number</span>
          <input value={gst} onChange={e => setGst(e.target.value)} style={{ height: 36, border: '1px solid var(--line)', borderRadius: 10, padding: '0 12px', font: '500 14px var(--mono)', background: 'var(--panel)' }} />
        </label>
        <button className="btn primary sm" style={{ height: 36 }} onClick={fetchGst} disabled={stage !== 'gst'}>
          {stage === 'fetching' ? 'Fetching…' : stage === 'filled' ? <><Check size={13} /> Fetched</> : <><Search size={13} /> Fetch details</>}
        </button>
      </div>
      <AnimatePresence>
        {stage === 'filled' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.4, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
            {FORM_FIELDS.map(f => {
              const filled = !!vals[f.k]
              return (
                <label key={f.k} style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 12, alignItems: 'center' }}>
                  <span className="meta">{f.label}</span>
                  <motion.input value={vals[f.k] ?? ''} placeholder={f.k === 'Sector' ? 'e.g. Auto components' : f.k === 'Size' ? 'Employees · turnover' : ''}
                    onChange={e => setVals(v => ({ ...v, [f.k]: e.target.value }))}
                    animate={{ backgroundColor: filled ? '#fbfefc' : '#ffffff', borderColor: filled ? '#bbf7d0' : '#e7e5e4' }}
                    style={{ height: 34, border: '1px solid', borderRadius: 9, padding: '0 10px', font: 'inherit', fontSize: 13.5 }} />
                </label>
              )
            })}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 2 }}>
              <button className="btn ghost sm" onClick={() => setVals(v => Object.fromEntries(FORM_FIELDS.map(f => [f.k, v[f.k] || f.v])))}>Fill the rest for me</button>
              <button className="btn primary sm" onClick={onSubmit} disabled={missing > 0} style={{ opacity: missing ? 0.4 : 1 }}>Save and continue <ArrowRight size={13} /></button>
              <span className="meta">{missing ? `${missing} left · green = from GST and Udyam` : 'All set'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Flow({ go, mode, setMode }: { go: (r: Route) => void; mode: 'existing' | 'new'; setMode: (m: 'existing' | 'new') => void }) {
  const isNew = mode === 'new'
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [queue, setQueue] = useState<Msg[]>([])
  const [streaming, setStreaming] = useState<number | null>(null)
  const [thinking, setThinking] = useState(false)
  const [active, setActive] = useState<Widget>(null)
  const [confirmed, setConfirmed] = useState<string[]>([])
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [sel, setSel] = useState<string[]>([])
  const [approach, setApproach] = useState('')
  const [draft, setDraft] = useState('')
  const [map, setMap] = useState(false)
  const [brainOpen, setBrainOpen] = useState(false)
  const seq = useRef(0)
  const scroller = useRef<HTMLDivElement>(null)

  const say = (lines: string[], widget: Widget = null) => {
    setActive(null)
    setQueue(q => [...q, ...lines.map((text, i) => ({ id: ++seq.current, who: 'ai' as const, text, widget: i === lines.length - 1 ? widget : undefined }))])
  }
  const me = (text: string) => setMsgs(m => [...m, { id: ++seq.current, who: 'me', text }])

  // start
  useEffect(() => {
    const t = setTimeout(() => say(isNew ? ["Welcome to CII. I'm CII AI.", "Let's set up your membership profile together. I'll fill in what I can from public records, and ask you the rest. You can type, speak, or upload documents, and I'll pull out the details. It takes about three minutes."] : [readAuth() ? `Hi Rakesh, I'm CII AI. You signed in with ${PROVIDER[readAuth()!.method]}, so I've already pulled your profile and looked up guptaprecision.in.` : "Hi Rakesh, I'm CII AI.", "Before we begin, I'd like to understand your business, so I can bring you what matters instead of waiting for questions. It takes about two minutes, and replaces the profile form. Tap an option, type, or just speak. You can also upload documents, like your company profile or GST certificate, and I'll fetch what's needed."], 'start'), 500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // play the queue: think, then stream one message at a time
  const playing = useRef(false)
  useEffect(() => {
    if (streaming !== null || playing.current || !queue.length) return
    playing.current = true
    const next = queue[0]
    const quick = msgs.length > 0 && msgs[msgs.length - 1].who === 'ai'
    setThinking(true)
    setTimeout(() => {
      playing.current = false
      setThinking(false)
      setQueue(q => q.slice(1))
      setMsgs(m => [...m, next])
      setStreaming(next.id)
    }, quick ? 350 : 900)
  }, [queue, streaming, msgs])

  const doneStreaming = useRef<(id: number) => void>(() => {})
  doneStreaming.current = (id: number) => {
    const m = msgs.find(x => x.id === id)
    setStreaming(null)
    if (m?.widget) { setActive(m.widget); setSel([]) }
  }

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }) }, [msgs, thinking, active, sel])

  const answer = (w: Widget, values: string[], typed = false) => {
    if (!values.length) return
    setActive(null)
    if (w === 'start') {
      me(values[0])
      if (values[0].startsWith('Why')) say(['So I can be useful from day one: the right buyers, tenders, rules and events for you, not for everyone.', 'Everything I learn is stored with your consent. You can see, export or delete it any time.'], 'start')
      else if (isNew) say(['Start with your GST number. I\'ll fetch your company details, and you can edit anything.'], 'form')
      else say([readAuth() ? 'Here is what I found from your sign-in, your company website and MyCII. Is this right?' : 'I found your company in MyCII. Is this you?'], 'known')
    } else if (w === 'form') {
      me('Profile details saved'); setConfirmed(KNOWN.filter(k => k.k !== 'Membership').map(k => k.k))
      say(['Thanks, Rakesh. Your profile is ready, and your membership application is started.', 'Now a few questions to make CII useful for you. Do you export today?'], 'export')
    } else if (w === 'known') {
      me(values[0]); setConfirmed(KNOWN.map(k => k.k))
      say([values[0].startsWith('Yes') ? 'Great, I\'ll start from these facts, so you don\'t have to fill a form.' : 'Thanks, I\'ve noted it. You can correct any detail in your profile later.', 'A few things MyCII doesn\'t know yet. Do you export today?'], 'export')
    } else if (w === 'export') {
      me(values[0])
      const ex = !values[0].startsWith('No')
      setPicked(p => ({ ...p, Markets: [ex ? (values[0].startsWith('Not yet') ? 'Export: planning' : 'Exporter') : 'Domestic only'] }))
      if (ex) say([values[0].startsWith('Not yet') ? 'Good to know. Which markets are you looking at?' : 'Which markets do you sell to, or want to?'], 'markets')
      else say(['Understood. Which certifications do you hold? Buyers and tenders often ask for these.'], 'certs')
    } else if (w === 'markets') {
      me(values.join(', ')); setPicked(p => ({ ...p, Markets: [...(p.Markets || []).slice(0, 1), ...values] }))
      const eu = values.some(v => v.includes('European'))
      say([eu ? 'The EU is a strong fit for forgings. I\'ll keep CBAM and EU buyer leads on your radar.' : 'Noted. I\'ll watch duties, buyers and events in these markets for you.', 'Which certifications do you hold? Buyers and tenders often ask for these.'], 'certs')
    } else if (w === 'certs') {
      me(values.join(', ')); setPicked(p => ({ ...p, Products: values.filter(v => v !== 'None yet') }))
      say([values.includes('None yet') ? 'No problem. I can show you which ones unlock the most buyers and tenders.' : 'That helps. I\'ll only show you tenders and buyers you qualify for.', 'What is taking most of your time this year?'], 'challenges')
    } else if (w === 'challenges') {
      me(values.join(', ')); setPicked(p => ({ ...p, Challenges: values }))
      const cbam = values.some(v => v.includes('CBAM'))
      say([cbam ? 'CBAM matters a lot for forgings going to the EU. I\'ll track the rules and deadlines for you, and flag what needs action.' : typed ? 'Got it. I\'ll keep that in mind.' : 'Got it. I\'ll focus on these first.', 'Where would you like the business to be in two years?'], 'goals')
    } else if (w === 'goals') {
      me(values.join(', ')); setPicked(p => ({ ...p, Goals: values }))
      say(['Noted. I\'ll check in on these, and tell you when something moves you closer.', 'Which parts of CII matter most to you?'], 'interests')
    } else if (w === 'interests') {
      me(values.join(', ')); setPicked(p => ({ ...p, Interests: values }))
      say(['Thanks. Now, how would you like me to work with you?'], 'approach')
    } else if (w === 'approach') {
      const a = APPROACH.find(x => x.id === values[0])
      me(a ? a.t : values[0]); setApproach(a ? a.t : values[0])
      setPicked(p => ({ ...p, 'Working style': [a ? a.t.replace('Only when something important happens', 'Alerts only').replace('Brief me every morning', 'Morning brief').replace('Only when I ask', 'On request') : values[0]] }))
      say(['And where should I reach you?'], 'channels')
    } else if (w === 'channels') {
      me(values.join(', ')); setPicked(p => ({ ...p, 'Working style': [...(p['Working style'] || []), ...values] }))
      say(['Thanks, Rakesh. Here is my plan for you.'], 'plan')
    }
  }

  const inputRef = useRef<HTMLInputElement>(null)
  const [hint, setHint] = useState('')
  const [listening, setListening] = useState(false)
  const [file, setFile] = useState<string | null>(null)
  const other = () => { setHint('Type your own answer, or tap the mic and speak'); inputRef.current?.focus() }
  const SPOKEN: Partial<Record<NonNullable<Widget>, string>> = {
    known: 'All correct, but we are now 160 people',
    export: 'We export a little, mostly through a trader in Pune',
    markets: 'Germany and Italy, and the US for flanges',
    certs: 'We have IATF and ISO 9001, and ZED bronze',
    challenges: 'Mostly CBAM paperwork, and finding new buyers in Europe',
    goals: 'Start exporting to Germany directly within two years',
    interests: 'Buyer meets and policy updates on steel',
    approach: 'Send me a short brief in the morning',
    channels: 'WhatsApp, and voice notes in Hindi',
  }
  const talk = () => {
    if (!active || active === 'plan' || listening) return
    setListening(true); setDraft('')
    const text = SPOKEN[active] || 'Yes'
    let n = 0
    const id = setInterval(() => { n += 3; setDraft(text.slice(0, n)); if (n >= text.length) { clearInterval(id); setListening(false) } }, 40)
  }
  const attach = () => { if (active && active !== 'plan') setFile(active === 'certs' ? 'IATF_16949_certificate.pdf' : 'Company_profile_2026.pdf') }
  const send = () => {
    const t = draft.trim()
    if ((!t && !file) || !active || active === 'plan') return
    const msg = [file ? 'Uploaded ' + file : '', t].filter(Boolean).join(' · ')
    setDraft(''); setFile(null); setHint('')
    if (file && !t) {
      setActive(null); me(msg)
      say(['Thanks, I read it. I found your products, plants, certifications and customers, and added them to your profile.'], active)
      return
    }
    const t2 = msg
    answer(active, [t2], true)
  }

  const nodes: Node[] = [
    ...confirmed.filter(k => !['You', 'Size', 'Category'].includes(k)).map(k => ({ id: 'k-' + k, label: KNOWN.find(x => x.k === k)!.s, group: (k === 'Products' || k === 'Sector' ? 'Products' : 'Company') as Node['group'] })),
    ...Object.entries(picked).flatMap(([g, vs]) => vs.map(v => ({ id: g + v, label: v, group: g as Node['group'] }))),
  ]
  const strength = Math.min(100, 10 + confirmed.length * 4 + nodes.length * 3)
  const busy = thinking || streaming !== null || queue.length > 0

  const widget = (w: Widget) => {
    if (w === 'start') return (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Chip onClick={() => answer('start', ["Sounds good, let's start"])}>Sounds good, let's start</Chip>
        {!msgs.some(m => m.text.startsWith('Why')) && <Chip onClick={() => answer('start', ['Why do you need this?'])}>Why do you need this?</Chip>}
      </div>
    )
    if (w === 'form') return <ProfileForm onSubmit={() => answer('form', ['ok'])} />
    if (w === 'known') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="card" style={{ padding: '6px 16px' }}>
          {readAuth() && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0 10px' }}>
              <img src={readAuth()!.photo} alt="" width={36} height={36} style={{ borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>{readAuth()!.name}</div><div className="meta" style={{ fontSize: 11 }}>{readAuth()!.email}</div></div>
              <span className="chip green" style={{ height: 20, fontSize: 10.5 }}><Check size={10} /> verified</span>
            </div>
          )}
          {KNOWN.map((x, i) => (
            <motion.div key={x.k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              style={{ display: 'flex', gap: 14, padding: '10px 0', borderTop: i ? '1px solid var(--line-2)' : 'none', alignItems: 'baseline' }}>
              <div className="meta" style={{ width: 72 }}>{x.k}</div>
              <div style={{ flex: 1, fontWeight: 500 }}>{x.v}</div>
              <div className="meta" style={{ fontSize: 10.5 }}>{x.src}</div>
            </motion.div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Chip onClick={() => answer('known', ["Yes, that's right"])}>Yes, that's right</Chip>
          <Chip onClick={() => answer('known', ["Something's changed"])}>Something's changed</Chip>
          <Chip onClick={other}>Other…</Chip>
        </div>
      </div>
    )
    if (w === 'export') return (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {EXPORT.map(o => <Chip key={o} onClick={() => answer('export', [o])}>{o}</Chip>)}
        <Chip onClick={other}>Other…</Chip>
      </div>
    )
    if (w === 'challenges' || w === 'goals' || w === 'channels' || w === 'markets' || w === 'certs' || w === 'interests') {
      const opts = { challenges: CHALLENGES, goals: GOALS, channels: CHANNELS, markets: MARKETS, certs: CERTS, interests: INTERESTS }[w]
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {opts.map(o => <Chip key={o} on={sel.includes(o)} onClick={() => setSel(s => s.includes(o) ? s.filter(x => x !== o) : [...s, o])}>{o}</Chip>)}
            <Chip onClick={other}>Other…</Chip>
          </div>
          <AnimatePresence>{sel.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <button className="btn primary sm" onClick={() => answer(w, sel)}>Done <ArrowRight size={13} /></button>
            </motion.div>
          )}</AnimatePresence>
        </div>
      )
    }
    if (w === 'approach') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {APPROACH.map((a, i) => (
          <motion.button key={a.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}
            onClick={() => answer('approach', [a.id])} className="card"
            style={{ padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', cursor: 'pointer' }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none' }}><a.icon size={16} /></span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>{a.t}</span>
              <span className="muted" style={{ fontSize: 13 }}>{a.d}</span>
            </span>
          </motion.button>
        ))}
        <Chip onClick={other}>Something else…</Chip>
      </div>
    )
    if (w === 'plan') return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          ['Markets', (picked.Markets || []).join(', ') || '—'],
          ['Focus', (picked.Challenges || []).join(', ') || '—'],
          ['Goals', (picked.Goals || []).join(', ') || '—'],
          ['Interests', (picked.Interests || []).join(', ') || '—'],
          ['How I help', approach || '—'],
          ['Where', (picked['Working style'] || []).slice(1).join(', ') || '—'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: 14 }}><div className="meta" style={{ width: 80, paddingTop: 2 }}>{k}</div><div style={{ flex: 1, fontWeight: 500 }}>{v}</div></div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button className="btn primary" onClick={() => setMap(true)}>Build my CII <ArrowRight size={14} /></button>
          <span className="meta" style={{ alignSelf: 'center' }}>You can change any of this later</span>
        </div>
      </motion.div>
    )
    return null
  }

  return (
    <div style={{ position: 'relative', height: '100%', minHeight: 640, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px' }}>
      {/* left: the conversation */}
      <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--line-2)', minHeight: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 28px', borderBottom: '1px solid var(--line-2)' }}>
          <AdvisorIcon id="cii" size={30} live={busy} />
          <div>
            <div style={{ fontWeight: 600 }}>CII AI</div>
            <div className="meta"><TextSwap text={busy ? 'thinking…' : isNew ? 'Setting up your profile · about 3 min' : 'Getting to know you · about 2 min'} /></div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <div style={{ display: 'flex', background: 'var(--sunk)', borderRadius: 10, padding: 3 }}>
              {(['existing', 'new'] as const).map(m => (
                <button key={m} onClick={() => setMode(m)} style={{ position: 'relative', height: 26, padding: '0 10px', border: 'none', background: 'transparent', fontSize: 12.5, fontWeight: 500, color: mode === m ? 'var(--ink)' : 'var(--mute)', cursor: 'pointer' }}>
                  {mode === m && <motion.span layoutId="ob-mode" transition={spring} style={{ position: 'absolute', inset: 0, background: 'var(--panel)', borderRadius: 8, boxShadow: 'var(--shadow)' }} />}
                  <span style={{ position: 'relative' }}>{m === 'existing' ? 'Existing member' : 'New member'}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost sm" onClick={() => go('today')}>Skip for now</button>
          </div>
        </div>

        <div ref={scroller} style={{ flex: 1, overflowY: 'auto', padding: '32px 28px 16px' }}>
          <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {msgs.map((m, i) => {
              const prevAi = i > 0 && msgs[i - 1].who === 'ai'
              return m.who === 'ai' ? (
                <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
                  style={{ display: 'flex', gap: 12, marginTop: prevAi ? -8 : 0 }}>
                  <div style={{ width: 28, flex: 'none' }}>{!prevAi && <AdvisorIcon id="cii" size={28} />}</div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 16, lineHeight: 1.55, paddingTop: 3 }}>
                      {streaming === m.id ? <Stream text={m.text} onDone={() => doneStreaming.current(m.id)} /> : m.text}
                    </div>
                    {m.widget && active === m.widget && i === msgs.length - 1 && widget(m.widget)}
                  </div>
                </motion.div>
              ) : (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
                  style={{ alignSelf: 'flex-end', maxWidth: '78%', background: 'var(--sunk)', borderRadius: 18, padding: '10px 16px', fontSize: 15 }}>
                  {m.text}
                </motion.div>
              )
            })}
            {thinking && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 28 }}>{!(msgs.length && msgs[msgs.length - 1].who === 'ai') && <AdvisorIcon id="cii" size={28} live />}</div>
                <Thinking />
              </motion.div>
            )}
          </div>
        </div>

        <div style={{ padding: '12px 28px 24px' }}>
          <div className="card" style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 8px 8px 16px', borderRadius: 22, borderColor: listening ? 'var(--ink)' : undefined }}>
            <AnimatePresence>{file && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ display: 'flex' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--sunk)', borderRadius: 10, padding: '6px 10px', fontSize: 12.5, fontWeight: 500 }}>
                  <FileText size={13} /> {file} <button onClick={() => setFile(null)} aria-label="Remove file" style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}><X size={12} /></button>
                </span>
              </motion.div>
            )}</AnimatePresence>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input ref={inputRef} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
              placeholder={listening ? 'Listening…' : active && active !== 'plan' ? (hint || 'Type, speak, or upload a document…') : 'CII AI is listening…'} disabled={!active || active === 'plan'}
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: 15, height: 32 }} />
            <button className="btn ghost sm" aria-label="Upload a document" onClick={attach}><Paperclip size={14} /></button>
            <motion.button className="btn ghost sm" aria-label="Speak" onClick={talk} animate={listening ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ duration: 0.8, repeat: listening ? Infinity : 0 }}
              style={{ background: listening ? 'var(--ink)' : undefined, color: listening ? '#fff' : undefined }}><Mic size={14} /></motion.button>
            <button className="btn primary sm" aria-label="Send" onClick={send} style={{ width: 32, padding: 0, justifyContent: 'center', opacity: draft.trim() || file ? 1 : 0.35 }}><ArrowUp size={15} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* right: what CII AI is learning, compact */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '24px 24px 20px', background: 'var(--bg)', height: '100vh', minHeight: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 600 }}>What CII AI knows</div>
            <div className="meta">{nodes.length} signals · updates as you talk</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 300 }}><TextSwap text={strength + '%'} /></div>
            <div className="meta">profile</div>
          </div>
        </div>
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <div style={{ width: 210 }} title="Click to expand">
            <Brain nodes={nodes} thinking={busy} open={false} onToggle={() => setBrainOpen(true)} />
          </div>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {nodes.length === 0 && <div className="muted" style={{ fontSize: 13 }}>As you answer, everything CII AI learns about you appears here.</div>}
          {['Company', 'Products', 'Markets', 'Challenges', 'Goals', 'Interests', 'Working style'].map(g => {
            const items = nodes.filter(n => n.group === g)
            if (!items.length) return null
            return (
              <motion.div key={g} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="meta" style={{ fontSize: 10.5 }}>{g.toUpperCase()}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  <AnimatePresence>{items.map(n => (
                    <motion.span key={n.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring}
                      style={{ fontSize: 12.5, padding: '4px 9px', borderRadius: 8, background: 'var(--panel)', border: '1px solid var(--line)' }}>{n.label}</motion.span>
                  ))}</AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button className="btn ghost sm" onClick={() => setBrainOpen(true)}>See it as a map</button>
          <span className="meta" style={{ fontSize: 10.5 }}>With consent · export or delete</span>
        </div>
      </div>

      <AnimatePresence>{brainOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBrainOpen(false)}
          style={{ position: 'absolute', inset: 0, background: 'rgba(250,250,249,0.82)', backdropFilter: 'blur(8px)', display: 'grid', placeItems: 'center', zIndex: 5 }}>
          <motion.div initial={{ scale: 0.92, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} transition={spring} onClick={e => e.stopPropagation()}
            className="card" style={{ width: 640, padding: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 600 }}>Everything CII AI knows about you</div><div className="meta">Click a group to focus · hover a dot for details</div></div>
              <button className="btn ghost sm" aria-label="Close" onClick={() => setBrainOpen(false)}><X size={14} /></button>
            </div>
            <Brain nodes={nodes} thinking={busy} open onToggle={() => {}} />
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{map && <EcosystemMap onDone={() => go('today')} />}</AnimatePresence>
    </div>
  )
}
