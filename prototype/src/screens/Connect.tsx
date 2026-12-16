import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Check, MapPin, X, Send, Sparkles, SlidersHorizontal, Eye, MessageSquare, CalendarCheck } from 'lucide-react'
import { AdvisorIcon } from '../ui/advisors'
import { NumberRoll, ease, rise, stagger } from '../ui/kit'

const PEOPLE = [
  { id: 1, n: 'Arvind Bhalla', r: 'Director', c: 'Bhalla Alloy Castings', loc: 'Okhla, New Delhi · 21 km', m: 94, why: ['Runs casting simulation on MAGMA for 3 OEMs', 'Spoke at CII Foundry Summit, Oct 2026', 'Looking for forging partners for hybrid parts'], ini: 'AB', bg: '#e8eefc' },
  { id: 2, n: 'Neeraj Kapoor', r: 'Business Head', c: 'Northern Heavy Engineering', loc: 'Noida · 34 km', m: 88, why: ['Evaluating simulation for heavy machining', 'Buyer of open-die forgings above 2 t', 'CII Northern Region manufacturing panel'], ini: 'NK', bg: '#fdecec' },
  { id: 3, n: 'Priya Nanda', r: 'Founder', c: 'CastSim Labs (CII startup member)', loc: 'Gurugram · 18 km', m: 83, why: ['Builds casting and forging simulation software', 'Offers free pilots to CII MSMEs', 'Met 4 of your peers at CII events'], ini: 'PN', bg: '#eef7ee' },
]

const PIPE = [
  { l: 'Sent', n: 6, i: Send }, { l: 'Opened', n: 5, i: Eye }, { l: 'Replied', n: 3, i: MessageSquare }, { l: 'Meeting', n: 1, i: CalendarCheck },
]

export default function Connect() {
  const [open, setOpen] = useState<number | null>(null)
  const [sent, setSent] = useState<number[]>([])
  const [filters, setFilters] = useState(['Within 40 km of Delhi', 'Decision makers only', 'Casting simulation'])
  const p = PEOPLE.find(x => x.id === open)

  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 8 }}>
          <AdvisorIcon id="setu" size={44} />
          <div>
            <div className="meta">CII AI · Network</div>
            <div style={{ fontSize: 15.5 }}>"Connect me with someone from Delhi who is into forging and casting simulations"</div>
          </div>
        </motion.div>

        <motion.div variants={rise} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '18px 0 22px' }}>
          <SlidersHorizontal size={14} color="var(--mute)" />
          <AnimatePresence>
            {filters.map(f => (
              <motion.span key={f} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="chip ink" style={{ height: 30, padding: '0 6px 0 12px' }}>
                {f}<button onClick={() => setFilters(v => v.filter(x => x !== f))} style={{ display: 'grid', placeItems: 'center', width: 18, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.15)' }} aria-label={'Remove ' + f}><X size={11} /></button>
              </motion.span>
            ))}
          </AnimatePresence>
          <span className="meta" style={{ marginLeft: 'auto' }}>3 strong matches from 9,214 network members · 20 weak matches hidden</span>
        </motion.div>

        <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PEOPLE.map((x, i) => (
              <motion.div key={x.id} variants={rise} layoutId={'person-' + x.id} className="card" style={{ padding: 18, display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) auto', gap: 16, cursor: 'pointer' }} onClick={() => setOpen(x.id)} whileHover={{ y: -2 }}>
                <div className="avatar" style={{ width: 48, height: 48, background: x.bg, fontSize: 14 }}>{x.ini}</div>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <b style={{ fontWeight: 500, fontSize: 15.5 }}>{x.n}</b>
                    <span className="chip green" style={{ height: 20, fontSize: 11 }}><Check size={10} /> Verified</span>
                    {sent.includes(x.id) && <span className="chip" style={{ height: 20, fontSize: 11 }}>Intro sent</span>}
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>{x.r} · {x.c}</div>
                  <div className="meta" style={{ marginTop: 2 }}><MapPin size={10} style={{ verticalAlign: -1 }} /> {x.loc}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 10 }}>
                    {x.why.map(w => <div key={w} style={{ fontSize: 13.5, display: 'flex', gap: 8 }}><span style={{ color: 'var(--blue)' }}>●</span>{w}</div>)}
                  </div>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <div style={{ position: 'relative', width: 54, height: 54 }}>
                    <svg viewBox="0 0 36 36" width={54} height={54} style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--sunk)" strokeWidth="3" />
                      <motion.circle cx="18" cy="18" r="15" fill="none" stroke="var(--blue)" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: x.m / 100 }} transition={{ duration: 1.1, delay: 0.3 + i * 0.1, ease }} />
                    </svg>
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'var(--display)', fontSize: 14, fontWeight: 500 }}><NumberRoll to={x.m} /></span>
                  </div>
                  <span className="meta">match</span>
                </div>
              </motion.div>
            ))}
            <motion.div variants={rise} className="card" style={{ padding: 16, background: 'var(--bg)', borderStyle: 'dashed', boxShadow: 'none' }}>
              <div className="meta" style={{ marginBottom: 4 }}>On today's platform, the same question returned</div>
              <div className="muted" style={{ fontSize: 13.5 }}>23 contacts, including people in Kolkata and a government press office, with no location filter, no match score and no way to see who replied.</div>
            </motion.div>
          </div>

          <motion.div variants={rise} className="card card-pad" style={{ position: 'sticky', top: 20 }}>
            <div className="h3">Your introductions</div>
            <div className="meta" style={{ marginBottom: 14 }}>Last 30 days · tracked automatically</div>
            {PIPE.map((s, i) => (
              <div key={s.l} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><s.i size={13} /> {s.l}</span><b style={{ fontWeight: 500 }}>{s.n + (i === 0 ? sent.length : 0)}</b></div>
                <div className="bar" style={{ height: 6 }}><motion.i initial={{ width: 0 }} animate={{ width: ((s.n + (i === 0 ? sent.length : 0)) / 8) * 100 + '%' }} transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease }} style={{ background: 'var(--blue)' }} /></div>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--line-2)', paddingTop: 12, fontSize: 13 }} className="muted">CII AI nudges you when a reply is waiting, and suggests a follow-up after 5 days of silence.</div>
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {p && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,.25)', backdropFilter: 'blur(3px)', zIndex: 50, display: 'grid', placeItems: 'center', padding: 20 }}>
            <motion.div layoutId={'person-' + p.id} className="card" onClick={e => e.stopPropagation()} style={{ width: 'min(620px, 100%)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="avatar" style={{ width: 52, height: 52, background: p.bg, fontSize: 15 }}>{p.ini}</div>
                <div><div className="h2">{p.n}</div><div className="muted" style={{ fontSize: 13 }}>{p.r} · {p.c}</div></div>
                <button className="btn ghost sm" style={{ marginLeft: 'auto' }} onClick={() => setOpen(null)}><X size={14} /></button>
              </div>
              <div>
                <div className="meta" style={{ marginBottom: 6, display: 'flex', gap: 6, alignItems: 'center' }}><Sparkles size={11} /> Intro drafted by CII AI · edit anything</div>
                <div style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14, fontSize: 14, lineHeight: 1.6, background: 'var(--bg)' }}>
                  Dear Mr {p.n.split(' ')[1]},<br /><br />
                  I run Gupta Precision Forgings in Faridabad. We make open-die forgings and flanges for auto and engineering OEMs. I saw your session at the CII Foundry Summit on casting simulation. We're exploring simulation for hybrid cast-forged parts and would value 20 minutes to compare notes, and possibly partner on an upcoming tender.<br /><br />
                  Regards,<br />Rakesh Gupta
                </div>
              </div>
              <div className="meta">Sent through CII. Your email is shared, theirs stays private until they reply.</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <motion.button whileTap={{ scale: 0.95 }} className="btn primary" onClick={() => { setSent(s => [...new Set([...s, p.id])]); setOpen(null) }}><Send size={14} /> Approve and send</motion.button>
                <button className="btn ghost">Make it shorter</button>
                <button className="btn ghost">हिन्दी में</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="meta" style={{ marginTop: 24, textAlign: 'center' }}>Sample people and companies, for illustration.</div>
    </div>
  )
}

