import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, CalendarDays, FileText, ShieldAlert, Play, Check, Bot, MessageCircle, ArrowRight, Sparkles, Mic } from 'lucide-react'
import { NumberRoll, rise, stagger, Since, useHorizon, Magnetic, spring } from '../ui/kit'
import KnowledgeGraph, { GROUP_TINT, type KNode } from '../ui/KnowledgeGraph'
import Orb, { type OrbMood, MOOD_LABEL } from '../ui/Orb'
import { WIDGETS, readBoard, saveBoard, WidgetCard } from '../ui/widgets'
import type { Route } from '../App'
import { useEffect, useState } from 'react'
import { X, Plus, Settings2, Wallet, Truck, Target, Receipt } from 'lucide-react'

function Countdown() {
  const [s, setS] = useState(3 * 86400 + 6 * 3600 + 41 * 60 + 12)
  useEffect(() => { const id = setInterval(() => setS(v => v - 1), 1000); return () => clearInterval(id) }, [])
  const d = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60
  const cell = (v: number, l: string) => (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 500, letterSpacing: '-0.02em' }}>{String(v).padStart(2, '0')}</div>
      <div className="meta" style={{ fontSize: 10 }}>{l}</div>
    </div>
  )
  return <div style={{ display: 'flex', gap: 16 }}>{cell(d, 'days')}{cell(hh, 'hrs')}{cell(mm, 'min')}{cell(ss, 'sec')}</div>
}

function Spark() {
  const pts = [22, 24, 23, 27, 26, 31, 30, 34, 33, 38, 41, 44]
  const w = 220, hgt = 56
  const max = Math.max(...pts), min = Math.min(...pts)
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * w, hgt - ((p - min) / (max - min)) * (hgt - 8) - 4])
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${hgt}`} style={{ overflow: 'visible' }}>
      <motion.path d={d + ` L ${w} ${hgt} L 0 ${hgt} Z`} fill="url(#sg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} />
      <motion.path d={d} fill="none" stroke="var(--ink)" strokeWidth={1.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <motion.circle cx={xy[xy.length - 1][0]} cy={xy[xy.length - 1][1]} r={3.5} fill="var(--ink)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.4, ...spring }} />
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0a0a0a" stopOpacity="0.08" /><stop offset="1" stopColor="#0a0a0a" stopOpacity="0" /></linearGradient></defs>
    </svg>
  )
}

const BASE: KNode[] = [
  { id: 'c1', label: 'Gupta Forgings', group: 'Company' }, { id: 'c2', label: 'Faridabad', group: 'Company' }, { id: 'c3', label: 'CII North', group: 'Company' }, { id: 'c4', label: '140 people', group: 'Company' },
  { id: 'p1', label: 'Forgings', group: 'Products' }, { id: 'p2', label: 'Flanges', group: 'Products' }, { id: 'p3', label: 'Auto parts', group: 'Products' }, { id: 'p4', label: 'IATF 16949', group: 'Products' },
  { id: 'm1', label: 'European Union', group: 'Markets' }, { id: 'm2', label: 'Germany', group: 'Markets' }, { id: 'm3', label: 'USA', group: 'Markets' },
  { id: 'x1', label: 'CBAM', group: 'Challenges' }, { id: 'x2', label: 'BIS QCO', group: 'Challenges' }, { id: 'x3', label: 'Delayed payments', group: 'Challenges' }, { id: 'x4', label: 'New buyers', group: 'Challenges' },
  { id: 'g1', label: 'EU buyers', group: 'Goals' }, { id: 'g2', label: 'Tier-1 supplier', group: 'Goals' },
  { id: 'a1', label: 'Asked: US tariffs', group: 'Activity' }, { id: 'a2', label: 'Saved CBAM checklist', group: 'Activity' }, { id: 'a3', label: 'Viewed NHAI tender', group: 'Activity' },
  { id: 'w1', label: 'WhatsApp', group: 'Working style' }, { id: 'w2', label: 'Morning brief', group: 'Working style' }, { id: 'w3', label: 'Hindi voice', group: 'Working style' },
]
const LEARNING: (KNode & { why: string })[] = [
  { id: 'n1', label: 'Opened EU demand report', group: 'Activity', why: 'You read the EU demand report for 8708.99' },
  { id: 'n2', label: 'Italy', group: 'Markets', why: 'You asked about a buyer in Milan' },
  { id: 'n3', label: 'Steel prices', group: 'Challenges', why: 'You flagged rising input costs on WhatsApp' },
  { id: 'n4', label: 'ISO 14001', group: 'Products', why: 'You uploaded your ISO 14001 certificate' },
  { id: 'n5', label: 'Export conclave', group: 'Activity', why: 'You registered for the 22 Jan conclave' },
]

/** The member's ever-evolving CII brain, on the dashboard. */
function BrainCard() {
  const [n, setN] = useState(1)
  useEffect(() => { const id = setInterval(() => setN(v => (v < LEARNING.length ? v + 1 : v)), 4200); return () => clearInterval(id) }, [])
  const nodes = [...BASE, ...LEARNING.slice(0, n)]
  const log = LEARNING.slice(0, n).reverse()
  return (
    <motion.div variants={rise} className="card" style={{ marginTop: 16, padding: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', overflow: 'hidden' }}>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8, borderRight: '1px solid var(--line-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="h3">Your CII brain</span>
          <span className="chip line" style={{ height: 22, fontSize: 11 }}><span className="dot live" style={{ width: 6, height: 6 }} /> Ever evolving</span>
          <span className="meta" style={{ marginLeft: 'auto' }}>{nodes.length} signals · updated just now</span>
        </div>
        <KnowledgeGraph nodes={nodes} width={720} height={380} center="Rakesh" labels="all" newest={LEARNING[n - 1]?.id} />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {Object.entries({ Company: 'Company', Products: 'Products and certificates', Markets: 'Markets', Challenges: 'Problems', Goals: 'Goals', Activity: 'What you did', 'Working style': 'How you work' }).map(([g, l]) => (
            <span key={g} className="meta" style={{ fontSize: 10.5, display: 'inline-flex', gap: 6, alignItems: 'center' }}><span style={{ width: 7, height: 7, borderRadius: 4, background: GROUP_TINT[g] }} />{l}</span>
          ))}
        </div>
      </div>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="meta">Learned recently</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          <AnimatePresence initial={false}>
            {log.map((x, i) => (
              <motion.div key={x.id} layout initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={spring}
                style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: GROUP_TINT[x.group], marginTop: 6, flex: 'none' }} />
                <span style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 500 }}>{x.label}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{x.why}</span>
                </span>
                <span className="meta" style={{ fontSize: 10.5 }}>{i === 0 ? 'now' : `${i * 2}h`}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn ghost sm">Review and edit</button>
          <span className="meta" style={{ fontSize: 10.5 }}>Yours · export or delete</span>
        </div>
      </div>
    </motion.div>
  )
}

export default function Today({ go }: { go: (r: Route) => void }) {
  const { h } = useHorizon()
  const [approved, setApproved] = useState<string[]>([])
  const [edit, setEdit] = useState(false)
  const [interview, setInterview] = useState(false)
  const [hidden, setHidden] = useState<string[]>([])
  const hour = 9
  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap', marginBottom: 28 }}>
          <OrbMoment go={go} />
          <div style={{ flex: 1, minWidth: 280 }}>
            <div className="meta" style={{ marginBottom: 10 }}>Monday, 14 December · Faridabad · {hour}:12 AM</div>
            <h1 className="h1"><span className="gtext">Good morning, Rakesh.</span><br /><span style={{ color: 'var(--mute)' }}>Three things need you today.</span></h1>
          </div>
          <button className="btn sm primary" onClick={() => setInterview(true)} style={{ borderRadius: 999, background: 'linear-gradient(90deg,#4285f4,#9b72cb,#d96570)', border: 'none' }}><Mic size={13} /> Interview me to personalise</button>
          <button className={'btn sm ' + (edit ? 'primary' : 'ghost')} onClick={() => setEdit(v => !v)}><Settings2 size={13} /> {edit ? 'Done' : 'Customise'}</button>
          <AnimatePresence>
            {h >= 1 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring}
                className="chip green" style={{ height: 30, padding: '0 12px' }}>
                <MessageCircle size={13} /> Also sent to your WhatsApp at 8:00 AM
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Agent queue (Q4 horizon) */}
        <AnimatePresence>
          {h >= 2 && (
            <motion.div layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: 'hidden' }}>
              <div className="card beam on" style={{ padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <Orb size={30} mood="excited" particles={500} />
                  <div className="h3">Your agent worked overnight</div>
                  <Since h={2} />
                  <span className="meta" style={{ marginLeft: 'auto' }}>2 actions waiting for your approval</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                  {[
                    { id: 'cbam', t: 'CBAM Q1 emissions report drafted', d: 'Built from your Tally purchase data and 3 supplier certificates. Ready to send to Bremen Autoteile GmbH.', a: 'Review and send' },
                    { id: 'tender', t: 'NHAI tender documents pre-filled', d: '14 of 17 fields completed from your profile and last bid. 3 need your input: EMD, delivery schedule, signatory.', a: 'Open draft' },
                  ].map(x => (
                    <div key={x.id} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 14, background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Bot size={15} /><b style={{ fontWeight: 500 }}>{x.t}</b></div>
                      <div className="muted" style={{ fontSize: 13 }}>{x.d}</div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <button className="btn primary sm" onClick={() => setApproved(a => [...a, x.id])}>
                          <AnimatePresence mode="popLayout" initial={false}>
                            {approved.includes(x.id)
                              ? <motion.span key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Check size={14} /> Approved</motion.span>
                              : <motion.span key="go" exit={{ opacity: 0, y: -6 }}>{x.a}</motion.span>}
                          </AnimatePresence>
                        </button>
                        <button className="btn ghost sm">Not now</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 16 }}>
          {/* Hero: policy alert */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("policy") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 4', padding: 24, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 260 }}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "policy"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="chip amber"><ShieldAlert size={12} /> Policy change · affects 2 of your products</span>
              <span className="meta" style={{ marginLeft: 'auto' }}>Source: BIS notification + CII Policy Advocacy</span>
            </div>
            <div>
              <div className="h2" style={{ fontSize: 26, lineHeight: 1.15, maxWidth: 560 }}>New BIS Quality Control Order covers forged steel flanges from 1 March 2027.</div>
              <p className="sub" style={{ maxWidth: 560 }}>Your HS 7307.91 flanges and 7326.19 forgings need BIS certification before dispatch. Typical lead time is 10 to 14 weeks, so the safe start date is <b style={{ color: 'var(--ink)' }}>this week</b>.</p>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 'auto', flexWrap: 'wrap' }}>
              <Magnetic><button className="btn primary" onClick={() => go('ask')}><Sparkles size={14} /> Make me a compliance plan</button></Magnetic>
              <button className="btn ghost">Read the 2-page summary</button>
              <button className="btn ghost">Ask a CII expert</button>
            </div>
          </motion.div>

          {/* Tender countdown */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("tender") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 2', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "tender"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={15} /><span className="h3">Tender closing</span>
              <span className="chip green" style={{ marginLeft: 'auto' }}>91% match</span>
            </div>
            <div style={{ fontWeight: 500 }}>NHAI · Forged bridge bearings, Package 4</div>
            <Countdown />
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line-2)', paddingTop: 12, marginTop: 'auto' }}>
              <div><div className="meta">Est. value</div><div style={{ fontWeight: 500 }}>₹<NumberRoll to={1.8} decimals={1} /> Cr</div></div>
              <div><div className="meta">EMD</div><div style={{ fontWeight: 500 }}>₹3.6 L</div></div>
              <button className="btn ghost sm" style={{ alignSelf: 'center' }}>View <ArrowUpRight size={13} /></button>
            </div>
          </motion.div>

          {/* Buyers */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("buyers") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 2', padding: 20, display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer' }} onClick={() => go('connect')} whileHover={{ y: -3 }} transition={spring}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "buyers"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="h3">New buyers for you</span><ArrowUpRight size={15} style={{ marginLeft: 'auto' }} /></div>
            <div className="big-num"><NumberRoll to={4} /></div>
            <div className="muted" style={{ fontSize: 13 }}>Verified CII members sourcing forged components in NCR this month.</div>
            <div style={{ display: 'flex', marginTop: 'auto' }}>
              {['MK', 'RG', 'SC', 'AJ'].map((i, k) => (
                <motion.div key={i} className="avatar" style={{ border: '2px solid #fff', marginLeft: k ? -8 : 0, background: ['#e8eefc', '#f3efff', '#fdecec', '#eef7ee'][k] }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + k * 0.08, ...spring }}>{i}</motion.div>
              ))}
            </div>
          </motion.div>

          {/* Event */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("event") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 2', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "event"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CalendarDays size={15} /><span className="h3">Worth attending</span></div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ border: '1px solid var(--line)', borderRadius: 12, width: 54, textAlign: 'center', overflow: 'hidden', flex: 'none' }}>
                <div style={{ background: 'var(--red)', color: '#fff', fontSize: 10.5, fontWeight: 600, padding: '2px 0' }}>JAN</div>
                <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 500, padding: '2px 0 4px' }}>22</div>
              </div>
              <div style={{ fontWeight: 500, lineHeight: 1.35 }}>CII Northern Region MSME Export Conclave</div>
            </div>
            <div className="muted" style={{ fontSize: 13 }}>Faridabad · 3 of your target buyers are speaking.</div>
            <button className="btn ghost sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>Register in one tap</button>
          </motion.div>

          {/* Market pulse */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("market") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 2', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "market"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="h3">EU demand for your HS codes</span></div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <div className="big-num" style={{ fontSize: 36 }}>+<NumberRoll to={18.4} decimals={1} />%</div>
              <span className="meta">YoY imports</span>
            </div>
            <Spark />
            <div className="meta">India–EU FTA cuts duty to 0% on 8708.99 from 2027</div>
          </motion.div>

          {/* Insight video */}
          <motion.div variants={rise} layout className={"card" + (edit ? " wiggle" : "") + (hidden.includes("insight") ? " hid" : "")} style={{ position: "relative", gridColumn: 'span 2', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}> {edit && <button className="w-x" onClick={e => { e.stopPropagation(); setHidden(h => [...h, "insight"]) }} aria-label="Remove widget"><X size={12} /></button>}
            <div className="grid-bg" style={{ height: 120, position: 'relative', display: 'grid', placeItems: 'center', borderBottom: '1px solid var(--line-2)' }}>
              <motion.div whileHover={{ scale: 1.08 }} transition={spring} style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--ink)', display: 'grid', placeItems: 'center', color: '#fff' }}><Play size={16} fill="#fff" /></motion.div>
              <span className="chip line" style={{ position: 'absolute', left: 12, bottom: 10, height: 22 }}>1:37</span>
            </div>
            <div style={{ padding: 16 }}>
              <div className="meta" style={{ marginBottom: 4 }}>Insight · picked for exporters to the EU</div>
              <div style={{ fontWeight: 500 }}>CBAM: why carbon is now part of your export price</div>
            </div>
          </motion.div>
        </motion.div>

        <Board go={go} edit={edit} />

        <BrainCard />

        <AnimatePresence>
          {edit && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.35 }} className="card" style={{ marginTop: 16, padding: 16 }}>
              <div className="h3" style={{ marginBottom: 2 }}>Add widgets</div>
              <div className="meta" style={{ marginBottom: 12 }}>Your home, your priorities. Drag to reorder, or ask: "show my GST dates here"</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {hidden.map(id => <motion.button layout key={id} className="chip line" style={{ height: 34, padding: '0 12px' }} onClick={() => setHidden(v => v.filter(x => x !== id))}><Plus size={13} /> {id[0].toUpperCase() + id.slice(1)}</motion.button>)}
                {[[Wallet, 'Cash flow'], [Receipt, 'GST due dates'], [Truck, 'Shipments'], [Target, 'My goals']].map(([I, l]) => { const Icon = I as typeof Wallet; return <motion.button layout key={l as string} className="chip line" style={{ height: 34, padding: '0 12px', borderStyle: 'dashed' }}><Icon size={13} /> {l as string}</motion.button> })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>{interview && <Interview onClose={() => setInterview(false)} />}</AnimatePresence>

        {/* Ask bar */}
        <motion.div variants={rise} style={{ marginTop: 24 }}>
          <div className="card" style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 10, borderRadius: 16 }}>
            <span style={{ marginLeft: 4 }}><Orb size={34} mood="listening" particles={520} /></span>
            <button style={{ flex: 1, textAlign: 'left', color: 'var(--mute)', padding: '10px 0' }} onClick={() => go('ask')}>Ask about anything on this page, in English or Hindi…</button>
            <button className="btn ghost sm" aria-label="Voice"><Mic size={14} /></button>
            <button className="btn primary sm" onClick={() => go('ask')}>Ask <ArrowRight size={13} /></button>
          </div>
          <div className="meta" style={{ marginTop: 14, textAlign: 'center' }}>Sample member and data, for illustration.</div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* the same orb as onboarding and chat, showing how it feels about your day */
const FEELINGS: { mood: OrbMood; line: string }[] = [
  { mood: 'happy', line: 'A buyer in Stuttgart opened your profile twice.' },
  { mood: 'concerned', line: 'Your CBAM report is due in 9 days.' },
  { mood: 'excited', line: '2 new tenders match HS 7326.' },
  { mood: 'curious', line: 'Are you still planning crankshafts next year?' },
]
function OrbMoment({ go }: { go: (r: Route) => void }) {
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  useEffect(() => { if (hover) return; const id = setInterval(() => setI(x => (x + 1) % FEELINGS.length), 4200); return () => clearInterval(id) }, [hover])
  const f = FEELINGS[i]
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 132 }}>
      <Orb size={104} mood={hover ? 'listening' : f.mood} particles={1100} onClick={() => go('ask')} label={'CII AI, ' + MOOD_LABEL[f.mood]} />
      <AnimatePresence mode="wait">
        <motion.div key={i + String(hover)} initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.35 }}
          style={{ textAlign: 'center', fontSize: 11.5, lineHeight: 1.35, color: 'var(--mute)', minHeight: 46 }}>
          {hover ? <>Tap to ask me anything</> : <><span className="meta" style={{ fontSize: 10, display: 'block' }}>{MOOD_LABEL[f.mood]}</span>{f.line}</>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* the Home board: widgets from onboarding and the Library */
function Board({ go, edit }: { go: (r: Route) => void; edit: boolean }) {
  const [board, setBoard] = useState<string[]>(readBoard)
  const remove = (id: string) => setBoard(b => { const n = b.filter(x => x !== id); saveBoard(n); return n })
  return (
    <motion.div variants={rise} style={{ marginTop: 28 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
        <span className="h2" style={{ fontSize: 22 }}>Your board</span>
        <span className="meta">Picked during onboarding · {board.length} widgets</span>
        <button className="btn ghost sm" style={{ marginLeft: 'auto' }} onClick={() => go('library')}><Plus size={13} /> Add from Library</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
        <AnimatePresence>
          {board.map(id => WIDGETS.find(w => w.id === id)).filter(Boolean).map(w => <WidgetCard key={w!.id} w={w!} edit={edit} onRemove={() => remove(w!.id)} />)}
        </AnimatePresence>
        <motion.button layout whileHover={{ y: -3 }} onClick={() => go('library')} className="card"
          style={{ padding: 18, minHeight: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, borderStyle: 'dashed', boxShadow: 'none', background: 'transparent' }}>
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><Plus size={18} /></span>
          <span style={{ fontWeight: 500 }}>Add a widget</span>
          <span className="muted" style={{ fontSize: 12.5 }}>GST, cash flow, CBAM, shipments and more</span>
        </motion.button>
      </div>
    </motion.div>
  )
}

/* "Interview me": CII AI asks a few quick questions and learns */
const QS = [
  { q: 'What would make this week a good week for you?', a: ['A new export order', 'Clearing BIS certification', 'Getting paid on time', 'Hiring 2 machinists'] },
  { q: 'When do you like to hear from me?', a: ['8 AM brief only', 'Only when something is urgent', 'Morning and evening'] },
  { q: 'How do you like answers?', a: ['Short, with next steps', 'Detailed, with sources', 'Voice note in Hindi'] },
]
function Interview({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<string[]>([])
  const done = i >= QS.length
  const pick = (a: string) => { setAns(x => [...x, a]); setI(n => n + 1) }
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(255,255,255,.75)', backdropFilter: 'blur(10px)', display: 'grid', placeItems: 'center', zIndex: 40 }}>
      <motion.div initial={{ y: 16, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, opacity: 0 }} transition={spring} onClick={e => e.stopPropagation()}
        className="card" style={{ width: 560, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
        <Orb size={110} mood={done ? 'happy' : 'curious'} particles={1100} />
        <div className="meta">{done ? 'Interview done' : `Question ${i + 1} of ${QS.length} · about a minute`}</div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', width: '100%' }}>
            <div style={{ fontSize: 24, lineHeight: 1.25, fontWeight: 500, letterSpacing: '-0.01em' }}>{done ? 'Thanks, Rakesh. I updated your Home.' : QS[i].q}</div>
            {done ? (
              <>
                <div className="muted" style={{ fontSize: 14 }}>{ans.join(' · ')}</div>
                <div style={{ display: 'flex', gap: 8 }}><span className="chip green"><Check size={12} /> 3 new signals in your brain</span><span className="chip">Brief moved to 8 AM</span></div>
                <button className="btn primary" onClick={onClose}>See my Home</button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                {QS[i].a.map(a => <button key={a} className="chip line" style={{ height: 38, padding: '0 16px', fontSize: 14 }} onClick={() => pick(a)}>{a}</button>)}
                <button className="chip line" style={{ height: 38, padding: '0 16px', fontSize: 14 }}><Mic size={13} /> Say it</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
