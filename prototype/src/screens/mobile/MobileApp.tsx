import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Home, Sparkles, LayoutGrid, CircleUser, Mic, Plus, ArrowUp, Play, Pause, ChevronRight, Bell, FileText, RotateCcw, Check, Mail, Send, MessageCircle, Puzzle, CalendarDays } from 'lucide-react'
import Orb, { type OrbMood } from '../../ui/Orb'
import { ADVISORS, AdvisorIcon, type AdvisorId } from '../../ui/advisors'
import { spring, ease } from '../../ui/kit'
import type { OS } from '../../ui/devices'

export type Tab = 'home' | 'ask' | 'advisors' | 'you'
export const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'ask', label: 'Ask', icon: Sparkles },
  { id: 'advisors', label: 'Advisors', icon: LayoutGrid },
  { id: 'you', label: 'You', icon: CircleUser },
]
export const CII_EMAIL = 'ask@ciiai.in'

const TODAY: { who: AdvisorId; tag: string; t: string; d: string; cta: string; tone?: string }[] = [
  { who: 'niti', tag: 'Policy · 76 days', t: 'BIS QCO on flanges starts 1 Mar', d: 'Covers HS 7307.91. Your 7-step plan is ready, 3 done.', cta: 'Open plan', tone: '#fdecea' },
  { who: 'nivida', tag: 'Tender · closes Thu', t: 'NHAI bearings, ₹42 lakh', d: '91% match. 14 of 17 fields pre-filled.', cta: 'Review bid', tone: '#fef3e0' },
  { who: 'setu', tag: 'Network · 4 new', t: '4 buyers in NCR want forgings', d: 'Two are CII members. Intros drafted for you.', cta: 'See buyers', tone: '#e8f0fe' },
]
const FEED = [
  { k: 'Report', t: 'Where Indian auto-part exporters win in the EU', m: '6 min read', bg: 'linear-gradient(150deg,#0b3d91,#3b6cf6)' },
  { k: 'Video', t: 'CBAM: why carbon is now part of your price', m: '1:37', bg: 'linear-gradient(150deg,#141414,#5a1530)' },
  { k: 'Event', t: 'CII Export Conclave, Delhi, 22 Jan', m: 'You are registered', bg: 'linear-gradient(150deg,#d71f26,#f59e0b)' },
]

function Header({ os, title, sub }: { os: OS; title: string; sub?: string }) {
  if (os === 'ios') return (
    <div style={{ padding: '54px 18px 8px' }}>
      {sub && <div style={{ fontSize: 12, color: 'var(--mute)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.04em' }}>{sub}</div>}
      <div style={{ fontFamily: 'var(--display)', fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15 }}>{title}</div>
    </div>
  )
  return (
    <div style={{ padding: '40px 16px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 400, letterSpacing: '-0.01em' }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--mute)' }}>{sub}</div>}
      </div>
      <span style={{ width: 36, height: 36, borderRadius: 18, display: 'grid', placeItems: 'center', background: '#eef0f6' }}><Bell size={17} /></span>
    </div>
  )
}

function Brief() {
  const [on, setOn] = useState(false)
  const [p, setP] = useState(0)
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setP(v => (v >= 100 ? (setOn(false), 0) : v + 1.2)), 90)
    return () => clearInterval(id)
  }, [on])
  return (
    <button onClick={() => setOn(v => !v)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, background: '#0a0a0a', color: '#fff', textAlign: 'left' }}>
      <span style={{ width: 34, height: 34, borderRadius: 17, background: '#fff', color: '#0a0a0a', display: 'grid', placeItems: 'center', flex: 'none' }}>{on ? <Pause size={14} fill="#0a0a0a" /> : <Play size={14} fill="#0a0a0a" style={{ marginLeft: 2 }} />}</span>
      <span style={{ flex: 1 }}>
        <span style={{ display: 'block', fontSize: 12.5, fontWeight: 500 }}>Your 2-minute brief</span>
        <span style={{ display: 'flex', gap: 2, alignItems: 'center', height: 14, marginTop: 3 }}>
          {Array.from({ length: 34 }).map((_, k) => (
            <motion.span key={k} animate={{ height: on ? [3, 4 + ((k * 7) % 10), 3] : 3 + ((k * 5) % 8) * 0.6 }} transition={on ? { duration: 0.6 + (k % 4) * 0.12, repeat: Infinity } : { duration: 0.3 }}
              style={{ width: 2, borderRadius: 2, background: k / 34 * 100 < p ? '#fff' : '#ffffff55' }} />
          ))}
        </span>
      </span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: '#a1a1aa' }}>Hindi · EN</span>
    </button>
  )
}

function HomeTab({ os, go }: { os: OS; go: (t: Tab) => void }) {
  const [done, setDone] = useState<number[]>([])
  return (
    <div>
      <Header os={os} title="Good morning, Rakesh" sub={os === 'ios' ? 'Tuesday 15 December' : 'Tue, 15 Dec · 3 things need you'} />
      <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 2px' }}>
          <Orb size={38} mood="happy" particles={320} />
          <div style={{ fontSize: 13, lineHeight: 1.35 }}><b style={{ fontWeight: 500 }}>3 things need you today.</b> <span className="muted">The tender is the urgent one.</span></div>
        </div>
        <Brief />
        {TODAY.map((c, i) => (
          <motion.div key={c.t} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: done.includes(i) ? 0.5 : 1, y: 0 }} transition={{ delay: i * 0.07, ...spring }}
            style={{ background: '#fff', borderRadius: os === 'ios' ? 18 : 22, padding: 12, border: '1px solid #ecebe8' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <AdvisorIcon id={c.who} size={20} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--mute)', flex: 1 }}>{c.tag}</span>
              {done.includes(i) && <Check size={14} color="var(--green)" />}
            </div>
            <div style={{ fontWeight: 500, fontSize: 14, marginTop: 6, lineHeight: 1.3 }}>{c.t}</div>
            <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 2 }}>{c.d}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
              <button onClick={() => setDone(d => d.includes(i) ? d : [...d, i])} style={{ height: 28, padding: '0 12px', borderRadius: 14, background: '#0a0a0a', color: '#fff', fontSize: 11.5, fontWeight: 500 }}>{c.cta}</button>
              <button onClick={() => go('ask')} style={{ height: 28, padding: '0 12px', borderRadius: 14, background: c.tone, fontSize: 11.5, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}><Sparkles size={11} /> Ask</button>
            </div>
          </motion.div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <span style={{ fontFamily: 'var(--display)', fontWeight: 500, fontSize: 15 }}>For you</span>
          <span style={{ fontSize: 11.5, color: 'var(--mute)' }}>From CII and your sectors</span>
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -14px', padding: '0 14px 4px', scrollbarWidth: 'none' }}>
          {FEED.map(f => (
            <div key={f.t} style={{ flex: 'none', width: 170, height: 150, borderRadius: 18, background: f.bg, color: '#fff', padding: 12, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, opacity: 0.8 }}>{f.k}</span>
              <span style={{ marginTop: 'auto', fontSize: 13.5, fontWeight: 500, lineHeight: 1.25 }}>{f.t}</span>
              <span style={{ fontSize: 10.5, opacity: 0.75, marginTop: 4 }}>{f.m}</span>
            </div>
          ))}
        </div>
        <div style={{ background: '#fff', border: '1px solid #ecebe8', borderRadius: 18, padding: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
          <Mail size={18} />
          <div style={{ flex: 1, fontSize: 12, lineHeight: 1.35 }}><b style={{ fontWeight: 500 }}>Forward anything to {CII_EMAIL}</b><br /><span className="muted">Tenders, circulars, buyer mails. Answers come back in the thread.</span></div>
        </div>
        <div style={{ height: 96 }} />
      </div>
    </div>
  )
}

/* ---------- Ask: a scripted voice conversation ---------- */
type Phase = 'idle' | 'listening' | 'thinking' | 'answer'
const SAID = 'NHAI wala tender ka EMD kitna hai, aur kya kya bacha hai?'
const SOURCES = ['CII Tenders', 'NHAI notice', 'Your profile']

function AskTab({ os, auto }: { os: OS; auto: boolean }) {
  const [ph, setPh] = useState<Phase>('idle')
  const [words, setWords] = useState(0)
  const [steps, setSteps] = useState(0)
  const timers = useRef<number[]>([])
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const at = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
  const run = () => {
    clear(); setPh('listening'); setWords(0); setSteps(0)
    const n = SAID.split(' ').length
    for (let i = 1; i <= n; i++) at(300 + i * 230, () => setWords(i))
    const t1 = 300 + n * 230 + 600
    at(t1, () => setPh('thinking'))
    ;[1, 2, 3].forEach(s => at(t1 + s * 550, () => setSteps(s)))
    at(t1 + 2300, () => setPh('answer'))
  }
  useEffect(() => { if (auto) at(900, run); return clear }, [auto])
  const mood: OrbMood = ph === 'listening' ? 'listening' : ph === 'thinking' ? 'thinking' : ph === 'answer' ? 'happy' : 'idle'
  const big = ph !== 'answer'
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', paddingTop: os === 'ios' ? 50 : 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12.5, fontWeight: 500, padding: '4px 0 0' }}>
        CII AI <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--mute)', fontWeight: 400 }}>· {ph === 'listening' ? 'listening' : ph === 'thinking' ? 'thinking' : 'all advisors'}</span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 14px', display: 'flex', flexDirection: 'column', scrollbarWidth: 'none' }}>
        <motion.div layout transition={{ duration: 0.6, ease }} style={{ alignSelf: 'center', marginTop: big ? 36 : 4 }}>
          <Orb size={big ? 170 : 54} mood={mood} particles={big ? 900 : 360} />
        </motion.div>
        <AnimatePresence mode="popLayout">
          {ph === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center', marginTop: 14 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 19, letterSpacing: '-0.01em' }}>Talk to me in Hindi or English</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 14 }}>
                {['What changed for me this week?', 'Explain CBAM simply', 'Find buyers in Germany'].map(s => (
                  <button key={s} onClick={run} style={{ fontSize: 11.5, padding: '6px 10px', borderRadius: 14, background: '#fff', border: '1px solid #e7e5e1' }}>{s}</button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {ph !== 'idle' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ alignSelf: 'flex-end', maxWidth: '86%', marginTop: big ? 18 : 10, background: '#f0efec', borderRadius: '18px 18px 6px 18px', padding: '8px 12px', fontSize: 13 }}>
            {SAID.split(' ').slice(0, words).join(' ')}{ph === 'listening' && <span style={{ animation: 'blink 1s steps(1) infinite' }}>▍</span>}
            {ph !== 'listening' && <div style={{ fontSize: 10.5, color: 'var(--mute)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}><Mic size={10} /> Voice · Hindi</div>}
          </motion.div>
        )}
        {ph === 'thinking' && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {['Reading the NHAI notice', 'Matching your documents', 'Checking EMD rules'].slice(0, steps).map(s => (
              <motion.div key={s} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} style={{ fontSize: 11.5, color: 'var(--mute)', display: 'flex', gap: 6, alignItems: 'center' }}><Check size={11} /> {s}</motion.div>
            ))}
          </div>
        )}
        {ph === 'answer' && (
          <motion.div initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease }} style={{ marginTop: 12, fontSize: 13, lineHeight: 1.45 }}>
            <p style={{ margin: 0 }}>EMD is <b style={{ fontWeight: 600 }}>₹3.6 lakh</b>, payable online with the bid by <b style={{ fontWeight: 600 }}>Thu 5 PM</b>. I've pre-filled 14 of 17 fields. Three things are left:</p>
            <div style={{ background: '#fff', border: '1px solid #ecebe8', borderRadius: 16, padding: '4px 12px', margin: '10px 0' }}>
              {['Turnover certificate FY25', 'ISO 9001 copy', 'Authorised signatory'].map((x, i) => (
                <motion.div key={x} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.12 }} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '7px 0', borderTop: i ? '1px solid #f1f0ed' : 0, fontSize: 12.5 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 8, border: '1.5px solid #d4d4d8', flex: 'none' }} />{x}
                </motion.div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {SOURCES.map((s, i) => <span key={s} style={{ fontFamily: 'var(--mono)', fontSize: 10, padding: '2px 7px', borderRadius: 8, background: '#f3f2ef', color: 'var(--ink-2)' }}>{i + 1} {s}</span>)}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              <button style={{ height: 30, padding: '0 12px', borderRadius: 15, background: '#0a0a0a', color: '#fff', fontSize: 12, fontWeight: 500 }}>Open draft bid</button>
              <button style={{ height: 30, padding: '0 12px', borderRadius: 15, background: '#fff', border: '1px solid #e4e4e7', fontSize: 12 }}>Send to WhatsApp</button>
              <button onClick={run} aria-label="Replay" style={{ height: 30, width: 30, borderRadius: 15, background: '#fff', border: '1px solid #e4e4e7', display: 'grid', placeItems: 'center' }}><RotateCcw size={13} /></button>
            </div>
          </motion.div>
        )}
        <div style={{ height: 12 }} />
      </div>
      <div style={{ padding: '6px 12px', marginBottom: os === 'ios' ? 84 : 78 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #e7e5e1', borderRadius: 24, padding: 5, boxShadow: '0 4px 16px rgba(0,0,0,.05)' }}>
          <span style={{ width: 30, height: 30, borderRadius: 15, display: 'grid', placeItems: 'center', background: '#f3f2ef' }}><Plus size={15} /></span>
          <span style={{ flex: 1, fontSize: 12.5, color: '#a1a1aa' }}>Ask, attach a PDF or photo</span>
          <motion.button onClick={run} whileTap={{ scale: 0.9 }} aria-label="Talk"
            animate={ph === 'listening' ? { boxShadow: ['0 0 0 0 rgba(215,31,38,.45)', '0 0 0 10px rgba(215,31,38,0)'] } : { boxShadow: '0 0 0 0 rgba(0,0,0,0)' }}
            transition={ph === 'listening' ? { duration: 1.2, repeat: Infinity } : {}}
            style={{ width: 30, height: 30, borderRadius: 15, display: 'grid', placeItems: 'center', background: ph === 'listening' ? 'var(--cii-red)' : '#0a0a0a', color: '#fff' }}>
            {ph === 'answer' ? <ArrowUp size={15} /> : <Mic size={15} />}
          </motion.button>
        </div>
      </div>
    </div>
  )
}

function AdvisorsTab({ os, go }: { os: OS; go: (t: Tab) => void }) {
  return (
    <div>
      <Header os={os} title="Advisors" sub={os === 'ios' ? 'Six specialists, one memory' : 'Six specialists, one memory'} />
      <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ADVISORS.map((a, i) => (
          <motion.button key={a.id} onClick={() => go('ask')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, background: '#fff', borderRadius: 18, border: '1px solid #ecebe8', textAlign: 'left' }}>
            <AdvisorIcon id={a.id} size={38} />
            <span style={{ flex: 1 }}>
              <span style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>{a.name}</span>
              <span style={{ display: 'block', fontSize: 11.5, color: 'var(--mute)', lineHeight: 1.35 }}>{a.role}</span>
            </span>
            {(a.id === 'nivida' || a.id === 'niti') && <span style={{ fontFamily: 'var(--mono)', fontSize: 10, background: '#0a0a0a', color: '#fff', borderRadius: 8, padding: '1px 6px' }}>{a.id === 'nivida' ? 3 : 1}</span>}
            <ChevronRight size={16} color="#a1a1aa" />
          </motion.button>
        ))}
        <div style={{ fontSize: 11.5, color: 'var(--mute)', textAlign: 'center', padding: '8px 20px', lineHeight: 1.4 }}>Every advisor knows your company, HS codes and goals. Ask one, and it hands over to another when it should.</div>
        <div style={{ height: 96 }} />
      </div>
    </div>
  )
}

function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on} style={{ width: 40, height: 24, borderRadius: 12, background: on ? 'var(--green)' : '#d4d4d8', position: 'relative', flex: 'none', transition: 'background .2s' }}>
      <motion.span layout transition={spring} style={{ position: 'absolute', top: 2, left: on ? 18 : 2, width: 20, height: 20, borderRadius: 10, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.2)' }} />
    </button>
  )
}

function YouTab({ os }: { os: OS }) {
  const [ch, setCh] = useState({ push: true, wa: true, tg: false, mail: true })
  const [freq, setFreq] = useState<'Weekly' | 'Monthly'>('Weekly')
  const rows: [keyof typeof ch, string, string, typeof Bell][] = [
    ['push', 'App notifications', 'Only urgent things', Bell],
    ['wa', 'WhatsApp', '+91 98•••• 4410', MessageCircle],
    ['tg', 'Telegram', 'Connect with one tap', Send],
    ['mail', 'Email', 'rakesh@guptaprecision.in', Mail],
  ]
  const group = { background: '#fff', borderRadius: os === 'ios' ? 14 : 22, border: '1px solid #ecebe8', overflow: 'hidden' } as const
  const label = { fontSize: 11.5, color: 'var(--mute)', margin: '14px 6px 6px', textTransform: os === 'ios' ? 'uppercase' : 'none', letterSpacing: os === 'ios' ? '.04em' : 0 } as const
  return (
    <div>
      <Header os={os} title="You" />
      <div style={{ padding: '0 14px' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', ...group, padding: 12 }}>
          <img src="img/rakesh.jpg" alt="" width={48} height={48} style={{ borderRadius: 24, objectFit: 'cover' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500, fontSize: 14.5 }}>Rakesh Gupta</div>
            <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Gupta Precision Forgings · Faridabad</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--cii)', marginTop: 2 }}>CII member · Growth plan</div>
          </div>
        </div>
        <div style={label}>Where CII AI reaches you</div>
        <div style={group}>
          {rows.map(([k, t, s, I], i) => (
            <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderTop: i ? '1px solid #f1f0ed' : 0 }}>
              <I size={16} />
              <div style={{ flex: 1 }}><div style={{ fontSize: 13 }}>{t}</div><div style={{ fontSize: 10.5, color: 'var(--mute)' }}>{s}</div></div>
              <Toggle on={ch[k]} set={v => setCh(c => ({ ...c, [k]: v }))} />
            </div>
          ))}
        </div>
        <div style={label}>Digest</div>
        <div style={{ ...group, padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CalendarDays size={16} />
          <div style={{ flex: 1, fontSize: 13 }}>{freq} digest<div style={{ fontSize: 10.5, color: 'var(--mute)' }}>WhatsApp and email, {freq === 'Weekly' ? 'Mondays 8 AM' : '1st of the month'}</div></div>
          <div className="seg" style={{ padding: 2 }}>
            {(['Weekly', 'Monthly'] as const).map(f => (
              <button key={f} className={freq === f ? 'on' : ''} onClick={() => setFreq(f)} style={{ fontSize: 11, padding: '3px 8px' }}>
                {freq === f && <motion.span layoutId={'yf' + os} className="seg-pill" transition={spring} />}{f}
              </button>
            ))}
          </div>
        </div>
        <div style={label}>Interests</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {['CBAM', 'BIS QCO', 'Tenders', 'EU buyers', 'Haryana schemes', 'US tariffs'].map(x => <span key={x} style={{ fontSize: 11.5, padding: '4px 10px', borderRadius: 12, background: '#fff', border: '1px solid #e7e5e1' }}>{x}</span>)}
        </div>
        <div style={label}>CII AI in your other apps</div>
        <div style={group}>
          {[[Puzzle, 'Browser extension', 'Fills tenders, explains any page'], [LayoutGrid, 'MyCII app', 'Membership, invoices, events'], [CalendarDays, 'CII Events app', 'Live Q&A and session notes'], [FileText, 'Email', CII_EMAIL]].map(([I, t, s], i) => {
            const Ic = I as typeof Bell
            return (
              <div key={t as string} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderTop: i ? '1px solid #f1f0ed' : 0 }}>
                <Ic size={16} /><div style={{ flex: 1 }}><div style={{ fontSize: 13 }}>{t as string}</div><div style={{ fontSize: 10.5, color: 'var(--mute)' }}>{s as string}</div></div><ChevronRight size={15} color="#a1a1aa" />
              </div>
            )
          })}
        </div>
        <div style={{ height: 100 }} />
      </div>
    </div>
  )
}

function TabBar({ os, tab, go }: { os: OS; tab: Tab; go: (t: Tab) => void }) {
  if (os === 'ios') return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 82, paddingTop: 7, display: 'flex', justifyContent: 'space-around', background: 'rgba(250,250,249,.82)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', borderTop: '0.5px solid rgba(0,0,0,.12)', zIndex: 20 }}>
      {TABS.map(t => (
        <button key={t.id} onClick={() => go(t.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, width: 64, color: tab === t.id ? 'var(--cii)' : '#9b9ba1' }}>
          <t.icon size={22} strokeWidth={tab === t.id ? 2.2 : 1.8} /><span style={{ fontSize: 10, fontWeight: 500 }}>{t.label}</span>
        </button>
      ))}
    </div>
  )
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 76, paddingTop: 10, display: 'flex', justifyContent: 'space-around', background: '#f1f2f6', zIndex: 20 }}>
      {TABS.map(t => (
        <button key={t.id} onClick={() => go(t.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 64, color: tab === t.id ? '#0a1a3a' : '#5f6368' }}>
          <span style={{ position: 'relative', width: 56, height: 30, display: 'grid', placeItems: 'center' }}>
            {tab === t.id && <motion.span layoutId="m3pill" transition={spring} style={{ position: 'absolute', inset: 0, borderRadius: 15, background: '#d6e2fb' }} />}
            <t.icon size={20} strokeWidth={tab === t.id ? 2.2 : 1.8} style={{ position: 'relative' }} />
          </span>
          <span style={{ fontSize: 11, fontWeight: tab === t.id ? 600 : 500 }}>{t.label}</span>
        </button>
      ))}
    </div>
  )
}

/** The CII AI app, inside a phone. Same content on both platforms; navigation, headers and shapes follow each platform's conventions. */
export default function MobileApp({ os, tab, setTab }: { os: OS; tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: os === 'ios' ? '#f6f5f2' : '#f8f9fc', fontFamily: 'var(--text)' }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab + os} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25, ease }}
          style={{ position: 'absolute', inset: 0, overflowY: tab === 'ask' ? 'hidden' : 'auto', scrollbarWidth: 'none' }}>
          {tab === 'home' && <HomeTab os={os} go={setTab} />}
          {tab === 'ask' && <AskTab os={os} auto />}
          {tab === 'advisors' && <AdvisorsTab os={os} go={setTab} />}
          {tab === 'you' && <YouTab os={os} />}
        </motion.div>
      </AnimatePresence>
      <TabBar os={os} tab={tab} go={setTab} />
    </div>
  )
}
