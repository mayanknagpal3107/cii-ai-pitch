import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Check, Clock, Zap, Bell, Search, Star, ArrowRight, Calendar, Mail, HardDrive, MessageCircle, Globe } from 'lucide-react'
import { ADVISORS, AdvisorIcon } from '../ui/advisors'
import { rise, stagger, spring, ease, Since } from '../ui/kit'

const MARKET = [
  { n: 'GST Return Checker', by: 'CII Taxation Council', u: '2.1k', cat: 'Finance', icon: '₹' },
  { n: 'Export Docs Builder', by: 'CII Export Desk', u: '1.4k', cat: 'Trade', icon: '⇄' },
  { n: 'ZED Certification Coach', by: 'CII-ZED', u: '980', cat: 'Quality', icon: 'Z' },
  { n: 'Energy Audit Bot', by: 'CII Godrej GBC', u: '760', cat: 'Sustainability', icon: '⚡' },
  { n: 'Skills Grant Finder', by: 'CII Centre of Skills', u: '640', cat: 'People', icon: '◎' },
  { n: 'Credit Readiness Check', by: 'Partner · SIDBI', u: '1.1k', cat: 'Finance', icon: '◈' },
]

const SKILLS = [
  { id: 'brief', n: 'Morning brief', d: 'Policies, tenders and buyers for your HS codes', who: 'cii' as const, on: true },
  { id: 'tender', n: 'Tender watch', d: 'GeM and CPPP, scored against your capacity', who: 'nivida' as const, on: true },
  { id: 'policy', n: 'QCO and scheme alerts', d: 'Only changes that affect your products', who: 'niti' as const, on: true },
  { id: 'buyer', n: 'Buyer radar', d: 'New members sourcing what you make', who: 'setu' as const, on: false },
  { id: 'mentor', n: 'Friday check-in', d: '10 minutes on your 3 goals', who: 'saathi' as const, on: false },
]

const TRIGGERS = [
  { when: 'A tender above ₹50 lakh matches 80%+', then: 'WhatsApp me and pre-fill the bid', icon: Zap },
  { when: 'Any BIS or DGFT notice mentions 7326 or 8708', then: 'Summarise in Hindi and add to my plan', icon: Bell },
  { when: 'Every Monday, 8:00 AM', then: 'Send my weekly brief to me and my CFO', icon: Clock },
]

export default function Advisors() {
  const [skills, setSkills] = useState(SKILLS.map(s => s.on))
  const [tab, setTab] = useState<'advisors' | 'market' | 'auto'>('advisors')
  const [added, setAdded] = useState<string[]>([])

  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
          <div style={{ flex: 1 }}>
            <h1 className="h1">Your advisors</h1>
            <p className="sub">Six specialists that share one memory of your business. Add bots from the marketplace, teach them skills, and set triggers.</p>
          </div>
          <div className="seg">
            {([['advisors', 'Advisors'], ['market', 'Marketplace'], ['auto', 'Skills and triggers']] as const).map(([k, l]) => (
              <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
                {tab === k && <motion.span layoutId="adv-tab" className="seg-pill" transition={spring} />}{l}
              </button>
            ))}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {tab === 'advisors' && (
            <motion.div key="a" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
              {ADVISORS.map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease }} whileHover={{ y: -4 }}
                  className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <AdvisorIcon id={a.id} size={56} />
                    <div>
                      <div className="h2" style={{ fontSize: 20 }}>{a.name}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{a.role}</div>
                    </div>
                    {a.id === 'saathi' && <span style={{ marginLeft: 'auto' }}><Since h={1} /></span>}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--ink-2)' }}>{a.line}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{a.skills.map(s => <span key={s} className="chip">{s}</span>)}</div>
                  <div className="meta" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 10 }}>Knows: {a.sources.join(' · ')}</div>
                </motion.div>
              ))}
              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} onClick={() => setTab('market')}
                style={{ border: '1.5px dashed var(--line)', borderRadius: 'var(--r-lg)', minHeight: 220, display: 'grid', placeItems: 'center', color: 'var(--mute)' }}>
                <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><Plus size={20} /> Add from the marketplace</span>
              </motion.button>
            </motion.div>
          )}

          {tab === 'market' && (
            <motion.div key="m" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
              <div className="card stack-m" style={{ padding: 24, marginBottom: 16, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 20, alignItems: 'center', background: '#0b0b0c', color: '#fff', borderColor: '#0b0b0c' }}>
                <div>
                  <div className="meta" style={{ color: '#a1a1aa' }}>Featured this week</div>
                  <div className="h2" style={{ fontSize: 26, margin: '6px 0' }}>CBAM Readiness Agent</div>
                  <div style={{ color: '#a1a1aa', maxWidth: 520 }}>Built with CII's Centre of Excellence. Reads your power and fuel bills and produces EU-ready emissions data.</div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>{[...'CBAM'].map((c, i) => <motion.div key={i} animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.15 }} style={{ width: 44, height: 44, borderRadius: 12, background: '#1c1c1f', display: 'grid', placeItems: 'center', fontFamily: 'var(--display)', fontSize: 18 }}>{c}</motion.div>)}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
                <div className="search-btn" style={{ width: 300 }}><Search size={14} /> Search 120+ bots and skills</div>
                {['All', 'Finance', 'Trade', 'Quality', 'Sustainability', 'People'].map((c, i) => <span key={c} className={'chip ' + (i === 0 ? 'ink' : 'line')} style={{ height: 30 }}>{c}</span>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {MARKET.map((m, i) => {
                  const on = added.includes(m.n)
                  return (
                    <motion.div key={m.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--sunk)', display: 'grid', placeItems: 'center', fontFamily: 'var(--display)', fontSize: 18, flex: 'none' }}>{m.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500 }}>{m.n}</div>
                        <div className="meta">{m.by} · <Star size={9} style={{ verticalAlign: -1 }} /> {m.u}</div>
                      </div>
                      <motion.button whileTap={{ scale: 0.9 }} className={'btn sm ' + (on ? 'ghost' : 'primary')} onClick={() => setAdded(a => on ? a.filter(x => x !== m.n) : [...a, m.n])}>
                        {on ? <Check size={13} /> : <Plus size={13} />}{on ? 'Added' : 'Add'}
                      </motion.button>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {tab === 'auto' && (
            <motion.div key="t" className="stack-m" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}
              style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--line-2)' }}><div className="h3">Skills</div><div className="meta">Turn on what your advisors do for you</div></div>
                {SKILLS.map((s, i) => (
                  <div key={s.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--line-2)' }}>
                    <AdvisorIcon id={s.who} size={32} />
                    <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>{s.n}</div><div className="muted" style={{ fontSize: 13 }}>{s.d}</div></div>
                    <button onClick={() => setSkills(v => v.map((x, k) => k === i ? !x : x))} aria-label={'Toggle ' + s.n}
                      style={{ width: 40, height: 24, borderRadius: 12, background: skills[i] ? 'var(--ink)' : 'var(--line)', padding: 3, display: 'flex', justifyContent: skills[i] ? 'flex-end' : 'flex-start', transition: 'background .2s' }}>
                      <motion.span layout transition={spring} style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', display: 'block', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} />
                    </button>
                  </div>
                ))}
                <div style={{ padding: '14px 18px' }}><button className="btn ghost sm"><Plus size={13} /> Teach a new skill</button></div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--line-2)' }}><div className="h3">Triggers</div><div className="meta">When this happens, do that</div></div>
                  {TRIGGERS.map((t, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} style={{ padding: '14px 18px', borderBottom: '1px solid var(--line-2)', display: 'grid', gridTemplateColumns: '28px minmax(0,1fr)', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><t.icon size={14} /></div>
                      <div>
                        <div style={{ fontSize: 13.5 }}><span className="meta">WHEN </span>{t.when}</div>
                        <div style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}><ArrowRight size={12} color="var(--mute)" />{t.then}</div>
                      </div>
                    </motion.div>
                  ))}
                  <div style={{ padding: '14px 18px', color: 'var(--mute)', fontSize: 13.5 }}>Describe a trigger in plain words, or say it…</div>
                </div>
                <div className="card card-pad">
                  <div className="h3" style={{ marginBottom: 4 }}>Connected tools</div>
                  <div className="meta" style={{ marginBottom: 12 }}>Your advisors can read and act here, with your approval</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {[[Mail, 'Gmail', true], [Calendar, 'Calendar', true], [HardDrive, 'Google Drive', true], [MessageCircle, 'WhatsApp', true], [Globe, 'MyCII portal', true], [Plus, 'Tally (MCP)', false]].map(([I, l, on], k) => {
                      const Icon = I as typeof Mail
                      return <span key={k} className={'chip ' + (on ? 'line' : '')} style={{ height: 32, padding: '0 12px', borderStyle: on ? 'solid' : 'dashed' }}><Icon size={13} /> {l as string}{on && <Check size={12} color="var(--green)" />}</span>
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
