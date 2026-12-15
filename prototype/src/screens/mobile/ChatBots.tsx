import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Play, CheckCheck, Mic, Paperclip, ChevronLeft, Smile, Camera, RotateCcw, Menu, MoreVertical, Video, Phone as PhoneI, ExternalLink, List } from 'lucide-react'
import { Phone } from '../../ui/devices'
import { AppIcon } from '../../ui/devices'
import { spring } from '../../ui/kit'

export type Msg =
  | { me: boolean; kind: 'text'; t: ReactNode; time: string; sub?: string }
  | { me: true; kind: 'voice'; len: string; time: string; transcript?: string }
  | { me: true; kind: 'doc'; name: string; meta: string; time: string }
  | { me: false; kind: 'card'; title: string; rows: [string, string][]; foot?: string; time: string }
  | { me: false; kind: 'buttons'; t: ReactNode; buttons: string[]; time: string; layout?: 'grid' | 'stack' }
  | { me: true; kind: 'tap'; t: string; time: string }

export type Skin = 'wa' | 'tg'
const SKIN = {
  wa: { bg: '#efeae2', pattern: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,.05) 1px, transparent 0) 0 0/14px 14px', out: '#d9fdd3', in: '#ffffff', head: '#ffffff', accent: '#128c4b', tick: '#53bdeb', sendBg: '#1fa855' },
  tg: { bg: 'linear-gradient(160deg,#c9dcb2,#a9c8a3 40%,#c6d9a4 70%,#e0e3a8)', pattern: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.25) 1px, transparent 0) 0 0/16px 16px', out: '#effdde', in: '#ffffff', head: '#ffffff', accent: '#3390ec', tick: '#4fae4e', sendBg: '#3390ec' },
}

function Bubble({ m, skin, children }: { m: Msg; skin: Skin; children: ReactNode }) {
  const s = SKIN[skin]
  const r = skin === 'wa' ? 8 : 14
  return (
    <motion.div layout initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
      style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '84%', background: m.me ? s.out : s.in, borderRadius: m.me ? `${r}px ${r}px 3px ${r}px` : `${r}px ${r}px ${r}px 3px`, padding: '6px 9px 4px', fontSize: 12.5, lineHeight: 1.4, color: '#111', boxShadow: '0 1px 0.5px rgba(0,0,0,.13)', transformOrigin: m.me ? 'bottom right' : 'bottom left' }}>
      {children}
      <span style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 3, fontSize: 9.5, color: m.me && skin === 'tg' ? s.tick : '#8696a0', marginTop: 1 }}>{m.time}{m.me && <CheckCheck size={12} color={s.tick} />}</span>
    </motion.div>
  )
}

function Render({ m, skin }: { m: Msg; skin: Skin }) {
  const s = SKIN[skin]
  if (m.kind === 'tap') return (
    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ alignSelf: 'flex-end', fontSize: 12.5, background: s.out, borderRadius: 10, padding: '6px 9px', boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>
      {m.t} <span style={{ fontSize: 9.5, color: '#8696a0', marginLeft: 6 }}>{m.time}</span>
    </motion.div>
  )
  if (m.kind === 'voice') return (
    <Bubble m={m} skin={skin}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7, width: 170 }}>
        <span style={{ width: 28, height: 28, borderRadius: 14, background: skin === 'tg' ? s.accent : 'transparent', display: 'grid', placeItems: 'center' }}><Play size={14} fill={skin === 'tg' ? '#fff' : '#54656f'} color={skin === 'tg' ? '#fff' : '#54656f'} /></span>
        <span style={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1 }}>{Array.from({ length: 24 }).map((_, k) => <span key={k} style={{ width: 2, height: 3 + ((k * 7) % 13), background: skin === 'tg' ? s.accent : '#8696a0', borderRadius: 2, opacity: k < 9 ? 1 : 0.55 }} />)}</span>
        <span style={{ fontSize: 10.5, color: '#667781' }}>{m.len}</span>
      </span>
      {m.transcript && <span style={{ display: 'block', fontSize: 11.5, fontStyle: 'italic', color: '#54656f', marginTop: 4, borderTop: '1px solid rgba(0,0,0,.06)', paddingTop: 4 }}>“{m.transcript}”</span>}
    </Bubble>
  )
  if (m.kind === 'doc') return (
    <Bubble m={m} skin={skin}>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(0,0,0,.04)', borderRadius: 7, padding: 8, width: 190 }}>
        <span style={{ width: 30, height: 36, borderRadius: 4, background: '#e5312f', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 8.5, fontWeight: 700 }}>PDF</span>
        <span style={{ flex: 1 }}><span style={{ display: 'block', fontSize: 12, fontWeight: 500, wordBreak: 'break-all' }}>{m.name}</span><span style={{ fontSize: 10.5, color: '#667781' }}>{m.meta}</span></span>
      </span>
    </Bubble>
  )
  if (m.kind === 'card') return (
    <Bubble m={m} skin={skin}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{m.title}</div>
      {m.rows.map(([a, b], i) => (
        <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 0', borderTop: i ? '1px solid rgba(0,0,0,.06)' : 0, fontSize: 12 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: s.accent, width: 14 }}>{i + 1}</span><span style={{ flex: 1 }}>{a}</span><span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: '#667781' }}>{b}</span>
        </div>
      ))}
      {m.foot && <div style={{ fontSize: 10.5, color: '#667781', marginTop: 4 }}>{m.foot}</div>}
    </Bubble>
  )
  if (m.kind === 'buttons') {
    if (skin === 'tg') return (
      <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring} style={{ alignSelf: 'flex-start', maxWidth: '88%', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ background: s.in, borderRadius: '14px 14px 14px 3px', padding: '6px 9px 4px', fontSize: 12.5, lineHeight: 1.4, boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>
          {m.t}<span style={{ display: 'block', textAlign: 'right', fontSize: 9.5, color: '#8696a0' }}>{m.time}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: m.layout === 'stack' ? '1fr' : '1fr 1fr', gap: 3 }}>
          {m.buttons.map(b => <span key={b} style={{ background: 'rgba(60,80,40,.32)', color: '#fff', borderRadius: 8, padding: '6px 8px', fontSize: 11.5, fontWeight: 500, textAlign: 'center', backdropFilter: 'blur(6px)' }}>{b}</span>)}
        </div>
      </motion.div>
    )
    return (
      <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring} style={{ alignSelf: 'flex-start', maxWidth: '84%', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ background: s.in, borderRadius: '8px 8px 2px 2px', padding: '6px 9px 4px', fontSize: 12.5, lineHeight: 1.4, boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>
          {m.t}<span style={{ display: 'block', textAlign: 'right', fontSize: 9.5, color: '#8696a0' }}>{m.time}</span>
        </div>
        {m.buttons.map((b, i) => (
          <span key={b} style={{ background: s.in, color: s.accent === '#128c4b' ? '#027eb5' : s.accent, borderRadius: i === m.buttons.length - 1 ? '2px 2px 8px 8px' : 2, padding: '7px 8px', fontSize: 12, fontWeight: 500, textAlign: 'center', boxShadow: '0 1px 0.5px rgba(0,0,0,.13)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            {b.startsWith('↗') ? <ExternalLink size={12} /> : b.startsWith('☰') ? <List size={12} /> : null}{b.replace(/^[↗☰] /, '')}
          </span>
        ))}
      </motion.div>
    )
  }
  return <Bubble m={m} skin={skin}>{m.sub && <span style={{ display: 'block', fontSize: 10.5, color: SKIN[skin].accent, fontWeight: 600 }}>{m.sub}</span>}<span style={{ whiteSpace: 'pre-line' }}>{m.t}</span></Bubble>
}

function Typing({ skin }: { skin: Skin }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ alignSelf: 'flex-start', background: SKIN[skin].in, borderRadius: 12, padding: '9px 12px', display: 'flex', gap: 4, boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>
      {[0, 1, 2].map(i => <motion.span key={i} animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} style={{ width: 6, height: 6, borderRadius: 3, background: '#8696a0' }} />)}
    </motion.div>
  )
}

/** A chat-app phone that plays a scripted conversation, with a typing indicator before each bot reply. */
export function ChatPhone({ skin, script, title, subtitle, os = 'ios', loop = true, startDelay = 600 }: {
  skin: Skin; script: Msg[]; title: string; subtitle: string; os?: 'ios' | 'android'; loop?: boolean; startDelay?: number
}) {
  const s = SKIN[skin]
  const [n, setN] = useState(0)
  const [typing, setTyping] = useState(false)
  const [run, setRun] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!seen) return
    let alive = true
    const ts: number[] = []
    const wait = (ms: number) => new Promise<void>(r => ts.push(window.setTimeout(r, ms)))
    ;(async () => {
      setN(0); setTyping(false)
      await wait(startDelay)
      for (let i = 0; i < script.length && alive; i++) {
        const m = script[i]
        if (!m.me) { setTyping(true); await wait(m.kind === 'card' || m.kind === 'buttons' ? 1300 : 900); setTyping(false) }
        else await wait(700)
        if (!alive) return
        setN(i + 1)
        await wait(m.me ? 500 : 1500)
      }
      if (loop && alive) { await wait(4500); if (alive) setRun(r => r + 1) }
    })()
    return () => { alive = false; ts.forEach(clearTimeout) }
  }, [seen, run, script, loop, startDelay])
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }) }, [n, typing])

  const top = os === 'ios' ? 46 : 30
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <Phone os={os} bg={s.head}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', fontFamily: 'var(--text)' }}>
          <div style={{ paddingTop: top, background: s.head, borderBottom: '0.5px solid rgba(0,0,0,.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px 8px' }}>
              <ChevronLeft size={22} color={s.accent} />
              <AppIcon size={34} radius={17} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>{title}{skin === 'wa' && <span style={{ width: 13, height: 13, borderRadius: 7, background: '#25b35f', color: '#fff', fontSize: 8, display: 'grid', placeItems: 'center' }}>✓</span>}</div>
                <div style={{ fontSize: 11, color: typing ? s.accent : '#667781' }}>{typing ? 'typing…' : subtitle}</div>
              </div>
              {skin === 'wa' ? <><Video size={19} color="#54656f" /><PhoneI size={17} color="#54656f" style={{ marginLeft: 10 }} /></> : <MoreVertical size={18} color="#707579" />}
            </div>
          </div>
          <div ref={box} style={{ flex: 1, overflowY: 'auto', background: s.bg, position: 'relative', scrollbarWidth: 'none' }}>
            <div style={{ position: 'absolute', inset: 0, background: s.pattern, pointerEvents: 'none', minHeight: '100%' }} />
            <div style={{ position: 'relative', padding: '10px 9px 12px', display: 'flex', flexDirection: 'column', gap: 5, minHeight: '100%', justifyContent: 'flex-end' }}>
              <div style={{ alignSelf: 'center', fontSize: 10.5, background: skin === 'wa' ? '#ffffffe6' : 'rgba(0,0,0,.18)', color: skin === 'wa' ? '#54656f' : '#fff', borderRadius: 8, padding: '3px 9px', marginBottom: 4 }}>Today</div>
              {skin === 'wa' && <div style={{ alignSelf: 'center', textAlign: 'center', fontSize: 10.5, background: '#fff5c4', color: '#54656f', borderRadius: 8, padding: '5px 9px', maxWidth: '88%', marginBottom: 4 }}>🔒 Verified CII account. Your chats stay private to you.</div>}
              {script.slice(0, n).map((m, i) => <Render key={run + '-' + i} m={m} skin={skin} />)}
              <AnimatePresence>{typing && <Typing skin={skin} />}</AnimatePresence>
            </div>
          </div>
          <div style={{ background: skin === 'wa' ? '#f0f2f5' : '#fff', padding: os === 'ios' ? '6px 8px 26px' : '6px 8px 20px', display: 'flex', alignItems: 'center', gap: 6 }}>
            {skin === 'tg' && <span style={{ height: 30, padding: '0 10px', borderRadius: 15, background: s.accent, color: '#fff', fontSize: 11.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><Menu size={13} /> Menu</span>}
            <div style={{ flex: 1, background: '#fff', borderRadius: 20, height: 34, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#8696a0', border: skin === 'tg' ? 0 : '0.5px solid #e9edef' }}>
              {skin === 'wa' && <Smile size={17} />}<span style={{ flex: 1 }}>Message</span><Paperclip size={16} />{skin === 'wa' && <Camera size={16} />}
            </div>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: skin === 'wa' ? s.sendBg : 'transparent', display: 'grid', placeItems: 'center' }}><Mic size={17} color={skin === 'wa' ? '#fff' : '#707579'} /></span>
          </div>
        </div>
      </Phone>
      <button onClick={() => setRun(r => r + 1)} className="btn ghost sm" style={{ position: 'absolute', right: -8, top: -10, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 5 }}><RotateCcw size={12} /> Replay</button>
    </div>
  )
}

export const WA_SCRIPT: Msg[] = [
  { me: false, kind: 'text', t: 'Namaste Rakesh 🙏 I’m CII AI. Ask me anything in Hindi or English, send a voice note, or forward a document.', time: '8:00' },
  { me: true, kind: 'voice', len: '0:07', time: '8:14', transcript: 'NHAI wala tender ka EMD kitna hai?' },
  { me: false, kind: 'buttons', t: <>EMD is <b>₹3.6 lakh</b>, due with the bid by <b>Thu 5 PM</b>. I’ve pre-filled 14 of 17 fields from your profile.</>, buttons: ['↗ Open draft bid', 'Remind me tonight', 'Talk to CII Tender desk'], time: '8:14' },
  { me: true, kind: 'tap', t: 'Remind me tonight', time: '8:15' },
  { me: false, kind: 'text', t: 'Done ✓ I’ll ping you at 8:30 PM with the 3 missing documents.', time: '8:15' },
  { me: true, kind: 'doc', name: 'BIS_QCO_flanges_2026.pdf', meta: '4 pages · 312 KB', time: '9:02' },
  { me: false, kind: 'buttons', t: <>Read it. This order covers <b>HS 7307.91</b>, your flanges. From <b>1 March</b> you need a BIS licence to sell them. I’ve made a 7-step plan.</>, buttons: ['☰ See the 7 steps', 'Find a BIS consultant'], time: '9:03' },
]

export const TG_SCRIPT: Msg[] = [
  { me: true, kind: 'text', t: '/start', time: '10:20' },
  { me: false, kind: 'buttons', t: <>Welcome back. You’re linked to <b>Gupta Precision Forgings</b> ✓<br />What do you need?</>, buttons: ['📋 Today', '🔎 Tenders', '🤝 Buyers', '❓ Ask anything'], time: '10:20' },
  { me: true, kind: 'text', t: '/tenders', time: '10:21' },
  { me: false, kind: 'card', title: '3 tenders match you today', rows: [['NHAI bearings, ₹42 L', '91%'], ['Railways forgings, ₹1.2 Cr', '84%'], ['BHEL flanges, ₹18 L', '78%']], foot: 'Scanned CII Tenders, GeM and CPPP at 6 AM', time: '10:21' },
  { me: false, kind: 'buttons', t: 'Want me to pre-fill one?', buttons: ['Pre-fill #1', 'Pre-fill #2', 'Mute similar', 'Weekly only'], time: '10:21' },
  { me: true, kind: 'tap', t: 'Pre-fill #1', time: '10:22' },
  { me: false, kind: 'text', t: '14 of 17 fields done ✓\nStill needed: turnover certificate FY25, ISO 9001 copy, signatory name. Send them here and I’ll attach them.', time: '10:22' },
  { me: true, kind: 'text', t: 'Explain CBAM in 3 lines', time: '10:24' },
  { me: false, kind: 'text', sub: 'Policy advisor', t: '1. The EU charges for the carbon in imported steel from 2026.\n2. Your buyers will ask for emissions per tonne.\n3. CII’s free checklist gets you ready in about 6 weeks.', time: '10:24' },
]
