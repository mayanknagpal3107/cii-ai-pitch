import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Mic, Check, Bell, MessageCircle, ThumbsUp, ThumbsDown, Copy, Globe, FileText, Landmark, Radio, Sparkles, Download, Presentation, ShieldCheck, Mail, CornerDownRight, Keyboard } from 'lucide-react'
import Orb, { type OrbMood } from '../ui/Orb'
import { ABOUT, AdvisorIcon, advisor, type AdvisorId } from '../ui/advisors'
import { ease, spring, TextSwap, Typewriter, NumberRoll } from '../ui/kit'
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
export default function Ask({ go, who = 'cii' }: { go: (r: Route) => void; who?: AdvisorId }) {
  const [mode, setMode] = useState<'text' | 'voice'>(() => (sessionStorage.getItem('cii-voice') ? (sessionStorage.removeItem('cii-voice'), 'voice') : 'text'))
  const att = useAttachments()
  const [phase, setPhase] = useState<'idle' | 'thinking' | 'answer'>('idle')
  const [step, setStep] = useState(0)
  const [srcN, setSrcN] = useState(0)
  const [typed, setTyped] = useState(false)
  const [extra, setExtra] = useState<string[]>([])
  const [gen, setGen] = useState<string | null>(null)
  const [glad, setGlad] = useState(false)
  useEffect(() => { if (phase !== 'answer') return; setGlad(true); const t = setTimeout(() => setGlad(false), 2600); return () => clearTimeout(t) }, [phase])
  const orbMood: OrbMood = phase === 'thinking' ? 'thinking' : gen ? 'responding' : glad ? 'happy' : 'idle'
  const endRef = useRef<HTMLDivElement>(null)

  const run = () => {
    if (phase !== 'idle') return
    setPhase('thinking'); setStep(0); setSrcN(0)
    STEPS.forEach((_, i) => setTimeout(() => setStep(i), i * 850))
    SOURCES.forEach((_, i) => setTimeout(() => setSrcN(i + 1), 1500 + i * 280))
    setTimeout(() => setPhase('answer'), STEPS.length * 850 + 200)
  }
  const follow = (id: string) => {
    if (extra.includes(id) || gen) return
    setGen(id)
    setTimeout(() => { setExtra(e => [...e, id]); setGen(null) }, 1400)
  }
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [phase, typed, step, extra, gen])

  const a = advisor(who)
  const genLabel: Record<string, string> = { report: 'Drafting a report…', slides: 'Building slides…', people: 'Searching the CII network…', hindi: 'Translating…' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ borderBottom: '1px solid var(--line-2)', padding: '10px 28px', display: 'flex', gap: 12, alignItems: 'center' }}>
        <AdvisorIcon id={who} size={30} live={phase === 'thinking'} />
        <div style={{ lineHeight: 1.25 }}><div style={{ fontWeight: 500 }}>{a.name}</div><div className="muted" style={{ fontSize: 12 }}>{a.role} · one continuous chat</div></div>
        <span style={{ flex: 1 }} />
        <button className="btn ghost sm" onClick={() => go('advisors')}>Other bots</button>
      </div>

      <div style={{ flex: 1, maxWidth: 860, width: '100%', margin: '0 auto', padding: '28px 28px 24px' }}>
        {phase === 'idle' && (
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
                  <div style={{ alignSelf: 'flex-end', background: 'var(--sunk)', padding: '8px 12px', borderRadius: '14px 14px 4px 14px', fontSize: 14 }}>{ABOUT[who].last!.me}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14 }}><AdvisorIcon id={who} size={22} /> {ABOUT[who].last!.ai}</div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', marginTop: 24 }}>
              <div className="meta">Try asking</div>
              {(who === 'cii' ? [Q, ...ABOUT.cii.starters.slice(1)] : ABOUT[who].starters).map((s, i) => (
                <motion.button key={s} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }} whileHover={{ x: 3 }}
                  className="chip line" style={{ height: 'auto', minHeight: 34, padding: '6px 14px', fontSize: 13, whiteSpace: 'normal', textAlign: 'left' }} onClick={who === 'setu' ? () => go('connect') : run}>
                  <CornerDownRight size={12} /> {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {phase !== 'idle' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ alignSelf: 'flex-end', background: 'var(--sunk)', padding: '10px 14px', borderRadius: '16px 16px 4px 16px', maxWidth: '80%' }}>{Q}</motion.div>

            <div style={{ display: 'flex', gap: 12 }}>
              <span style={{ position: 'relative', width: 36, height: 36, flex: 'none' }}><Orb size={36} mood={orbMood} particles={520} />{who !== 'cii' && <span style={{ position: 'absolute', right: -4, bottom: -4 }}><AdvisorIcon id={who} size={16} ring={false} /></span>}</span>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 32 }}>
                  {phase === 'thinking'
                    ? <span className="shimmer" style={{ fontWeight: 500 }}><TextSwap text={STEPS[step] + '…'} /></span>
                    : <span className="muted" style={{ fontSize: 13 }}><Check size={13} style={{ verticalAlign: -2 }} /> Thought for 4.2 s · {SOURCES.length} sources, 3 from CII · grounded in your profile</span>}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SOURCES.slice(0, srcN).map((s, i) => (
                    <motion.span key={s.label} className="chip line" initial={{ opacity: 0, scale: 0.6, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={spring} style={{ height: 26 }}>
                      <span className="meta" style={{ fontSize: 10 }}>{i + 1}</span><s.icon size={12} />{s.label}
                    </motion.span>
                  ))}
                </div>

                {phase === 'answer' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
                    <div style={{ fontSize: 15.5, lineHeight: 1.65 }}>
                      <b style={{ fontWeight: 600 }}>
                        <Typewriter text="Short answer: you pay 27.5% in the US, not 50%, and only your forgings need CBAM work." onDone={() => setTyped(true)} />
                      </b>
                      {typed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                          {' '}Your auto parts are covered by the Section 232 duty<Cite n={1} />, and goods under 232 don't get the reciprocal tariff on top<Cite n={2} />. In the EU, chapter 87 auto parts are outside CBAM, but your 7326 forgings are in scope<Cite n={3} />. German buyers are already asking for plant-level data<Cite n={4} />, so start tracking emissions now<Cite n={5} />.
                        </motion.span>
                      )}
                    </div>

                    {typed && <TariffBlock />}
                    {typed && <CbamBlock />}

                    {extra.map(id => (
                      <div key={id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ alignSelf: 'flex-end', background: 'var(--sunk)', padding: '8px 12px', borderRadius: '14px 14px 4px 14px', fontSize: 14 }}>{FOLLOWUPS.find(f => f.id === id)!.t}</div>
                        {id === 'report' && <ReportBlock />}
                        {id === 'slides' && <SlidesBlock />}
                        {id === 'people' && <PeopleBlock />}
                        {id === 'hindi' && <HindiBlock />}
                      </div>
                    ))}
                    {gen && <div className="card beam on" style={{ padding: 16, display: 'flex', gap: 10, alignItems: 'center' }}><span className="shimmer" style={{ fontWeight: 500 }}>{genLabel[gen]}</span></div>}

                    {typed && (
                      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          {[Copy, ThumbsUp, ThumbsDown].map((I, k) => <button key={k} className="btn sm" style={{ width: 30, padding: 0, color: 'var(--mute)' }}><I size={14} /></button>)}
                          <button className="btn ghost sm" style={{ marginLeft: 8 }}><MessageCircle size={13} /> Send to WhatsApp</button>
                          <span className="meta" style={{ marginLeft: 'auto' }}>Rates as modelled for this prototype</span>
                        </div>
                        <div className="meta" style={{ marginTop: 6 }}>Ask next</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {FOLLOWUPS.filter(f => !extra.includes(f.id)).map((f, i) => (
                            <motion.button key={f.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -2 }}
                              onClick={() => follow(f.id)} className="chip line" style={{ height: 34, padding: '0 12px', fontSize: 13 }}>
                              <f.icon size={13} /> {f.t}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div style={{ position: 'sticky', bottom: 0, padding: '12px 28px 22px', background: 'linear-gradient(to top, var(--bg) 70%, transparent)' }}>
        <div className={'card beam' + (phase === 'thinking' || gen ? ' on' : '')} style={{ maxWidth: 860, margin: '0 auto', borderRadius: 20, padding: 8 }}>
          <div style={{ padding: '4px 6px 0' }}><AttachmentChips items={att.items} remove={att.remove} /></div>
          <div style={{ padding: '8px 10px 12px', color: 'var(--mute)' }}>{phase === 'idle' ? `Ask ${a.name} anything, or attach a PDF, Word file, image or YouTube link…` : 'Ask a follow-up…'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AttachButton onAdd={att.add} label />
            <span className="chip" style={{ height: 30 }}><AdvisorIcon id={who} size={18} ring={false} /> {a.name}</span>
            <span style={{ marginLeft: 'auto' }} />
            <div className="seg">
              {(['text', 'voice'] as const).map(m => (
                <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
                  {mode === m && <motion.span layoutId="mode-pill" className="seg-pill" transition={spring} />}
                  {m === 'text' ? <><Keyboard size={12} style={{ verticalAlign: -2 }} /> Text</> : <><Mic size={12} style={{ verticalAlign: -2 }} /> Voice</>}
                </button>
              ))}
            </div>
            <motion.button whileTap={{ scale: 0.9 }} className="btn primary sm" style={{ width: 34, padding: 0, borderRadius: 10 }} onClick={run} aria-label="Send"><ArrowUp size={15} /></motion.button>
          </div>
        </div>
      </div>
      <AnimatePresence>{mode === 'voice' && <VoiceSheet title={'Voice with ' + a.name} script={ASK_VOICE} onClose={() => setMode('text')} />}</AnimatePresence>
    </div>
  )
}
