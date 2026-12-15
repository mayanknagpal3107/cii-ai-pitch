import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowDown, Mic, Check, Bell, MessageCircle, ThumbsUp, ThumbsDown, Copy, Globe, FileText, Landmark, Radio, Sparkles, Download, Presentation, ShieldCheck, Mail, CornerDownRight, ChevronRight, Volume2, RotateCcw, Pencil, Square, AudioLines } from 'lucide-react'
import Orb, { type OrbMood } from '../ui/Orb'
import { ABOUT, AdvisorIcon, advisor, type AdvisorId } from '../ui/advisors'
import { ease, spring, TextSwap, NumberRoll } from '../ui/kit'
import type { Route } from '../App'
import { VoiceSheet, AttachButton, AttachmentChips, useAttachments, type VoiceLine } from '../ui/Voice'

// Same question a member asked on the live platform.
const Q = 'I export auto components to the US and EU. What tariffs do I pay in the US today, and what do I need to do for CBAM?'
const STEPS = [
  'Reading your question: 2 markets, 2 regulations',
  'Checking your products: HS 8708.99 and 7326.19',
  'Searching CII Policy Advocacy, Intelscribe and Knowledge Mgmt',
  'Cross-checking USTR and EU sources',
  'Working out what applies to you, not everyone',
]
const SOURCES = [
  { icon: Landmark, label: 'US Section 232: autos and parts', kind: 'Verified web · Federal Register', quote: 'Auto parts listed in Annex I are subject to an additional 25% ad valorem duty.' },
  { icon: Landmark, label: 'CII note to MoCI: the 50% tariff challenge', kind: 'CII Policy Advocacy · Dec 2025', quote: 'Goods already covered under Section 232 are not subject to the additional reciprocal duties.' },
  { icon: Globe, label: 'EU CBAM Regulation 2023/956, Annex I', kind: 'Verified web · EUR-Lex', quote: 'Articles of iron or steel of CN 7326 are covered goods. Chapter 87 goods are not listed.' },
  { icon: Radio, label: 'CBAM for engineering exporters', kind: 'Intelscribe · CII webinar, Sep 2026', quote: 'Buyers are asking for plant-level emissions now, months before any certificate is bought.' },
  { icon: FileText, label: 'CII CBAM MRV Toolkit for MSMEs', kind: 'Knowledge Mgmt', quote: 'A plant-level MRV set-up takes 6 to 8 weeks for a single-site forging unit.' },
]
const FOLLOWUPS = [
  { id: 'report', icon: FileText, t: 'Make a one-page CBAM brief for my EU buyer' },
  { id: 'slides', icon: Presentation, t: 'Turn this into 3 slides for my board' },
  { id: 'people', icon: ShieldCheck, t: 'Who in CII can verify my emissions data?' },
  { id: 'hindi', icon: Globe, t: 'Explain the tariff part in Hindi' },
]

/* ---------- small pieces ---------- */
function Cite({ n }: { n: number }) {
  const [o, setO] = useState(false)
  const s = SOURCES[n - 1]
  return (
    <span style={{ position: 'relative' }} onMouseEnter={() => setO(true)} onMouseLeave={() => setO(false)}>
      <span style={{ display: 'inline-grid', placeItems: 'center', minWidth: 17, height: 17, borderRadius: 5, background: o ? 'var(--ink)' : 'var(--sunk)', color: o ? '#fff' : 'var(--ink-2)', fontFamily: 'var(--mono)', fontSize: 10.5, margin: '0 2px', verticalAlign: 1, transition: 'background .2s' }}>{n}</span>
      <AnimatePresence>
        {o && (
          <motion.span initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.18 }}
            style={{ position: 'absolute', bottom: 24, left: -20, width: 300, zIndex: 20, background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12, boxShadow: 'var(--shadow-lg)', padding: 12, display: 'block', fontSize: 14 }}>
            <span className="meta" style={{ display: 'block', marginBottom: 4 }}>{s.kind}</span>
            <b style={{ fontWeight: 500, display: 'block', marginBottom: 6 }}>{s.label}</b>
            <span className="muted" style={{ fontSize: 12.5, display: 'block' }}>"{s.quote}"</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

const Block = ({ title, tag, children, delay = 0 }: { title: string; tag?: string; children: React.ReactNode; delay?: number }) => (
  <motion.div initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.55, ease, delay }} className="card" style={{ overflow: 'hidden' }}>
    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--line-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
      <b style={{ fontWeight: 500 }}>{title}</b>
      {tag && <span className="meta" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5 }}><Sparkles size={11} /> {tag}</span>}
    </div>
    {children}
  </motion.div>
)

/* ---------- generative UI blocks ---------- */
function TariffBlock() {
  const [v, setV] = useState(40)
  const duty = (v * 0.275).toFixed(1)
  return (
    <Block title="What you pay in the US, per shipment" tag="Generated table + calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
        <div style={{ padding: 16, borderRight: '1px solid var(--line-2)' }}>
          {[
            { l: 'Base MFN duty (8708.99)', r: '2.5%', on: true },
            { l: 'Section 232 autos and parts', r: '25%', on: true },
            { l: 'Reciprocal tariff on India', r: 'Does not stack', on: false },
          ].map((x, i) => (
            <motion.div key={x.l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
              style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px dashed var(--line)', color: x.on ? 'var(--ink)' : 'var(--mute)', textDecoration: x.on ? 'none' : 'line-through' }}>
              <span>{x.l}</span><span style={{ fontFamily: 'var(--mono)' }}>{x.r}</span>
            </motion.div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', fontWeight: 600 }}><span>Effective rate</span><span style={{ fontFamily: 'var(--mono)' }}>27.5%</span></div>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="meta">Your shipment value</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 26, fontWeight: 300 }}>${v}K</div>
          <input type="range" min={10} max={200} value={v} onChange={e => setV(+e.target.value)} style={{ width: '100%', accentColor: '#0a0a0a' }} />
          <div className="meta">US duty on this shipment</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 34, fontWeight: 300, letterSpacing: '-0.03em' }}><TextSwap text={'$' + duty + 'K'} /></div>
        </div>
      </div>
    </Block>
  )
}

function CbamBlock() {
  const rows = [
    { hs: '8708.99', p: 'Auto components', s: 'Not in CBAM scope', ok: true },
    { hs: '7326.19', p: 'Open-die forgings', s: 'In scope · report emissions', ok: false },
  ]
  const steps = [
    { w: 'Now', t: 'Tell Bremen Autoteile which lines are in scope', d: 'Avoids them asking for data on parts that are exempt.' },
    { w: '6 to 8 weeks', t: 'Set up plant-level emissions tracking (MRV)', d: 'Electricity, furnace fuel and steel inputs per tonne.' },
    { w: 'Before Feb 2027', t: 'Get emissions verified', d: 'Your importer buys CBAM certificates against this number.' },
  ]
  return (
    <Block title="CBAM: what applies to you" tag="Generated checklist" delay={0.15}>
      <div style={{ padding: '6px 16px' }}>
        {rows.map(r => (
          <div key={r.hs} style={{ display: 'grid', gridTemplateColumns: '80px minmax(0,1fr) auto', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line-2)', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{r.hs}</span><span>{r.p}</span>
            <span className={'chip ' + (r.ok ? 'green' : 'amber')}>{r.s}</span>
          </div>
        ))}
      </div>
      {steps.map((s, i) => (
        <div key={s.t} style={{ display: 'grid', gridTemplateColumns: '110px 14px minmax(0,1fr) auto', gap: 12, padding: '12px 16px', borderTop: '1px solid var(--line-2)' }}>
          <span className="meta" style={{ paddingTop: 2 }}>{s.w}</span>
          <span style={{ width: 10, height: 10, borderRadius: '50%', border: '1.5px solid var(--ink)', marginTop: 6, background: i === 0 ? 'var(--ink)' : 'transparent' }} />
          <div><div style={{ fontWeight: 500 }}>{s.t}</div><div className="muted" style={{ fontSize: 13 }}>{s.d}</div></div>
          <button className="btn ghost sm" style={{ width: 30, padding: 0 }} aria-label="Remind me"><Bell size={13} /></button>
        </div>
      ))}
    </Block>
  )
}

function ReportBlock() {
  return (
    <Block title="CBAM brief for Bremen Autoteile GmbH" tag="Generated report">
      <div style={{ display: 'grid', gridTemplateColumns: '180px minmax(0,1fr)' }}>
        <div style={{ padding: 16, borderRight: '1px solid var(--line-2)', background: 'var(--bg)' }}>
          {['Summary', 'Products in scope', 'Emissions method', 'Timeline', 'Contacts'].map((s, i) => (
            <motion.div key={s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12 }} style={{ padding: '6px 0', fontSize: 13, color: i === 0 ? 'var(--ink)' : 'var(--mute)', display: 'flex', gap: 8, alignItems: 'center' }}>
              {i < 3 ? <Check size={12} /> : <span className="shimmer" style={{ fontSize: 12 }}>●</span>} {s}
            </motion.div>
          ))}
        </div>
        <div style={{ padding: 20 }}>
          <div className="meta">Gupta Precision Forgings · 1 page · English and German</div>
          <div className="h2" style={{ margin: '8px 0 10px' }}>CBAM readiness: 1 of 2 product lines in scope</div>
          {[92, 100, 76, 88, 60].map((w, i) => <motion.div key={i} initial={{ width: 0 }} animate={{ width: w + '%' }} transition={{ delay: 0.3 + i * 0.1, duration: 0.6, ease }} style={{ height: 8, borderRadius: 4, background: 'var(--sunk)', margin: '8px 0' }} />)}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button className="btn primary sm"><Download size={13} /> PDF</button>
            <button className="btn ghost sm"><Mail size={13} /> Email to buyer</button>
          </div>
        </div>
      </div>
    </Block>
  )
}

function SlidesBlock() {
  const s = [
    { t: 'US: 27.5%, not 50%', b: ['232 covers our parts', 'Reciprocal does not stack'] },
    { t: 'EU: one line in CBAM', b: ['Forgings in scope', 'Auto parts exempt'] },
    { t: 'Plan: 8 weeks, ₹3 lakh', b: ['MRV set-up', 'Verification by Feb'] },
  ]
  return (
    <Block title="Board update · 3 slides" tag="Generated slides">
      <div style={{ display: 'flex', gap: 12, padding: 16, overflowX: 'auto', scrollSnapType: 'x mandatory' }}>
        {s.map((x, i) => (
          <motion.div key={x.t} initial={{ opacity: 0, y: 12, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.15, ...spring }} whileHover={{ y: -4 }}
            style={{ flex: '0 0 230px', aspectRatio: '16/9', borderRadius: 10, border: '1px solid var(--line)', background: i === 0 ? '#0a0a0a' : '#fff', color: i === 0 ? '#fff' : 'var(--ink)', padding: 14, display: 'flex', flexDirection: 'column', scrollSnapAlign: 'start' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9, opacity: 0.6 }}>0{i + 1}</span>
            <span style={{ fontFamily: 'var(--display)', fontSize: 17, fontWeight: 500, letterSpacing: '-0.02em', marginTop: 'auto' }}>{x.t}</span>
            {x.b.map(b => <span key={b} style={{ fontSize: 10.5, opacity: 0.7 }}>{b}</span>)}
          </motion.div>
        ))}
      </div>
      <div style={{ padding: '0 16px 14px', display: 'flex', gap: 8 }}><button className="btn ghost sm"><Download size={13} /> PowerPoint</button><button className="btn ghost sm">Edit report</button></div>
    </Block>
  )
}

function PeopleBlock() {
  const ppl = [
    { n: 'Dr Anjali Mehta', r: 'Head, Sustainability Services', c: 'CII Centre of Excellence for Sustainable Development', why: 'Runs the CBAM verification desk. Has helped 40+ forging units this year.', m: 96, ini: 'AM' },
    { n: 'Vikram Sood', r: 'Director', c: 'Sood Forge Tech, Ludhiana', why: 'Same products as you, already shipping CBAM data to 2 German buyers.', m: 89, ini: 'VS' },
  ]
  return (
    <Block title="People who can help" tag="Generated member profiles">
      {ppl.map((p, i) => (
        <motion.div key={p.n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} style={{ display: 'flex', gap: 14, padding: 16, borderBottom: i === 0 ? '1px solid var(--line-2)' : 0, alignItems: 'flex-start' }}>
          <div className="avatar" style={{ width: 42, height: 42, background: i ? '#f3efff' : '#e8eefc' }}>{p.ini}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><b style={{ fontWeight: 500 }}>{p.n}</b><span className="chip green" style={{ height: 20, fontSize: 11 }}><Check size={10} /> Verified</span></div>
            <div className="muted" style={{ fontSize: 13 }}>{p.r} · {p.c}</div>
            <div style={{ fontSize: 13.5, marginTop: 6 }}>{p.why}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 300 }}><NumberRoll to={p.m} />%</div>
            <div className="meta">match</div>
            <button className="btn primary sm" style={{ marginTop: 8 }}>Request intro</button>
          </div>
        </motion.div>
      ))}
    </Block>
  )
}

function HindiBlock() {
  return (
    <Block title="हिन्दी में" tag="Translated, same sources">
      <div style={{ padding: 16, fontSize: 15, lineHeight: 1.7 }}>आपके ऑटो पार्ट्स (8708.99) पर अमेरिका में कुल <b>27.5%</b> ड्यूटी लगती है: 2.5% बेस और 25% सेक्शन 232। 50% वाला टैरिफ आपके पार्ट्स पर लागू नहीं होता, क्योंकि सेक्शन 232 वाले सामान पर रेसिप्रोकल टैरिफ नहीं जुड़ता।</div>
    </Block>
  )
}

/* ---------- voice mode ---------- */
const ASK_VOICE: VoiceLine[] = [
  { who: 'ai', t: 'Namaste Rakesh. Bataiye, aaj kis cheez mein madad karoon?' },
  { who: 'me', t: 'Mera sawaal hai US tariff ke baare mein. Auto parts par abhi kitna lag raha hai?', act: 'Looked up US duty on HS 8708.99' },
  { who: 'ai', t: 'Your 8708.99 parts pay 27.5% in total. The 50% tariff does not apply to you.', act: 'Checked 3 CII trade notes and the US notice' },
  { who: 'me', t: 'And the EU CBAM? What do we have to do?' },
  { who: 'ai', t: 'Only your forgings are in scope. I have made a 3-step plan and can send it to your WhatsApp.', act: 'Drafted a 3-step CBAM plan' },
  { who: 'me', t: 'Haan, bhej do. Aur Bremen wale buyer ko bhi copy karna.', act: 'Sent the plan to your WhatsApp' },
  { who: 'ai', t: 'Done. I have drafted an email to Bremen Autoteile for you to approve.', act: 'Drafted email to Bremen Autoteile · waiting for you' },
]

/* ---------- screen ---------- */
/* ---------- chat engine ---------- */
type Part = { t: 'p' | 'h' | 'li'; s: string } | { t: 'block'; id: 'tariff' | 'cbam' | 'report' | 'slides' | 'people' | 'hindi' }
type Answer = { steps: string[]; src: number[]; parts: Part[]; follow?: string[] }
type Msg = { id: number; role: 'user' | 'ai'; text?: string; files?: string[]; ans?: Answer; status?: 'thinking' | 'streaming' | 'done' | 'stopped'; shown?: number; step?: number; ms?: number; fb?: 'up' | 'down'; ver?: number; vers?: number }

const BLOCKS = { tariff: TariffBlock, cbam: CbamBlock, report: ReportBlock, slides: SlidesBlock, people: PeopleBlock, hindi: HindiBlock }
const BLOCK_COST = 60
const ANSWERS: Record<string, Answer> = {
  main: { steps: STEPS, src: [1, 2, 3, 4, 5], parts: [
    { t: 'p', s: '**Short answer: you pay 27.5% in the US, not 50%, and only your forgings need CBAM work.**' },
    { t: 'p', s: "Your auto parts are covered by the Section 232 duty [1], and goods under 232 don't get the reciprocal tariff on top [2]. In the EU, chapter 87 auto parts are outside CBAM, but your 7326 forgings are in scope [3]." },
    { t: 'h', s: 'US tariffs on your shipments' }, { t: 'block', id: 'tariff' },
    { t: 'h', s: 'CBAM: what applies to you' },
    { t: 'p', s: 'German buyers are already asking for plant-level data [4], so start tracking emissions now [5].' }, { t: 'block', id: 'cbam' },
    { t: 'h', s: 'This week' },
    { t: 'li', s: 'Tell Bremen Autoteile that only your **7326 forgings** are in CBAM scope.' },
    { t: 'li', s: 'Start plant-level emissions tracking. It takes **6 to 8 weeks**.' },
    { t: 'li', s: 'Keep quoting US buyers at **27.5%** effective duty.' },
  ], follow: ['report', 'slides', 'people', 'hindi'] },
  report: { steps: ['Pulling your CBAM facts', 'Drafting in English and German', 'Formatting one page'], src: [3, 5], parts: [{ t: 'p', s: 'Here is a one-page brief you can send to **Bremen Autoteile GmbH**. It covers scope, method and timeline [3][5].' }, { t: 'block', id: 'report' }], follow: ['slides', 'people'] },
  slides: { steps: ['Picking the 3 decisions for your board', 'Building slides'], src: [1, 3], parts: [{ t: 'p', s: 'Three slides for your board: the tariff picture, CBAM exposure, and the ask.' }, { t: 'block', id: 'slides' }], follow: ['report', 'hindi'] },
  people: { steps: ['Searching the CII network', 'Checking who verifies emissions'], src: [5], parts: [{ t: 'p', s: 'These members and CII centres can verify plant-level emissions. I can draft an intro to any of them.' }, { t: 'block', id: 'people' }], follow: ['report'] },
  hindi: { steps: ['Translating to Hindi'], src: [1, 2], parts: [{ t: 'p', s: 'हिंदी में सारांश:' }, { t: 'block', id: 'hindi' }], follow: ['report'] },
}
const FOLLOW_Q: Record<string, string> = Object.fromEntries(FOLLOWUPS.map(f => [f.id, f.t]))
const generic = (q: string, who: AdvisorId): Answer => {
  const a = advisor(who)
  return { steps: ['Reading your question', 'Checking your profile: forgings, HS 7307 and 7326, Faridabad', 'Searching CII sources'], src: [2, 5], parts: [
    { t: 'p', s: `Here is what I found for **"${q.length > 70 ? q.slice(0, 70) + '…' : q}"**, based on your profile [2].` },
    { t: 'li', s: who === 'niti' ? 'Two schemes fit you today: **PLI for auto components** (partly) and **Haryana MSME capital subsidy**.' : who === 'setu' ? '**3 members** in NCR match: two buyers and one forging-simulation specialist.' : 'The most relevant CII material is the **CBAM MRV Toolkit** and last month\'s policy note.' },
    { t: 'li', s: 'Your biggest lever this quarter is **BIS certification** for flanges, before 1 March 2027.' },
    { t: 'li', s: `I can turn this into a plan with dates${who !== 'cii' ? ', as your ' + a.name + ' advisor' : ''}.` },
  ], follow: ['report', 'people'] }
}
const plen = (p: Part) => (p.t === 'block' ? BLOCK_COST : p.s.length + 1)
const total = (a: Answer) => a.parts.reduce((n, p) => n + plen(p), 0)

function Rich({ s }: { s: string }) {
  const out: React.ReactNode[] = []
  s.split(/(\*\*[^*]+\*\*|\[\d\])/g).forEach((x, i) => {
    if (/^\*\*/.test(x)) out.push(<b key={i} style={{ fontWeight: 600 }}>{x.slice(2, -2)}</b>)
    else if (/^\[\d\]$/.test(x)) out.push(<Cite key={i} n={+x[1]} />)
    else out.push(x)
  })
  return <>{out}</>
}
function partial(s: string, n: number) {
  // don't cut inside **bold** or a [n] citation while streaming
  let t = s.slice(0, n)
  const opens = (t.match(/\*\*/g) || []).length
  if (opens % 2) t += '**'
  return t.replace(/\[\d?$/, '')
}

function AiMessage({ m, last, onStop, onContinue, onRegen, onFollow, onFb, who }: { m: Msg; last: boolean; onStop: () => void; onContinue: () => void; onRegen: () => void; onFollow: (id: string) => void; onFb: (v: 'up' | 'down') => void; who: AdvisorId }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [reading, setReading] = useState(false)
  const [fbOpen, setFbOpen] = useState(false)
  const [fbSent, setFbSent] = useState(false)
  const a = m.ans!
  let budget = m.shown ?? 0
  const streaming = m.status === 'streaming'
  const mood: OrbMood = m.status === 'thinking' ? 'thinking' : streaming ? 'responding' : m.fb === 'up' ? 'happy' : 'idle'
  return (
    <div className="msg-ai" style={{ display: 'flex', gap: 14 }}>
      <span style={{ position: 'relative', width: 34, height: 34, flex: 'none', marginTop: 2 }}>
        <Orb size={34} mood={mood} particles={520} />
        {who !== 'cii' && <span style={{ position: 'absolute', right: -5, bottom: -5 }}><AdvisorIcon id={who} size={16} /></span>}
      </span>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* thinking line / collapsed reasoning */}
        {m.status === 'thinking' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 6 }}>
            <span className="shimmer" style={{ fontWeight: 500, fontSize: 14.5 }}><TextSwap text={a.steps[Math.min(m.step ?? 0, a.steps.length - 1)] + '…'} /></span>
            {[92, 78, 60].map((w, i) => <div key={i} className="sk" style={{ height: 12, borderRadius: 6, width: w + '%', animationDelay: i * 0.15 + 's' }} />)}
          </div>
        ) : (
          <button onClick={() => setOpen(o => !o)} className="muted" style={{ alignSelf: 'flex-start', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, paddingTop: 8 }}>
            <ChevronRight size={13} style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .2s' }} /> Thought for {((m.ms ?? 3200) / 1000).toFixed(1)}s · {a.src.length} sources
          </button>
        )}
        <AnimatePresence>{open && m.status !== 'thinking' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', borderLeft: '2px solid var(--line)', paddingLeft: 12 }}>
            {a.steps.map(s => <div key={s} className="muted" style={{ fontSize: 13, padding: '3px 0', display: 'flex', gap: 6, alignItems: 'center' }}><Check size={12} /> {s}</div>)}
          </motion.div>
        )}</AnimatePresence>
        {m.status !== 'thinking' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {a.src.map((n, i) => { const S = SOURCES[n - 1]; return (
              <motion.span key={n} className="chip line" initial={{ opacity: 0, scale: 0.7, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ ...spring, delay: i * 0.06 }} style={{ height: 26 }}>
                <span className="meta" style={{ fontSize: 10 }}>{n}</span><S.icon size={12} />{S.label}
              </motion.span>
            ) })}
          </div>
        )}
        {/* streamed body */}
        {m.status !== 'thinking' && (
          <div className="md" style={{ fontSize: 15.5, lineHeight: 1.65 }}>
            {a.parts.map((p, i) => {
              if (budget <= 0) return null
              const cost = plen(p); const n = Math.min(budget, cost); budget -= cost
              const cur = budget < 0 && streaming
              if (p.t === 'block') { const B = BLOCKS[p.id]; return n >= cost ? <div key={i} style={{ margin: '12px 0' }}><B /></div> : <div key={i} className="sk" style={{ height: 120, borderRadius: 16, margin: '12px 0' }} /> }
              const txt = partial(p.s, n)
              const caret = cur ? <span className="caret" /> : null
              if (p.t === 'h') return <h3 key={i} className="h3" style={{ fontSize: 17, margin: '18px 0 6px' }}>{txt}{caret}</h3>
              if (p.t === 'li') return <div key={i} style={{ display: 'flex', gap: 10, margin: '4px 0' }}><span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--ink)', marginTop: 11, flex: 'none' }} /><span><Rich s={txt} />{caret}</span></div>
              return <p key={i} style={{ margin: '0 0 10px' }}><Rich s={txt} />{caret}</p>
            })}
          </div>
        )}
        {m.status === 'stopped' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="muted" style={{ fontSize: 13 }}>You stopped this response.</span><button className="btn ghost sm" onClick={onContinue}>Continue</button></div>
        )}
        {/* actions */}
        {(m.status === 'done' || m.status === 'stopped') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="msg-actions" style={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative' }}>
            <button className="act" title="Copy" onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1400) }}>{copied ? <Check size={15} /> : <Copy size={15} />}</button>
            <button className={'act' + (m.fb === 'up' ? ' on' : '')} title="Good response" onClick={() => onFb('up')}><ThumbsUp size={15} fill={m.fb === 'up' ? 'currentColor' : 'none'} /></button>
            <button className={'act' + (m.fb === 'down' ? ' on' : '')} title="Bad response" onClick={() => { onFb('down'); setFbOpen(true) }}><ThumbsDown size={15} fill={m.fb === 'down' ? 'currentColor' : 'none'} /></button>
            <button className={'act' + (reading ? ' on' : '')} title="Read aloud" onClick={() => setReading(r => !r)}>{reading ? <span className="eq"><i /><i /><i /></span> : <Volume2 size={15} />}</button>
            <button className="act" title="Regenerate" onClick={onRegen}><RotateCcw size={15} /></button>
            <button className="act" title="Send to WhatsApp"><MessageCircle size={15} /></button>
            {(m.vers ?? 1) > 1 && <span className="meta" style={{ fontSize: 11, marginLeft: 6 }}>‹ {m.ver}/{m.vers} ›</span>}
            <AnimatePresence>{fbOpen && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card" style={{ position: 'absolute', top: 36, left: 0, width: 380, padding: 14, zIndex: 10, boxShadow: 'var(--shadow-lg)' }}>
                {fbSent ? <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}><Check size={15} color="var(--green)" /> Thanks. CII's content team reviews this feedback.</div> : <>
                  <div style={{ fontWeight: 500, marginBottom: 8 }}>What went wrong?</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>{['Not accurate', 'Out of date', 'Not relevant to me', 'Too long', 'Missing sources', 'Other'].map(r => <button key={r} className="chip line fbr" style={{ height: 30 }} onClick={e => (e.currentTarget.classList.toggle('on'))}>{r}</button>)}</div>
                  <textarea rows={2} placeholder="Tell us more (optional)" className="bb-in" style={{ fontSize: 13 }} />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 8 }}><button className="btn ghost sm" onClick={() => setFbOpen(false)}>Cancel</button><button className="btn primary sm" onClick={() => { setFbSent(true); setTimeout(() => setFbOpen(false), 1600) }}>Submit</button></div>
                </>}
              </motion.div>
            )}</AnimatePresence>
          </motion.div>
        )}
        {last && m.status === 'done' && a.follow && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
            {a.follow.map((id, i) => { const f = FOLLOWUPS.find(x => x.id === id)!; return (
              <motion.button key={id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06 }} whileHover={{ y: -2 }} onClick={() => onFollow(id)} className="chip line" style={{ height: 34, padding: '0 12px', fontSize: 13 }}>
                <f.icon size={13} /> {f.t}
              </motion.button>
            ) })}
          </div>
        )}
        {streaming && <span style={{ display: 'none' }} onClick={onStop} />}
      </div>
    </div>
  )
}

function UserMessage({ m, onEdit }: { m: Msg; onEdit: (t: string) => void }) {
  const [ed, setEd] = useState(false)
  const [v, setV] = useState(m.text || '')
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className="msg-user" style={{ alignSelf: 'flex-end', maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
      {m.files && <div style={{ display: 'flex', gap: 6 }}>{m.files.map(f => <span key={f} className="chip line" style={{ height: 30 }}><FileText size={13} /> {f}</span>)}</div>}
      {ed ? (
        <div className="card" style={{ padding: 10, width: 520, maxWidth: '100%', boxShadow: 'none' }}>
          <textarea value={v} onChange={e => setV(e.target.value)} rows={3} className="bb-in" />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 8 }}><button className="btn ghost sm" onClick={() => setEd(false)}>Cancel</button><button className="btn primary sm" onClick={() => { setEd(false); onEdit(v) }}>Send</button></div>
        </div>
      ) : (
        <div style={{ background: 'var(--sunk)', padding: '10px 16px', borderRadius: '20px 20px 6px 20px', fontSize: 15, lineHeight: 1.5 }}>{m.text}</div>
      )}
      {!ed && <div className="msg-actions hover-only" style={{ display: 'flex', gap: 2 }}>
        <button className="act" title="Copy"><Copy size={14} /></button>
        <button className="act" title="Edit" onClick={() => setEd(true)}><Pencil size={14} /></button>
      </div>}
    </motion.div>
  )
}

let mid = 0
export default function Ask({ go, who = 'cii' }: { go: (r: Route) => void; who?: AdvisorId }) {
  const [mode, setMode] = useState<'text' | 'voice'>(() => (sessionStorage.getItem('cii-voice') ? (sessionStorage.removeItem('cii-voice'), 'voice') : 'text'))
  const att = useAttachments()
  const a = advisor(who)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [dictating, setDictating] = useState(false)
  const timers = useRef<number[]>([])
  const scroller = useRef<HTMLDivElement>(null)
  const [atBottom, setAtBottom] = useState(true)
  const ta = useRef<HTMLTextAreaElement>(null)
  const busy = msgs.some(m => m.status === 'thinking' || m.status === 'streaming')

  useEffect(() => { dispatchEvent(new CustomEvent('cii-chat', { detail: { who, busy } })) }, [busy, who])
  useEffect(() => () => { timers.current.forEach(clearTimeout); dispatchEvent(new CustomEvent('cii-chat', { detail: { who, busy: false } })) }, [who])
  const endRef = useRef<HTMLDivElement>(null)
  const pane = () => scroller.current?.closest('.view') as HTMLElement | null
  const stick = useRef(true)
  useEffect(() => {
    const el = pane(); if (!el) return
    const near = () => el.scrollHeight - el.scrollTop - el.clientHeight < 80
    const onScroll = () => { if (near()) stick.current = true; setAtBottom(stick.current || near()) }
    const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) { stick.current = false; setAtBottom(false) } }
    el.addEventListener('scroll', onScroll); el.addEventListener('wheel', onWheel)
    return () => { el.removeEventListener('scroll', onScroll); el.removeEventListener('wheel', onWheel) }
  }, [])
  useEffect(() => { if (stick.current && msgs.length) { const el = pane(); if (el) el.scrollTop = el.scrollHeight } }, [msgs])
  useEffect(() => { const el = ta.current; if (el) { el.style.height = 'auto'; el.style.height = Math.min(200, el.scrollHeight) + 'px' } }, [draft])

  const patch = (id: number, f: (m: Msg) => Partial<Msg>) => setMsgs(ms => ms.map(m => (m.id === id ? { ...m, ...f(m) } : m)))
  const stream = (id: number, ans: Answer, from = 0) => {
    const T = total(ans)
    const tick = (n: number) => {
      const t = window.setTimeout(() => {
        const nn = Math.min(T, n + 3 + Math.floor(Math.random() * 5))
        patch(id, () => ({ shown: nn, status: nn >= T ? 'done' : 'streaming' }))
        if (nn < T) tick(nn)
      }, 22)
      timers.current.push(t)
    }
    patch(id, () => ({ status: 'streaming', shown: from }))
    tick(from)
  }
  const respond = (ans: Answer, ver = 1, vers = 1) => {
    const id = ++mid
    setMsgs(ms => [...ms, { id, role: 'ai', ans, status: 'thinking', step: 0, shown: 0, ms: 2400 + ans.steps.length * 450, ver, vers }])
    ans.steps.forEach((_, i) => timers.current.push(window.setTimeout(() => patch(id, () => ({ step: i })), i * 650)))
    timers.current.push(window.setTimeout(() => stream(id, ans), ans.steps.length * 650 + 350))
  }
  const send = (text: string, ans?: Answer) => {
    const t = text.trim()
    if ((!t && !att.items.length) || busy) return
    setMsgs(ms => [...ms, { id: ++mid, role: 'user', text: t || 'Please read this', files: att.items.map(x => x.name) }])
    att.clear(); setDraft(''); stick.current = true; setAtBottom(true)
    respond(ans || (t === Q || /tariff|cbam/i.test(t) ? ANSWERS.main : generic(t, who)))
  }
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setMsgs(ms => ms.map(m => (m.status === 'thinking' || m.status === 'streaming' ? { ...m, status: 'stopped', shown: m.shown || 0 } : m))) }
  const dictate = () => {
    if (dictating) return
    setDictating(true)
    const text = who === 'niti' ? 'Which schemes am I eligible for as a forging unit in Haryana?' : Q
    let n = 0
    const id = window.setInterval(() => { n += 2; setDraft(text.slice(0, n)); if (n >= text.length) { clearInterval(id); setDictating(false) } }, 35)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ borderBottom: '1px solid var(--line-2)', padding: '10px 28px', display: 'flex', gap: 12, alignItems: 'center', position: 'sticky', top: 0, background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(8px)', zIndex: 5 }}>
        <AdvisorIcon id={who} size={30} live={busy} />
        <div style={{ lineHeight: 1.25 }}><div style={{ fontWeight: 500 }}>{msgs.length ? (msgs[0].text || '').slice(0, 60) : a.name}</div><div className="muted" style={{ fontSize: 12 }}>{a.name} · {busy ? <span className="shimmer">working…</span> : 'one continuous chat'}</div></div>
        <span style={{ flex: 1 }} />
        <button className="btn ghost sm" onClick={() => go('advisors')}>Other bots</button>
      </div>

      <div ref={scroller} style={{ flex: 1, maxWidth: 820, width: '100%', margin: '0 auto', padding: '28px 28px 24px' }}>
        {msgs.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} style={{ padding: '28px 0 20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>{who === 'cii' ? <Orb size={120} mood="curious" particles={1200} label="CII AI" /> : <AdvisorIcon id={who} size={88} />}</div>
              <h1 className="h1" style={{ fontSize: 34 }}><span className={who === 'cii' ? 'gtext' : undefined}>{a.name}</span><span className="muted"> · {a.role}</span></h1>
              <p className="sub" style={{ maxWidth: 540, margin: '10px auto 0' }}>{a.line}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, marginTop: 22 }}>
              {([['Role', a.role], ['Goal', ABOUT[who].goal], ['How it works', ABOUT[who].experience]] as const).map(([k, v], i) => (
                <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }} className="card" style={{ padding: 14, boxShadow: 'none' }}>
                  <div className="meta" style={{ fontSize: 10.5, marginBottom: 4 }}>{k}</div><div style={{ fontSize: 13.5, lineHeight: 1.45 }}>{v}</div>
                </motion.div>
              ))}
            </div>
            {ABOUT[who].last && (
              <div style={{ marginTop: 22 }}>
                <div className="meta" style={{ textAlign: 'center', marginBottom: 10 }}>Earlier in this chat · {ABOUT[who].last!.when}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: 0.75 }}>
                  <div style={{ alignSelf: 'flex-end', background: 'var(--sunk)', padding: '8px 14px', borderRadius: '18px 18px 6px 18px', fontSize: 14 }}>{ABOUT[who].last!.me}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14 }}><AdvisorIcon id={who} size={22} /> {ABOUT[who].last!.ai}</div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', marginTop: 24 }}>
              <div className="meta">Try asking</div>
              {(who === 'cii' ? [Q, ...ABOUT.cii.starters.slice(1)] : ABOUT[who].starters).map((q, i) => (
                <motion.button key={q} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }} whileHover={{ x: 3 }}
                  className="chip line" style={{ height: 'auto', minHeight: 34, padding: '6px 14px', fontSize: 13, whiteSpace: 'normal', textAlign: 'left' }} onClick={() => send(q)}>
                  <CornerDownRight size={12} /> {q}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {msgs.map((m, i) => m.role === 'user'
            ? <UserMessage key={m.id} m={m} onEdit={t => { if (!busy) { setMsgs(ms => ms.slice(0, i)); setTimeout(() => send(t), 0) } }} />
            : <AiMessage key={m.id} m={m} who={who} last={i === msgs.length - 1}
                onStop={stop}
                onContinue={() => stream(m.id, m.ans!, m.shown || 0)}
                onRegen={() => { if (busy) return; const vers = (m.vers ?? 1) + 1; setMsgs(ms => ms.filter(x => x.id !== m.id)); respond(m.ans!, vers, vers) }}
                onFollow={id => send(FOLLOW_Q[id], ANSWERS[id])}
                onFb={v => patch(m.id, x => ({ fb: x.fb === v ? undefined : v }))} />)}
          <div ref={endRef} style={{ height: 1 }} />
        </div>
      </div>

      <div style={{ position: 'sticky', bottom: 0, padding: '10px 28px 18px', background: 'linear-gradient(to top, var(--bg) 75%, transparent)' }}>
        <AnimatePresence>{!atBottom && <motion.button initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => { stick.current = true; setAtBottom(true); pane()?.scrollTo({ top: 1e7, behavior: 'smooth' }) }} className="icon-btn" style={{ position: 'absolute', top: -40, left: '50%', marginLeft: -16, background: '#fff', border: '1px solid var(--line)' }}><ArrowDown size={15} /></motion.button>}</AnimatePresence>
        <div className={'card composer' + (busy ? ' beam on' : '')} style={{ maxWidth: 820, margin: '0 auto', borderRadius: 24, padding: 10 }}>
          {att.items.length > 0 && <div style={{ padding: '2px 4px 8px' }}><AttachmentChips items={att.items} remove={att.remove} /></div>}
          <AnimatePresence>{dictating && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 8px', overflow: 'hidden' }}>
              <span className="rec-dot" /><span className="meta">Transcribing · Hindi and English</span>
              <span className="wave">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: (i % 7) * 0.08 + 's' }} />)}</span>
            </motion.div>
          )}</AnimatePresence>
          <textarea ref={ta} value={draft} rows={1} onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft) } }}
            placeholder={dictating ? 'Listening…' : `Message ${a.name}…`}
            style={{ width: '100%', border: 'none', outline: 'none', resize: 'none', font: 'inherit', fontSize: 15.5, lineHeight: 1.5, padding: '6px 8px', background: 'transparent', minHeight: 30 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AttachButton onAdd={att.add} />
            <span className="chip" style={{ height: 30 }}><AdvisorIcon id={who} size={18} /> {a.name}</span>
            <span style={{ marginLeft: 'auto' }} />
            <button className={'act' + (dictating ? ' on' : '')} title="Dictate" onClick={dictate}><Mic size={17} /></button>
            {busy ? (
              <motion.button key="stop" initial={{ scale: 0.6 }} animate={{ scale: 1 }} whileTap={{ scale: 0.9 }} onClick={stop} aria-label="Stop" className="send-btn" style={{ background: 'var(--ink)' }}><Square size={12} fill="#fff" color="#fff" /></motion.button>
            ) : draft.trim() || att.items.length ? (
              <motion.button key="send" initial={{ scale: 0.6 }} animate={{ scale: 1 }} whileTap={{ scale: 0.9 }} onClick={() => send(draft)} aria-label="Send" className="send-btn" style={{ background: 'var(--cii)' }}><ArrowUp size={17} color="#fff" /></motion.button>
            ) : (
              <motion.button key="voice" initial={{ scale: 0.6 }} animate={{ scale: 1 }} whileTap={{ scale: 0.9 }} onClick={() => setMode('voice')} aria-label="Voice mode" title="Voice mode" className="send-btn" style={{ background: 'var(--ink)' }}><AudioLines size={17} color="#fff" /></motion.button>
            )}
          </div>
        </div>
        <div className="meta" style={{ textAlign: 'center', marginTop: 8, fontSize: 10.5 }}>CII AI can make mistakes. Check important facts with the sources.</div>
      </div>
      <AnimatePresence>{mode === 'voice' && <VoiceSheet title={'Voice with ' + a.name} script={ASK_VOICE} onClose={() => setMode('text')} />}</AnimatePresence>
    </div>
  )
}
