import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Play, Check, CheckCheck, Mic } from 'lucide-react'
import { AdvisorIcon } from '../ui/advisors'
import { rise, stagger, ease, spring, Planned } from '../ui/kit'

const CHAT = [
  { me: false, t: 'Good morning Rakesh ☀️ 3 updates for Gupta Precision Forgings:', time: '8:00' },
  { me: false, t: '1. BIS QCO on flanges from 1 Mar.\n2. NHAI bearings tender closes Thursday (91% match).\n3. 4 new buyers in NCR.', time: '8:00' },
  { me: true, voice: true, t: '0:07', time: '8:14' },
  { me: true, t: '“NHAI wala tender ka EMD kitna hai?”', small: true, time: '8:14' },
  { me: false, t: 'EMD is ₹3.6 lakh, due Thursday 5 PM. As a small enterprise you can claim the MSE exemption. Continue in CII AI: ciiai.cii.in/c/8f2k', time: '8:14' },
  ]

function Phone() {
  const [n, setN] = useState(0)
  useEffect(() => { const id = setInterval(() => setN(v => (v >= CHAT.length + 3 ? 0 : v + 1)), 1100); return () => clearInterval(id) }, [])
  return (
    <div style={{ width: 300, height: 600, borderRadius: 44, background: '#0a0a0a', padding: 10, boxShadow: 'var(--shadow-lg)', flex: 'none' }}>
      <div style={{ height: '100%', borderRadius: 36, overflow: 'hidden', background: '#efeae2', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: '#f7f7f5', padding: '30px 14px 10px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid #e5e5e5' }}>
          <AdvisorIcon id="cii" size={32} />
          <div><div style={{ fontWeight: 600, fontSize: 13.5 }}>CII AI</div><div style={{ fontSize: 11, color: '#16a34a' }}>verified business · online</div></div>
        </div>
        <div style={{ flex: 1, padding: 10, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden', justifyContent: 'flex-end' }}>
          <AnimatePresence initial={false}>
            {CHAT.slice(0, Math.min(n, CHAT.length)).map((m, i) => (
              <motion.div key={i} layout initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
                style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '84%', background: m.me ? '#d9fdd3' : '#fff', borderRadius: 10, padding: '6px 8px 4px', fontSize: m.small ? 11.5 : 12.5, fontStyle: m.small ? 'italic' : 'normal', color: m.small ? '#52525b' : '#111', whiteSpace: 'pre-line', boxShadow: '0 1px 0 rgba(0,0,0,.06)' }}>
                {m.voice ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, width: 160 }}>
                    <Play size={14} fill="#111" />
                    <span style={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1 }}>{Array.from({ length: 22 }).map((_, k) => <span key={k} style={{ width: 2, height: 4 + ((k * 7) % 12), background: '#6b7280', borderRadius: 2 }} />)}</span>
                    <span style={{ fontSize: 10.5 }}>{m.t}</span>
                  </span>
                ) : m.t}
                <span style={{ display: 'block', textAlign: 'right', fontSize: 9.5, color: '#71717a' }}>{m.time} {m.me && <CheckCheck size={11} color="#3b82f6" style={{ verticalAlign: -2 }} />}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div style={{ padding: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
          <div style={{ flex: 1, background: '#fff', borderRadius: 20, height: 34, padding: '0 12px', display: 'flex', alignItems: 'center', fontSize: 12, color: '#a1a1aa' }}>Message</div>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: '#16a34a', display: 'grid', placeItems: 'center' }}><Mic size={15} color="#fff" /></div>
        </div>
      </div>
    </div>
  )
}

function Browser() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ padding: '8px 12px', display: 'flex', gap: 6, alignItems: 'center', borderBottom: '1px solid var(--line-2)', background: 'var(--bg)' }}>
        {['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 9, height: 9, borderRadius: 5, background: c }} />)}
        <span className="chip line" style={{ height: 22, fontSize: 11, marginLeft: 8, flex: 1, maxWidth: 300 }}>dgft.gov.in/notifications/2026-27/41</span>
      </div>
      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 220px', minHeight: 230 }}>
        <div style={{ padding: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>Notification No. 41/2026-27</div>
          {[100, 92, 96, 70, 88, 60].map((w, i) => <div key={i} style={{ height: 6, borderRadius: 3, background: i === 3 ? '#fde68a' : 'var(--sunk)', width: w + '%', margin: '10px 0' }} />)}
        </div>
        <motion.div initial={{ x: 40, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} transition={{ duration: 0.6, ease }} style={{ borderLeft: '1px solid var(--line)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--panel)' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><AdvisorIcon id="niti" size={22} /><b style={{ fontWeight: 500, fontSize: 12.5 }}>CII AI · Policy</b></div>
          <div style={{ fontSize: 12.5 }}>This changes export incentives for <b>HS 7326.19</b>, one of your products. Net effect: −0.6% on your EU margin.</div>
          <button className="btn primary sm" style={{ height: 26, fontSize: 11.5 }}>Add to my plan</button>
        </motion.div>
      </div>
    </div>
  )
}

function Widgets() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 140px)', gap: 12 }}>
      <motion.div whileHover={{ scale: 1.03 }} style={{ gridColumn: 'span 2', borderRadius: 22, background: '#0b0b0c', color: '#fff', padding: 14, height: 140, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 11, color: '#a1a1aa' }}><span className="dot live" /> CII AI · Today</div>
        <div style={{ fontFamily: 'var(--display)', fontSize: 17, lineHeight: 1.2, marginTop: 'auto' }}>3 things need you. BIS plan starts this week.</div>
      </motion.div>
      <motion.div whileHover={{ scale: 1.05 }} style={{ borderRadius: 22, background: 'var(--panel)', border: '1px solid var(--line)', padding: 12, height: 140, display: 'flex', flexDirection: 'column' }}>
        <div className="meta" style={{ fontSize: 10 }}>NHAI tender</div>
        <div style={{ fontFamily: 'var(--display)', fontSize: 34, fontWeight: 300, marginTop: 'auto' }}>3d</div>
        <div className="meta" style={{ fontSize: 10 }}>91% match</div>
      </motion.div>
      <motion.div whileHover={{ scale: 1.05 }} style={{ borderRadius: 22, background: '#ecf1fe', padding: 12, height: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <AdvisorIcon id="cii" size={48} live />
        <span style={{ fontSize: 11, fontWeight: 500 }}>Ask by voice</span>
      </motion.div>
    </div>
  )
}

export default function WhatsApp() {
  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ marginBottom: 26 }}>
          <h1 className="h1">One brain, everywhere you work</h1>
          <p className="sub">The same advisors, memory and permissions on WhatsApp, in the browser, on the home screen and inside every CII product.</p>
        </motion.div>
        <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 28, alignItems: 'start' }}>
          <motion.div variants={rise} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <Phone />
            <div className="meta">WhatsApp · voice notes in Hindi</div><Planned q="Q2" />
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <motion.div variants={rise}>
              <div className="h3" style={{ marginBottom: 4 }}>Chrome extension that understands the page</div>
              <div className="meta" style={{ marginBottom: 10 }}>Reads the tab you're on and explains what it means for your business · <span style={{ color: 'var(--amber)' }}>(Experimental feature, depends upon feasibility) · Roadmap: Q3 2027</span></div>
              <Browser />
            </motion.div>
            <motion.div className="stack-m" variants={rise} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
              <div>
                <div className="h3" style={{ marginBottom: 4 }}>Home-screen widgets</div>
                <div className="meta" style={{ marginBottom: 10 }}>iOS and Android</div>
                <Widgets />
              </div>
              <div>
                <div className="h3" style={{ marginBottom: 4 }}>Inside the CII ecosystem</div>
                <div className="meta" style={{ marginBottom: 10 }}>One module, embedded wherever members already are</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[['MyCII portal', 'Ask about your membership, dues and events'], ['CII event app', 'Live Q&A on sessions, then the summary on WhatsApp'], ['cii.in publications', 'Ask any report a question before you buy it'], ['Telegram and email', 'Same alerts, your choice of channel']].map(([a, b], i) => (
                    <motion.div key={a} initial={{ opacity: 0, x: 10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
                      <Check size={14} color="var(--green)" /><div><div style={{ fontWeight: 500, fontSize: 13.5 }}>{a}</div><div className="muted" style={{ fontSize: 12.5 }}>{b}</div></div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
