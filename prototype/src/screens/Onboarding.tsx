import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, useEffect, useRef } from 'react'
import { Check, ArrowRight, ArrowUp, Mic, Sun, Paperclip, X, FileText, BellRing, MessageCircle, Sparkles, ListChecks, Users, ShieldCheck } from 'lucide-react'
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
              style={{ font: `${on ? 700 : 500} 10.5px var(--mono)`, fill: on ? '#0a0a0a' : '#a1a1aa', cursor: 'pointer' }}>{(g === 'Goals' ? 'Expectations' : g).toUpperCase()}</motion.text>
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
const MARKETS = ['Only in India', 'USA', 'European Union', 'UK', 'Middle East', 'Southeast Asia', 'Africa']
const EXPECT = ['Quick answers I can trust', 'New buyers and orders', 'Stay compliant without the paperwork', 'Tenders I can win', 'Schemes and finance I qualify for', 'Access to CII experts and events']
const AI_TOOLS = ['ChatGPT', 'Google Gemini', 'Microsoft Copilot', 'Perplexity', 'Claude', 'Meta AI on WhatsApp', 'None yet']
const CHALLENGES = ['Finding new buyers', 'Delayed payments', 'BIS and CBAM compliance', 'Entering export markets', 'Working capital', 'Skilled workforce', 'Winning tenders', 'Rising input costs']
const CAN = [
  { icon: Sparkles, t: 'Answer anything, with sources', d: 'Tariffs, CBAM, BIS, schemes. Plain answers and next steps.' },
  { icon: Users, t: 'Find buyers and partners', d: 'Matches from 9,000+ CII members, with warm intros.' },
  { icon: Sun, t: 'Brief you every morning', d: 'What changed for your business, and what to do.' },
  { icon: BellRing, t: 'Watch tenders and deadlines', d: 'Only the ones you qualify for.' },
  { icon: MessageCircle, t: 'Work on WhatsApp and voice', d: 'In English or Hindi, wherever you are.' },
  { icon: ShieldCheck, t: 'Keep your data yours', d: 'Stored in India. See, export or delete any time.' },
]
const CHANNELS = ['CII AI app', 'WhatsApp', 'Email', 'Voice, in Hindi']

type Widget = 'start' | 'known' | 'markets' | 'expect' | 'challenges' | 'channels' | 'tools' | 'plan' | null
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
  const mode = readAuth()?.mode === 'signup' ? 'new' : 'existing'
  return <Flow go={go} mode={mode} />
}

function Flow({ go, mode }: { go: (r: Route) => void; mode: 'existing' | 'new' }) {
  const [view, setView] = useState<'chat' | 'form'>(location.hash.includes('form') ? 'form' : 'chat')
  const isNew = mode === 'new'
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [queue, setQueue] = useState<Msg[]>([])
  const [streaming, setStreaming] = useState<number | null>(null)
  const [thinking, setThinking] = useState(false)
  const [active, setActive] = useState<Widget>(null)
  const [confirmed, setConfirmed] = useState<string[]>([])
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [sel, setSel] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [map, setMap] = useState(false)
  const [tools, setTools] = useState<string[]>([])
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
    const a = readAuth()
    const hi = a ? `Hi Rakesh, I'm CII AI, your business co-pilot from CII. You signed in with ${PROVIDER[a.method]}, so I already know a little about you.` : "Hi Rakesh, I'm CII AI, your business co-pilot from CII."
    const t = setTimeout(() => say([hi, 'Here is what I can do for you.'], 'start'), 500)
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
      else if (values[0].includes('form')) { setView('form'); say(["Sure. I've opened the form, already filled with what I know. You can switch back to chat any time."], 'known') }
      else say([readAuth() ? 'Here is what I found from your sign-in, your company website and MyCII. Is this right?' : 'I found your company in MyCII. Is this you?'], 'known')
    } else if (w === 'known') {
      me(values[0]); setConfirmed(KNOWN.map(k => k.k))
      say([values[0].startsWith('Yes') ? 'Great, no form needed for those.' : 'Thanks, noted. You can correct any detail later.', 'A few quick questions. Where do you sell today, or want to?'], 'markets')
    } else if (w === 'markets') {
      me(values.join(', ')); setPicked(p => ({ ...p, Markets: values }))
      const eu = values.some(v => v.includes('European'))
      say([eu ? "The EU is a strong fit for forgings. I'll keep CBAM and EU buyer leads on your radar." : "Noted. I'll watch duties, buyers and events in these markets for you.", 'What problems are you facing in the business right now?'], 'challenges')
    } else if (w === 'challenges') {
      me(values.join(', ')); setPicked(p => ({ ...p, Challenges: values }))
      say([typed ? "Got it. I'll keep that in mind." : "Got it. I'll work on these first.", 'What do you expect from CII AI? What would make it worth opening every day?'], 'expect')
    } else if (w === 'expect') {
      me(values.join(', ')); setPicked(p => ({ ...p, Goals: values }))
      say(["Clear. I'll measure myself against that.", 'Where should I reach you?'], 'channels')
    } else if (w === 'channels') {
      me(values.join(', ')); setPicked(p => ({ ...p, 'Working style': values }))
      say(['Last one, and it is for research. Which AI tools do you use today, and which do you trust most?'], 'tools')
    } else if (w === 'tools') {
      me(values.join(' · ')); setTools(values)
      say(['Thanks, that helps CII build the right thing.', 'Here is my plan for you, Rakesh.'], 'plan')
    }
  }

  const inputRef = useRef<HTMLInputElement>(null)
  const [hint, setHint] = useState('')
  const [listening, setListening] = useState(false)
  const [file, setFile] = useState<string | null>(null)
  const other = () => { setHint('Type your own answer, or tap the mic and speak'); inputRef.current?.focus() }
  const SPOKEN: Partial<Record<NonNullable<Widget>, string>> = {
    known: 'All correct, but we are now 160 people',
    markets: 'Germany and Italy, and the US for flanges',
    challenges: 'Mostly CBAM paperwork, and finding new buyers in Europe',
    expect: 'Find me buyers in Germany, and tell me what CBAM needs from me',
    tools: 'ChatGPT sometimes, but I trust Google more',
    channels: 'WhatsApp, and voice notes in Hindi',
  }
  const talk = () => {
    if (!active || active === 'plan' || listening) return
    setListening(true); setDraft('')
    const text = SPOKEN[active] || 'Yes'
    let n = 0
    const id = setInterval(() => { n += 3; setDraft(text.slice(0, n)); if (n >= text.length) { clearInterval(id); setListening(false) } }, 40)
  }
  const attach = () => { if (active && active !== 'plan') setFile('Company_profile_2026.pdf') }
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
    ...Object.entries(picked).filter(([g]) => g !== 'AI tools').flatMap(([g, vs]) => vs.map(v => ({ id: g + v, label: v, group: g as Node['group'] }))),
  ]
  const strength = Math.min(100, 10 + confirmed.length * 4 + nodes.length * 3)
  const busy = thinking || streaming !== null || queue.length > 0

  const widget = (w: Widget) => {
    if (w === 'start') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
          {CAN.map((c, i) => (
            <motion.div key={c.t} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: i * 0.07, duration: 0.45, ease }}
              className="card" style={{ padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'flex-start', boxShadow: 'none' }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none' }}><c.icon size={15} strokeWidth={1.75} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 500, fontSize: 13.5 }}>{c.t}</span>
                <span className="muted" style={{ fontSize: 12.5, lineHeight: 1.45 }}>{c.d}</span>
              </span>
            </motion.div>
          ))}
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} style={{ fontSize: 16, lineHeight: 1.55 }}>
          To do this well, I need a few details about your business. It takes about two minutes. We can chat, or you can fill a short form.
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Chip onClick={() => answer('start', ["Let's chat"])}>Let's chat</Chip>
        <Chip onClick={() => answer('start', ["I'd rather fill a form"])}>I'd rather fill a form</Chip>
        {!msgs.some(m => m.text.startsWith('Why')) && <Chip onClick={() => answer('start', ['Why do you need this?'])}>Why do you need this?</Chip>}
        </motion.div>
      </div>
    )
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
    if (w === 'tools') return <ToolsWidget onDone={v => answer('tools', v)} onOther={other} />
    if (w === 'challenges' || w === 'channels' || w === 'markets' || w === 'expect') {
      const opts = { challenges: CHALLENGES, channels: CHANNELS, markets: MARKETS, expect: EXPECT }[w]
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
    if (w === 'plan') return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          ['Markets', (picked.Markets || []).join(', ') || '—'],
          ['Problems', (picked.Challenges || []).join(', ') || '—'],
          ['You expect', (picked.Goals || []).join(', ') || '—'],
          ['Reach me', (picked['Working style'] || []).join(', ') || '—'],
          ['AI you use', tools.join(' · ') || '—'],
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
            <div className="meta"><TextSwap text={busy ? 'thinking…' : view === 'form' ? 'Form · edit anything · about 1 min' : isNew ? 'Setting up your profile · about 2 min' : 'Getting to know you · about 2 min'} /></div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <div role="tablist" aria-label="How to share your details" style={{ display: 'flex', background: 'var(--sunk)', borderRadius: 10, padding: 3 }}>
              {(['chat', 'form'] as const).map(m => (
                <button key={m} role="tab" aria-selected={view === m} onClick={() => setView(m)} style={{ position: 'relative', height: 26, padding: '0 10px', border: 'none', background: 'transparent', fontSize: 12.5, fontWeight: 500, color: view === m ? 'var(--ink)' : 'var(--mute)', cursor: 'pointer' }}>
                  {view === m && <motion.span layoutId="ob-view" transition={spring} style={{ position: 'absolute', inset: 0, background: 'var(--panel)', borderRadius: 8, boxShadow: 'var(--shadow)' }} />}
                  <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}>{m === 'chat' ? <><Sparkles size={13} /> AI guided</> : <><ListChecks size={13} /> Form</>}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost sm" onClick={() => go('today')}>Skip for now</button>
          </div>
        </div>

        {view === 'form' ? (
          <FormView picked={picked} setPicked={setPicked} onSeen={() => setConfirmed(KNOWN.map(k => k.k))} onFinish={() => setMap(true)} />
        ) : <>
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
        </>}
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
                <div className="meta" style={{ fontSize: 10.5 }}>{(g === 'Goals' ? 'Expectations' : g).toUpperCase()}</div>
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

/* ---------------- traditional form, same data as the chat ---------------- */
function FormView({ picked, setPicked, onSeen, onFinish }: {
  picked: Record<string, string[]>; setPicked: (f: (p: Record<string, string[]>) => Record<string, string[]>) => void; onSeen: () => void; onFinish: () => void
}) {
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(KNOWN.map(k => [k.k, k.v])))
  useEffect(() => { onSeen() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const groups: { key: string; label: string; hint: string; opts: string[] }[] = [
    { key: 'Markets', label: 'Where do you sell, or want to?', hint: 'Pick all that apply', opts: MARKETS },
    { key: 'Challenges', label: 'What problems are you facing right now?', hint: 'Up to three works best', opts: CHALLENGES },
    { key: 'Goals', label: 'What do you expect from CII AI?', hint: 'Pick all that apply', opts: EXPECT },
    { key: 'Working style', label: 'Where should CII AI reach you?', hint: 'You can change this later', opts: CHANNELS },
    { key: 'AI tools', label: 'Research: which AI tools do you use and trust today?', hint: 'Optional · helps CII build the right thing', opts: AI_TOOLS },
  ]
  const done = groups.filter(g => (picked[g.key] || []).length).length
  const toggle = (k: string, o: string) => setPicked(p => { const cur = p[k] || []; return { ...p, [k]: cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o] } })
  return (
    <>
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 28px 16px' }}>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <div className="h2">Your profile</div>
            <div className="sub" style={{ fontSize: 14 }}>Already filled from your sign-in, company website and MyCII. Edit anything that is wrong.</div>
          </div>
          <div className="card" style={{ padding: '4px 18px' }}>
            {KNOWN.map((x, i) => (
              <label key={x.k} style={{ display: 'grid', gridTemplateColumns: '96px 1fr auto', gap: 12, alignItems: 'center', padding: '9px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                <span className="meta">{x.k}</span>
                <input value={vals[x.k]} onChange={e => setVals(v => ({ ...v, [x.k]: e.target.value }))}
                  style={{ height: 34, border: '1px solid transparent', borderRadius: 9, padding: '0 10px', background: 'var(--bg)', fontWeight: 500, fontSize: 13.5, outline: 'none' }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--ink)')} onBlur={e => (e.currentTarget.style.borderColor = 'transparent')} />
                <span className="meta" style={{ fontSize: 10.5, maxWidth: 150, textAlign: 'right' }}>{x.src}</span>
              </label>
            ))}
          </div>
          {groups.map((g, gi) => (
            <motion.div key={g.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + gi * 0.06, duration: 0.4, ease }} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontWeight: 500 }}><span className="meta" style={{ marginRight: 8 }}>{gi + 1}</span>{g.label}</span>
                <span className="meta" style={{ fontSize: 10.5 }}>{(picked[g.key] || []).length ? <span style={{ color: 'var(--green)' }}>✓ {(picked[g.key] || []).length} selected</span> : g.hint}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {g.opts.map(o => <Chip key={o} on={(picked[g.key] || []).includes(o)} onClick={() => toggle(g.key, o)}>{o}</Chip>)}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
      <div style={{ padding: '12px 28px 24px', borderTop: '1px solid var(--line-2)' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ flex: 1 }}>
            <div className="meta">{done} of {groups.length} sections done</div>
            <div className="bar" style={{ marginTop: 6 }}><motion.i animate={{ width: `${(done / groups.length) * 100}%` }} transition={spring} /></div>
          </div>
          <button className="btn primary" onClick={onFinish} disabled={done < 2} style={{ opacity: done < 2 ? 0.4 : 1 }}>Save and build my CII <ArrowRight size={14} /></button>
        </div>
      </div>
    </>
  )
}

/* research question: which AI do you use, and which do you trust most */
function ToolsWidget({ onDone, onOther }: { onDone: (v: string[]) => void; onOther: () => void }) {
  const [use, setUse] = useState<string[]>([])
  const [trust, setTrust] = useState('')
  const none = use.includes('None yet')
  const pickUse = (o: string) => { setTrust(''); setUse(u => o === 'None yet' ? (u.includes(o) ? [] : [o]) : u.includes(o) ? u.filter(x => x !== o) : [...u.filter(x => x !== 'None yet'), o]) }
  return (
    <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
      <span className="meta" style={{ fontSize: 10.5 }}>RESEARCH · OPTIONAL · NOT SHARED WITH ANYONE</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>I use</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {AI_TOOLS.map(o => <Chip key={o} on={use.includes(o)} onClick={() => pickUse(o)}>{o}</Chip>)}
          <Chip onClick={onOther}>Other…</Chip>
        </div>
      </div>
      <AnimatePresence>
        {use.length > 0 && !none && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
            <span style={{ fontSize: 13.5, fontWeight: 500 }}>For business decisions, I trust most</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[...use, 'None of them fully'].map(o => <Chip key={o} on={trust === o} onClick={() => setTrust(o)}>{o}</Chip>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className="btn primary sm" disabled={!(none || trust)} style={{ opacity: none || trust ? 1 : 0.4 }}
          onClick={() => onDone(none ? ['No AI tools yet'] : [`Uses ${use.join(', ')}`, `Trusts ${trust}`])}>Done <ArrowRight size={13} /></button>
        <button className="meta" onClick={() => onDone(['Skipped the research question'])}>Skip</button>
      </div>
    </div>
  )
}
