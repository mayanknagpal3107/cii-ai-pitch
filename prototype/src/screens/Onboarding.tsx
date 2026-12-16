import { AnimatePresence, motion } from 'motion/react'
import { useState, useEffect, useRef } from 'react'
import { Check, ArrowRight, ArrowUp, Mic, Sun, AudioLines, X, BellRing, MessageCircle, Sparkles, ListChecks, Users, ShieldCheck } from 'lucide-react'
import { ease, spring, TextSwap, useNarrow } from '../ui/kit'
import { AdvisorIcon } from '../ui/advisors'
import type { Route } from '../App'
import KnowledgeGraph from '../ui/KnowledgeGraph'
import Orb, { type OrbMood } from '../ui/Orb'
import FlowBar from '../ui/FlowBar'
import { VoiceSheet, AttachButton, AttachmentChips, useAttachments, type VoiceLine } from '../ui/Voice'
import { advisor, ABOUT, saveMine, type AdvisorId } from '../ui/advisors'
import ReadyMap from './ReadyMap'
import { HsPicker, SearchChips } from '../ui/Pickers'
import { SUGGEST, SECTORS, AREAS, NETWORKING, hsFind } from '../ui/profileOptions'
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
const HSN_USE = ['Export now', 'Planning to export', 'India only'] as const
const CHANNELS = ['CII AI app', 'WhatsApp', 'Email', 'Voice, in Hindi']

const HSN_Q = "What do you make? I didn't find shipping bills for you, so I've suggested HS codes from your sector. Search or browse to add your own."

type Widget = 'start' | 'known' | 'hsn' | 'interests' | 'markets' | 'expect' | 'challenges' | 'channels' | 'tools' | 'plan' | null
type Msg = { id: number; who: 'ai' | 'me'; text: string; widget?: Widget }

function Stream({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0)
  const done = useRef(false)
  useEffect(() => {
    const id = setInterval(() => setN(v => Math.min(text.length, v + 2 + Math.floor(Math.random() * 3))), 26)
    return () => clearInterval(id)
  }, [text])
  useEffect(() => { if (n >= text.length && !done.current) { done.current = true; onDone() } }, [n, text, onDone])
  return <>{text.slice(0, n)}{n < text.length && <span className="caret" />}</>
}

const THINK = ['Reading your answer', 'Checking what CII already knows', 'Updating your profile', 'Choosing the next question']
function Thinking({ short }: { short?: boolean }) {
  const [k, setK] = useState(0)
  useEffect(() => { const id = setInterval(() => setK(v => Math.min(THINK.length - 1, v + 1)), 600); return () => clearInterval(id) }, [])
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 6 }}>
      <span className="shimmer" style={{ fontWeight: 500, fontSize: 14.5 }}><TextSwap text={THINK[k] + '…'} /></span>
      {!short && [88, 64].map((w, i) => <div key={i} className="sk" style={{ height: 12, borderRadius: 6, width: w + '%', animationDelay: i * 0.15 + 's' }} />)}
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
  return <Flow go={go} />
}

function Flow({ go }: { go: (r: Route) => void }) {
  const [view, setView] = useState<'chat' | 'form'>(location.hash.includes('form') ? 'form' : 'chat')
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

  // start: the orb introduces itself on a cover, then the chat (or form) picks up
  const [intro, setIntro] = useState(view === 'chat')
  useEffect(() => {
    if (intro) return
    const t = readAuth()?.confirmed
      ? setTimeout(() => { setConfirmed(KNOWN.map(k => k.k)); say(["Hi Rakesh. Your details are saved, so let's talk about your business.", HSN_Q], 'hsn') }, 400)
      : setTimeout(() => say(["Hi Rakesh, I'm CII AI. Here is what I already know about you. Is this right?"], 'known'), 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const choose = (c: string) => {
    setIntro(false)
    if (c.includes('form')) setView('form')
    if (readAuth()?.confirmed) {
      setConfirmed(KNOWN.map(k => k.k))
      setTimeout(() => say(["Thanks for checking your details, Rakesh. They're saved, so I won't ask again.", HSN_Q], 'hsn'), 500)
      return
    }
    const lead = readAuth() ? 'Here is what I found from your sign-in, your company website and MyCII.' : 'Here is what I found in MyCII.'
    setTimeout(() => say([`${lead} Is this right?`], 'known'), 500)
  }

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
    }, quick ? 700 : 1900)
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
      else if (readAuth()?.confirmed) { setConfirmed(KNOWN.map(k => k.k)); say(["Your details are already saved.", HSN_Q], 'hsn') }
      else say([readAuth() ? 'Here is what I found from your sign-in, your company website and MyCII. Is this right?' : 'I found your company in MyCII. Is this you?'], 'known')
    } else if (w === 'known') {
      me(values[0]); setConfirmed(KNOWN.map(k => k.k))
      say([values[0].startsWith('Yes') ? 'Great, no form needed for those.' : 'Thanks, noted. You can correct any detail later.', HSN_Q], 'hsn')
    } else if (w === 'hsn') {
      me(values.join(' · ')); setPicked(p => ({ ...p, Products: values.map(v => 'HS ' + (v.match(/\(([\d.]+)\)/)?.[1] || v)) }))
      say(["That's exactly what I need for duties and buyer matches.", 'Which sectors do you follow, and who do you want to meet through CII? I picked a few to start.'], 'interests')
    } else if (w === 'interests') {
      me(values.join(' · '))
      say(['Good. That shapes your insights and your B2B matches.', 'Where do you sell today, or want to?'], 'markets')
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
  const other = () => { setHint('Type your own answer, or tap the mic and speak'); inputRef.current?.focus() }
  const SPOKEN: Partial<Record<NonNullable<Widget>, string>> = {
    known: 'All correct, but we are now 160 people',
    hsn: 'Flanges and forgings, and we are starting crankshafts next year',
    interests: 'Auto components and steel. I want buyers in Europe and a good supplier for die steel',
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
  const att = useAttachments()
  const [recs, setRecs] = useState<AdvisorId[]>(['niti', 'setu'])
  const [voice, setVoice] = useState(false)
  const narrow = useNarrow()
  const VOICE: VoiceLine[] = [
    { who: 'ai', t: "I'm listening, Rakesh. Tell me where you sell today, and where you want to sell next." },
    { who: 'me', t: 'Germany and Italy mostly. We want the US for flanges.', act: 'Markets: Germany, Italy, United States' },
    { who: 'ai', t: "Got it. What's hardest for you right now?" },
    { who: 'me', t: 'CBAM paperwork, and honestly, finding new buyers in Europe.', act: 'Challenges: CBAM compliance, finding buyers' },
    { who: 'ai', t: 'And what would make CII AI worth opening every day?' },
    { who: 'me', t: 'Tell me what CBAM needs from me, and bring me buyers in Germany.', act: 'Goals: CBAM plan, buyer leads in Germany' },
    { who: 'ai', t: 'Where should I reach you with alerts?' },
    { who: 'me', t: 'WhatsApp. And voice notes in Hindi are fine.', act: 'Reach me: WhatsApp, Hindi voice notes' },
    { who: 'ai', t: "Perfect. I've filled all of that in. One research question left, and then your plan." },
  ]
  const voiceDone = () => {
    setVoice(false); setActive(null)
    setPicked(p => ({ ...p, Markets: ['Germany', 'Italy', 'United States'], Challenges: ['CBAM compliance', 'Finding buyers'], Goals: ['CBAM plan', 'Buyer leads in Germany'], 'Working style': ['WhatsApp', 'Hindi voice notes'] }))
    me('🎙 Voice · Markets, challenges, goals and channels answered by voice')
    say(['Thanks, I filled those in from our call.', 'Last one, and it is for research. Which AI tools do you use today, and which do you trust most?'], 'tools')
  }
  const file = att.items.length ? att.items.map(a => a.name).join(', ') : null
  const setFile = (_: null) => att.clear()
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
    ...Object.entries(picked).filter(([g]) => ['Products', 'Markets', 'Challenges', 'Goals', 'Interests', 'Working style'].includes(g)).flatMap(([g, vs]) => vs.map(v => ({ id: g + v, label: v, group: g as Node['group'] }))),
  ]
  const strength = Math.min(100, 10 + confirmed.length * 4 + nodes.length * 3)
  const busy = thinking || streaming !== null || queue.length > 0
  const mood: OrbMood = streaming !== null ? 'responding' : thinking || queue.length > 0 ? 'thinking' : active ? 'listening' : 'idle'
  const lastAiStart = (() => { let k = msgs.length - 1; while (k >= 0 && msgs[k].who !== 'ai') k--; while (k > 0 && msgs[k - 1].who === 'ai') k--; return k })()

  const widget = (w: Widget) => {
    if (w === 'start') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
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
    if (w === 'hsn') return <HsnWidget onDone={v => answer('hsn', v)} onOther={other} />
    if (w === 'interests') return <InterestsWidget onDone={v => answer('interests', v)} setPicked={setPicked} />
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
          ['HS codes', (picked.Products || []).join(', ') || '—'],
          ['Markets', (picked.Markets || []).join(', ') || '—'],
          ['Problems', (picked.Challenges || []).join(', ') || '—'],
          ['You expect', (picked.Goals || []).join(', ') || '—'],
          ['Reach me', (picked['Working style'] || []).join(', ') || '—'],
          ['AI you use', tools.join(' · ') || '—'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: 14 }}><div className="meta" style={{ width: 80, paddingTop: 2 }}>{k}</div><div style={{ flex: 1, fontWeight: 500 }}>{v}</div></div>
        ))}
        <div style={{ borderTop: '1px solid var(--line-2)', paddingTop: 14, marginTop: 2 }}>
          <div style={{ fontWeight: 500, marginBottom: 2 }}>Two advisors I recommend for you</div>
          <div className="muted" style={{ fontSize: 12.5, marginBottom: 10 }}>I can do everything they do. They each go deep on one job, in their own chat. Add more any time from the Library.</div>
          <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
            {(['niti', 'setu'] as AdvisorId[]).map(id => { const ad = advisor(id), on = recs.includes(id); return (
              <button key={id} onClick={() => setRecs(r => (on ? r.filter(x => x !== id) : [...r, id]))} style={{ textAlign: 'left', padding: 14, borderRadius: 14, border: '1px solid ' + (on ? 'var(--cii)' : 'var(--line)'), background: on ? '#f4f7fc' : '#fff', display: 'flex', flexDirection: 'column', gap: 8, position: 'relative' }}>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center', paddingRight: 28 }}><AdvisorIcon id={id} size={34} /><span><span style={{ display: 'block', fontWeight: 500 }}>{ad.name}</span><span className="muted" style={{ fontSize: 12 }}>{ad.role}</span></span></span>
                <span style={{ fontSize: 12.5, lineHeight: 1.45 }}><b style={{ fontWeight: 500 }}>Goal: </b>{ABOUT[id].goal}</span>
                <span style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--ink-2)' }}><b style={{ fontWeight: 500 }}>How it works: </b>{ABOUT[id].experience}</span>
                <span style={{ fontSize: 12, color: 'var(--mute)' }}>Why you: {id === 'niti' ? 'the new BIS order covers your flanges' : 'you want buyers in Germany'}</span>
                <span style={{ position: 'absolute', right: 12, top: 12, width: 20, height: 20, borderRadius: 6, background: on ? 'var(--cii)' : '#fff', border: '1.5px solid ' + (on ? 'var(--cii)' : 'var(--line)'), display: 'grid', placeItems: 'center' }}>{on && <Check size={12} color="#fff" />}</span>
              </button>
            ) })}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button className="btn primary" onClick={() => { saveMine(recs); setMap(true) }}>Build my CII <ArrowRight size={14} /></button>
          <span className="meta" style={{ alignSelf: 'center' }}>You can change any of this later</span>
        </div>
      </motion.div>
    )
    return null
  }

  if (intro) return <Cover onChoose={choose} onSkip={() => go('today')} />

  return (
    <div style={{ position: 'relative', height: '100%', minHeight: 640, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {/* left: the conversation */}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100dvh' }}>
        <FlowBar step={2}
          left={<span style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 6, paddingLeft: 14, borderLeft: '1px solid var(--line)' }}>
            <motion.div layoutId="cii-orb" transition={{ duration: 0.7, ease }}><Orb size={28} mood={mood} particles={420} /></motion.div>
            <span className="meta fb-status"><TextSwap text={streaming !== null ? 'speaking…' : busy ? 'thinking…' : view === 'form' ? 'form · about 1 min' : 'about 2 min'} /></span>
          </span>}
          right={<>
            <motion.button onClick={() => setBrainOpen(true)} whileHover={{ y: -1 }} title="See everything CII AI knows about you"
              style={{ display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 10px 0 4px', border: '1px solid var(--line)', borderRadius: 10, background: 'var(--panel)', marginRight: 6 }} className="fb-strength">
              <span className="d-only" style={{ width: 56, height: 30, display: 'block' }}><KnowledgeGraph nodes={nodes} width={120} height={64} nodeScale={1.1} labels="none" thinking={busy} newest={nodes[nodes.length - 1]?.id} /></span>
              <span style={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}><TextSwap text={`${strength}%`} /></span>
            </motion.button>
            <div role="tablist" aria-label="How to share your details" style={{ display: 'flex', background: 'var(--sunk)', borderRadius: 10, padding: 3 }}>
              {(['chat', 'form'] as const).map(m => (
                <button key={m} role="tab" aria-selected={view === m} onClick={() => setView(m)} style={{ position: 'relative', height: 26, padding: '0 10px', border: 'none', background: 'transparent', fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', color: view === m ? 'var(--ink)' : 'var(--mute)', cursor: 'pointer' }}>
                  {view === m && <motion.span layoutId="ob-view" transition={spring} style={{ position: 'absolute', inset: 0, background: 'var(--panel)', borderRadius: 8, boxShadow: 'var(--shadow)' }} />}
                  <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}>{m === 'chat' ? <><Sparkles size={13} /> <span className="fb-tl">AI guided</span></> : <><ListChecks size={13} /> <span className="fb-tl">Form</span></>}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost sm" style={{ whiteSpace: 'nowrap' }} onClick={() => go('today')}>Skip</button>
          </>} />

        {view === 'form' ? (
          <FormView picked={picked} setPicked={setPicked} onSeen={() => setConfirmed(KNOWN.map(k => k.k))} onFinish={() => setMap(true)} />
        ) : <>
        <div ref={scroller} className="ob-scroll" style={{ flex: 1, overflowY: 'auto', padding: '32px 28px 16px' }}>
          <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {msgs.map((m, i) => {
              const prevAi = i > 0 && msgs[i - 1].who === 'ai'
              return m.who === 'ai' ? (
                <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
                  style={{ display: 'flex', gap: 14, marginTop: prevAi ? -8 : 0 }}>
                  <div style={{ width: 34, flex: 'none', marginTop: 2 }}>{!prevAi && (i === lastAiStart ? <Orb size={34} mood={mood} particles={520} /> : <AdvisorIcon id="cii" size={34} />)}</div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 16, lineHeight: 1.55, paddingTop: 3 }}>
                      {streaming === m.id ? <Stream text={m.text} onDone={() => doneStreaming.current(m.id)} /> : m.text}
                    </div>
                    {m.widget && active === m.widget && i === msgs.length - 1 && widget(m.widget)}
                  </div>
                </motion.div>
              ) : (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
                  style={{ alignSelf: 'flex-end', maxWidth: '78%', background: 'var(--sunk)', borderRadius: '20px 20px 6px 20px', padding: '10px 16px', fontSize: 15, lineHeight: 1.5 }}>
                  {m.text}
                </motion.div>
              )
            })}
            {thinking && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 34, flex: 'none', marginTop: 2 }}>{!(msgs.length && msgs[msgs.length - 1].who === 'ai') && <Orb size={34} mood="thinking" particles={520} />}</div>
                <Thinking short={!!(msgs.length && msgs[msgs.length - 1].who === 'ai')} />
              </motion.div>
            )}
          </div>
        </div>

        <div className="ob-composer" style={{ padding: '12px 28px 24px' }}>
          <div className={'card composer' + (busy ? ' beam on' : '')} style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 8px 8px 16px', borderRadius: 24, borderColor: listening ? 'var(--ink)' : undefined }}>
            <AttachmentChips items={att.items} remove={att.remove} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input ref={inputRef} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
              placeholder={listening ? 'Listening…' : active && active !== 'plan' ? (narrow ? (hint ? 'Type your answer…' : 'Type or speak…') : (hint || 'Type, speak, or upload a document…')) : narrow ? 'Listening…' : 'CII AI is listening…'} disabled={!active || active === 'plan'}
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: 15, height: 32 }} />
            <AttachButton onAdd={att.add} />
            <button className="btn ghost sm" aria-label="Voice mode" title="Talk instead" onClick={() => setVoice(true)} disabled={!active || active === 'plan'}><AudioLines size={14} /></button>
            <motion.button className="btn ghost sm" aria-label="Speak" onClick={talk} animate={listening ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ duration: 0.8, repeat: listening ? Infinity : 0 }}
              style={{ background: listening ? 'var(--ink)' : undefined, color: listening ? '#fff' : undefined }}><Mic size={14} /></motion.button>
            <motion.button whileTap={{ scale: 0.9 }} className="send-btn" aria-label="Send" onClick={send} style={{ background: draft.trim() || file ? 'var(--cii)' : 'var(--line)', transition: 'background .2s' }}><ArrowUp size={17} color="#fff" /></motion.button>
            </div>
          </div>
        </div>
        </>}
      </div>

      <AnimatePresence>{brainOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBrainOpen(false)}
          style={{ position: 'absolute', inset: 0, background: 'rgba(250,250,249,0.82)', backdropFilter: 'blur(8px)', display: 'grid', placeItems: 'center', zIndex: 5 }}>
          <motion.div initial={{ scale: 0.92, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} transition={spring} onClick={e => e.stopPropagation()}
            className="card" style={{ width: 640, padding: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 600 }}>Everything CII AI knows about you</div><div className="meta">{nodes.length} signals · grouped by topic · grows as you talk</div></div>
              <button className="btn ghost sm" aria-label="Close" onClick={() => setBrainOpen(false)}><X size={14} /></button>
            </div>
            <KnowledgeGraph nodes={nodes} width={600} height={420} center="Rakesh" thinking={busy} newest={nodes[nodes.length - 1]?.id} />
            <div className="meta" style={{ fontSize: 10.5 }}>With your consent · see, export or delete any time · it keeps evolving on your dashboard</div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{voice && <VoiceSheet title="Voice onboarding" script={VOICE} onClose={() => setVoice(false)} onDone={voiceDone} />}</AnimatePresence>
      <AnimatePresence>{map && <ReadyMap onDone={() => { localStorage.removeItem('cii-tour-done'); go('today') }} />}</AnimatePresence>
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
  const done = groups.filter(g => (picked[g.key] || []).length).length + ((picked.Products || []).length ? 1 : 0) + ((picked.Interests || []).length ? 1 : 0)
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
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontWeight: 500 }}>What do you make? <span className="muted" style={{ fontWeight: 400 }}>HS codes</span></span>
              <span className="meta" style={{ fontSize: 10.5 }}>{(picked.Products || []).length ? <span style={{ color: 'var(--green)' }}>✓ {(picked.Products || []).length} selected</span> : 'Search, browse or pick a suggestion'}</span>
            </div>
            <HsPicker value={(picked.Products || []).map(x => x.replace('HS ', ''))} onChange={v => setPicked(p => ({ ...p, Products: v.map(c => 'HS ' + c) }))} suggested={SUGGEST.hs} />
          </div>
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontWeight: 500 }}>Sectors, interests and B2B networking <span className="muted" style={{ fontWeight: 400 }}>same as your CII profile</span></span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="meta">Sectors you follow</span>
              <SearchChips options={SECTORS} suggested={SUGGEST.sectors} value={picked.Interests || []} onChange={v => setPicked(p => ({ ...p, Interests: v }))} placeholder={`Search ${SECTORS.length} sectors`} /></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="meta">Areas of interest</span>
              <SearchChips options={AREAS} suggested={SUGGEST.areas} value={picked.Areas || []} onChange={v => setPicked(p => ({ ...p, Areas: v }))} placeholder="Search areas" /></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="meta">Through CII, I'm looking for</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{NETWORKING.map(o => <Chip key={o} on={(picked.Networking || []).includes(o)} onClick={() => toggle('Networking', o)}>{o.replace('Looking for a ', 'A ')}</Chip>)}</div></div>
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
            <div className="meta">{done} of {groups.length + 2} sections done</div>
            <div className="bar" style={{ marginTop: 6 }}><motion.i animate={{ width: `${(done / (groups.length + 2)) * 100}%` }} transition={spring} /></div>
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

/* ---------------- the orb introduces itself ---------------- */
function Cover({ onChoose, onSkip }: { onChoose: (c: string) => void; onSkip: () => void }) {
  const a = readAuth()
  const HEAD = "Hi Rakesh. I'm CII AI."
  const TAG = 'I can do everything the specialist advisors do. They each go deep on one job; I give you the general focus, for your business.'
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState(0) // 0 typing, 1 tagline, 2 cards, 3 ask
  const [why, setWhy] = useState(false)
  useEffect(() => {
    if (n < HEAD.length) { const t = setTimeout(() => setN(v => v + 1), n === 0 ? 700 : HEAD[n - 1] === '.' ? 380 : 55); return () => clearTimeout(t) }
    const ts = [setTimeout(() => setPhase(1), 250), setTimeout(() => setPhase(2), 1500), setTimeout(() => setPhase(3), 2300)]
    return () => ts.forEach(clearTimeout)
  }, [n])
  const words = TAG.split(' ')
  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg)' }}>
      <FlowBar step={1} right={<button className="btn ghost sm" onClick={onSkip}>Skip for now</button>} />
      <div style={{ maxWidth: 980, margin: '0 auto', padding: '40px 28px 64px', textAlign: 'center' }}>
        <motion.div layoutId="cii-orb" transition={{ duration: 0.7, ease }} style={{ width: 132, margin: '0 auto' }}>
          <Orb mood={phase === 0 ? 'responding' : phase < 3 ? 'listening' : 'idle'} particles={1600} label="CII AI" />
        </motion.div>
        <h1 aria-label={HEAD} style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 'clamp(34px, 4.4vw, 52px)', letterSpacing: '-0.02em', lineHeight: 1.1, margin: '26px 0 0', minHeight: '1.1em' }}>
          <span aria-hidden className="gtext">{HEAD.slice(0, n)}</span>
          {n < HEAD.length && <motion.span aria-hidden animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
            style={{ display: 'inline-block', width: '0.42em', height: '0.9em', background: 'var(--ink)', marginLeft: 6, verticalAlign: '-0.08em' }} />}
        </h1>
        <p style={{ fontFamily: 'var(--display)', fontSize: 19, color: 'var(--mute)', margin: '14px auto 0', maxWidth: 560, minHeight: '3em', lineHeight: 1.5 }}>
          {phase >= 1 && words.map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ delay: i * 0.05, duration: 0.4 }}>{w} </motion.span>
          ))}
        </p>
        {a && phase >= 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="meta" style={{ marginTop: 4, display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <img src={a.photo} alt="" width={20} height={20} style={{ borderRadius: '50%', objectFit: 'cover' }} /> You signed in with {PROVIDER[a.method]}, so I already know a little about you.
          </motion.div>
        )}
        <AnimatePresence>
          {phase >= 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} style={{ marginTop: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 22, letterSpacing: '-0.01em' }}>To do this well, I need two minutes with you.</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button className="btn primary" style={{ height: 42, borderRadius: 12, padding: '0 18px' }} onClick={() => onChoose("Let's chat")}><Sparkles size={14} /> Let's chat</button>
                <button className="btn ghost" style={{ height: 42, borderRadius: 12, padding: '0 18px' }} onClick={() => onChoose("I'd rather fill a form")}><ListChecks size={14} /> Fill a form instead</button>
                <button className="btn sm" style={{ height: 42, color: 'var(--mute)' }} onClick={() => setWhy(v => !v)}>Why do you need this?</button>
              </div>
              <AnimatePresence>
                {why && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="muted" style={{ maxWidth: 520, margin: 0, fontSize: 14, overflow: 'hidden' }}>
                    So I can be useful from day one: the right buyers, tenders, rules and events for you, not for everyone. Everything is stored with your consent, and you can see, export or delete it any time.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {phase >= 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 48 }}>
              <div className="meta" style={{ letterSpacing: '0.14em', fontSize: 10.5, marginBottom: 14 }}>WHAT I DO FOR YOU</div>
              <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                {CAN.slice(0, 3).map((c, i) => (
                  <motion.div key={c.t} initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: i * 0.07, duration: 0.5, ease }}
                    className="card" style={{ position: 'relative', padding: '22px 18px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, boxShadow: 'none' }}>
                    <span className="meta" style={{ position: 'absolute', left: 12, top: 10, fontSize: 10 }}>{String(i + 1).padStart(2, '0')}</span>
                    <span style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}><c.icon size={17} strokeWidth={1.5} /></span>
                    <span style={{ fontFamily: 'var(--display)', fontSize: 19, letterSpacing: '-0.01em' }}>{c.t}</span>
                    <span className="muted" style={{ fontSize: 12.5, lineHeight: 1.5, maxWidth: 220 }}>{c.d}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* HSN: pick products (we may not have shipping bills), then say what each one does */
function HsnWidget({ onDone, onOther }: { onDone: (v: string[]) => void; onOther: () => void }) {
  const [codes, setCodes] = useState<string[]>([])
  const [use, setUse] = useState<Record<string, string>>({})
  const [main, setMain] = useState('')
  const ready = codes.length > 0 && codes.every(c => use[c])
  return (
    <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
      <HsPicker value={codes} onChange={v => { setCodes(v); if (!v.includes(main)) setMain(v[0] || '') }} suggested={SUGGEST.hs} />
      <AnimatePresence>
        {codes.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease }} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--line-2)', paddingTop: 12 }}>
            <span className="meta" style={{ fontSize: 10.5 }}>YOUR PRODUCTS · WHERE DOES EACH ONE SELL? · ● MAIN PRODUCT</span>
            {codes.map(c => { const h = hsFind(c); return (
              <motion.div key={c} className="stack-m" layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', minWidth: 0 }}>
                  <button onClick={() => setMain(c)} title="Main product" aria-pressed={main === c}
                    style={{ width: 18, height: 18, borderRadius: '50%', border: '1.5px solid ' + (main === c ? 'var(--ink)' : 'var(--line)'), background: 'transparent', display: 'grid', placeItems: 'center', padding: 0, cursor: 'pointer', flex: 'none' }}>
                    {main === c && <motion.span layoutId="hsn-main" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ink)' }} />}
                  </button>
                  <span style={{ font: '500 12px var(--mono)', background: 'var(--sunk)', borderRadius: 6, padding: '3px 7px' }}>{c}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h?.name}</span>
                </div>
                <div className="hsn-seg" style={{ display: 'flex', background: 'var(--sunk)', borderRadius: 9, padding: 2 }}>
                  {HSN_USE.map(u => (
                    <button key={u} onClick={() => setUse(x => ({ ...x, [c]: u }))}
                      style={{ position: 'relative', height: 26, padding: '0 9px', border: 'none', background: 'transparent', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', color: use[c] === u ? 'var(--ink)' : 'var(--mute)' }}>
                      {use[c] === u && <motion.span layoutId={'hsn-' + c} transition={spring} style={{ position: 'absolute', inset: 0, background: 'var(--panel)', borderRadius: 7, boxShadow: 'var(--shadow)' }} />}
                      <span style={{ position: 'relative' }}>{u}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) })}
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn primary sm" disabled={!ready} style={{ opacity: ready ? 1 : 0.4 }}
          onClick={() => onDone(codes.map(c => `${hsFind(c)?.name.split(' of ')[0]} (${c}): ${use[c].toLowerCase()}${main === c ? ', main product' : ''}`))}>Done <ArrowRight size={13} /></button>
        <span className="meta" style={{ fontSize: 10.5 }}>{!codes.length ? 'Pick at least one product' : ready ? '' : 'Set where each product sells'}</span>
        <span style={{ flex: 1 }} />
        <Chip onClick={onOther}>Not sure? Describe it</Chip>
      </div>
    </div>
  )
}

/* sectors, areas of interest, B2B networking: the same options as the portal profile, 3 suggestions first */
function InterestsWidget({ onDone, setPicked }: { onDone: (v: string[]) => void; setPicked: (f: (p: Record<string, string[]>) => Record<string, string[]>) => void }) {
  const [sectors, setSectors] = useState<string[]>(SUGGEST.sectors)
  const [areas, setAreas] = useState<string[]>(SUGGEST.areas.slice(0, 2))
  const [net, setNet] = useState<string[]>(SUGGEST.networking)
  const ok = sectors.length && areas.length && net.length
  const Sec = ({ n, t, hint, children }: { n: number; t: string; hint: string; children: React.ReactNode }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 500 }}><span className="meta" style={{ marginRight: 8 }}>{n}</span>{t}</span>
        <span className="meta" style={{ fontSize: 10.5 }}>{hint}</span>
      </div>
      {children}
    </div>
  )
  return (
    <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'none' }}>
      <Sec n={1} t="Sectors you follow" hint="For insights and policy alerts">
        <SearchChips options={SECTORS} suggested={SUGGEST.sectors} value={sectors} onChange={setSectors} placeholder={`Search ${SECTORS.length} sectors`} />
      </Sec>
      <Sec n={2} t="Your areas of interest" hint="Tunes what I write for you">
        <SearchChips options={AREAS} suggested={SUGGEST.areas} value={areas} onChange={setAreas} placeholder="Search areas" />
      </Sec>
      <Sec n={3} t="Through CII, I'm looking for" hint="B2B networking">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {NETWORKING.map(o => <Chip key={o} on={net.includes(o)} onClick={() => setNet(v => v.includes(o) ? v.filter(x => x !== o) : [...v, o])}>{o.replace('Looking for a ', 'A ')}</Chip>)}
        </div>
      </Sec>
      <div><button className="btn primary sm" disabled={!ok} style={{ opacity: ok ? 1 : 0.4 }} onClick={() => {
        setPicked(p => ({ ...p, Interests: [...sectors, ...areas.slice(0, 2)] }))
        onDone([sectors.join(', '), net.map(n => n.replace('Looking for a ', '')).join(', ')])
      }}>Done <ArrowRight size={13} /></button></div>
    </div>
  )
}
