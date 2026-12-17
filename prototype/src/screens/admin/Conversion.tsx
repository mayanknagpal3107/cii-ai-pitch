import { motion } from 'motion/react'
import { useState } from 'react'
import { Clock, Gift, Send, ArrowRight, Zap, Mail, Smartphone, MessageSquare } from 'lucide-react'
import { stagger, rise, spring, ease } from '../../ui/kit'
import { Head, Kpi, Table, Row, Toggle, Modal, Field, SearchBox, useToast, AnalyticsNote } from './ui'

/* Trial to paid: the funnel, cohorts, what converters do differently, trials about to end, and the nudges that run automatically.
   Also what happens when a trial ends without payment (drop to Free, or pause). Sample numbers, fictional members. */

const FUNNEL = [
  ['Signed up', 1840, 'Email, LinkedIn, Google or mobile'],
  ['Started a 14-day trial', 1512, 'Plus or Connect trial'],
  ['Asked 3 or more questions', 1104, 'In the first 3 days'],
  ['Used an advisor or widget', 742, 'Policy, Tenders, Network…'],
  ['Saw the plan page', 488, 'From a lock or the token meter'],
  ['Paid', 312, 'Plus 171 · Connect 141'],
] as const

const COHORTS = [
  ['3 Nov', 342, [100, 71, 52, 31, 22]], ['10 Nov', 318, [100, 74, 55, 34, 24]], ['17 Nov', 366, [100, 76, 58, 36, 0]],
  ['24 Nov', 391, [100, 79, 61, 0, 0]], ['1 Dec', 412, [100, 81, 0, 0, 0]], ['8 Dec', 437, [100, 0, 0, 0, 0]],
] as const

const LIFT = [['Connected to another member', 3.4], ['Asked about a tender', 2.6], ['Added the WhatsApp bot', 2.3], ['Uploaded a document', 2.1], ['Saved a policy alert', 1.8], ['Only used general chat', 0.6]] as const

type T = { n: string; c: string; plan: 'Plus' | 'Connect'; left: number; q: number; score: number; via: string; note?: string }
const TRIALS0: T[] = [
  { n: 'Harpreet Kaur', c: 'Kaur Agro Machines', plan: 'Connect', left: 1, q: 46, score: 88, via: 'LinkedIn' },
  { n: 'Sameer Joshi', c: 'Joshi Auto Parts', plan: 'Plus', left: 2, q: 31, score: 74, via: 'CII event' },
  { n: 'Lata Menon', c: 'Coastline Seafoods', plan: 'Plus', left: 2, q: 4, score: 18, via: 'Email' },
  { n: 'Anil Deshmukh', c: 'Deccan Pumps', plan: 'Connect', left: 3, q: 22, score: 63, via: 'MyCII' },
  { n: 'Farah Siddiqui', c: 'Awadh Handicrafts', plan: 'Plus', left: 4, q: 9, score: 35, via: 'WhatsApp' },
  { n: 'Ravi Teja', c: 'Godavari Rice Mills', plan: 'Connect', left: 5, q: 58, score: 92, via: 'CII event' },
  { n: 'Meera Pillai', c: 'Malabar Spices Export', plan: 'Plus', left: 6, q: 0, score: 4, via: 'Google' },
  { n: 'Tenzin Norbu', c: 'Himalayan Organics', plan: 'Plus', left: 7, q: 17, score: 51, via: 'Email' },
]

const RULES0 = [
  { id: 'd3', t: 'Day 3, fewer than 3 questions', a: 'Send three questions other forging/textile/food members asked, by sector', ch: 'Email + WhatsApp', on: true, conv: '+6.1 pts' },
  { id: 'lock', t: 'Opens a locked advisor or widget', a: 'Show what it does and the plan that unlocks it, with the trial price', ch: 'In app', on: true, conv: '+4.4 pts' },
  { id: 'pre2', t: '2 days before the trial ends', a: 'Summary of what they did, what they would lose, one-tap pay with UPI auto-pay', ch: 'Email + WhatsApp + in app', on: true, conv: '+8.7 pts' },
  { id: 'limit', t: 'Uses 80% of trial tokens', a: 'Offer to move to the paid plan now and keep the rest', ch: 'In app', on: true, conv: '+2.9 pts' },
  { id: 'exp', t: 'Trial ended, not paid', a: '15% off the first year for 7 days', ch: 'Email', on: false, conv: 'not tried' },
  { id: 'mandate', t: 'Auto-pay (e-mandate) failed', a: 'Retry in 24 h, then ask to update the UPI or card', ch: 'Email + SMS', on: true, conv: 'recovers 61%' },
]

export default function Conversion() {
  const [trials, setTrials] = useState(TRIALS0)
  const [rules, setRules] = useState(RULES0)
  const [after, setAfter] = useState<'free' | 'pause' | 'grace'>('free')
  const [len, setLen] = useState(14)
  const [q, setQ] = useState('')
  const [offer, setOffer] = useState<T | null>(null)
  const [say, toast] = useToast()
  const act = (n: string, note: string, f?: (t: T) => T) => { setTrials(x => x.map(t => (t.n === n ? { ...(f ? f(t) : t), note } : t))); say(note + ' · ' + n) }
  const shown = trials.filter(t => !q || (t.n + t.c).toLowerCase().includes(q.toLowerCase()))
  const max = FUNNEL[0][1]
  const cols = 'minmax(0,1.4fr) 76px 84px 70px minmax(0,1fr) 250px'
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Insights" t="Trial to paid conversion" d="Where trial members drop off, what the ones who pay do differently, and who to help before their trial ends." />
      <AnalyticsNote />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Trials started · 30 days" v={1512} d="+14% on last month" spark={[980, 1040, 1120, 1210, 1300, 1420, 1512]} />
        <Kpi l="Trial to paid" v={20.6} dec={1} s="%" d="+3.1 pts · goal 25%" spark={[14, 15.2, 16.8, 17.5, 18.9, 19.7, 20.6]} />
        <Kpi l="Median days to pay" v={11} d="Most pay in the last 3 days" tone="var(--mute)" />
        <Kpi l="Trials ending in 7 days" v={trials.length * 23} d={`${trials.filter(t => t.score < 40).length * 23} look unlikely to pay`} tone="var(--amber)" />
        <Kpi l="New paid revenue · 30 days" v={4.9} dec={1} p="₹" s=" L" d="From converted trials" />
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', alignItems: 'start', marginBottom: 12 }}>
        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Trial funnel · last 30 days</div>
          <div className="meta" style={{ marginBottom: 12 }}>Each step as a share of sign-ups, with the drop from the step before</div>
          {FUNNEL.map(([l, v, d], i) => {
            const prev = i ? FUNNEL[i - 1][1] : v
            return (
              <div key={l} style={{ display: 'grid', gridTemplateColumns: '170px minmax(0,1fr) 64px', gap: 10, alignItems: 'center', padding: '7px 0' }}>
                <div style={{ minWidth: 0 }}><div className="ell" style={{ fontSize: 13, fontWeight: 500 }}>{l}</div><div className="meta ell" style={{ fontSize: 10.5 }}>{d}</div></div>
                <div style={{ height: 26, background: '#f3f2ef', borderRadius: 7, overflow: 'hidden', position: 'relative' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: (v / max) * 100 + '%' }} transition={{ delay: 0.15 + i * 0.07, duration: 0.7, ease }} style={{ height: '100%', background: i === FUNNEL.length - 1 ? 'var(--cii)' : `rgba(11,61,145,${0.25 + i * 0.1})`, borderRadius: 7 }} />
                  <span className="meta" style={{ position: 'absolute', left: 8, top: 6, color: i > 2 ? '#fff' : 'var(--ink)', mixBlendMode: i > 2 ? 'normal' : undefined }}>{v.toLocaleString('en-IN')}</span>
                </div>
                <span className="meta" style={{ textAlign: 'right', color: i && (prev - v) / prev > 0.3 ? '#d71f26' : 'var(--mute)' }}>{i ? '−' + Math.round(((prev - v) / prev) * 100) + '%' : '100%'}</span>
              </div>
            )
          })}
          <div style={{ marginTop: 8, padding: 12, borderRadius: 12, background: '#fff7e6', fontSize: 12.5, display: 'flex', gap: 8 }}>
            <Zap size={14} color="#b45309" style={{ flex: 'none', marginTop: 2 }} />
            <span>Biggest drop: <b>advisor → plan page (−34%)</b>. Members who never meet a lock never see what paying unlocks. The "Opens a locked advisor" nudge targets this.</span>
          </div>
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">What paying members did in their trial</div>
          <div className="meta" style={{ marginBottom: 12 }}>How much more likely to pay, compared with the average trial</div>
          {LIFT.map(([l, x], i) => (
            <div key={l} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 120px 40px', gap: 10, alignItems: 'center', padding: '7px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
              <span className="ell" style={{ fontSize: 13 }}>{l}</span>
              <div style={{ height: 6, background: '#f3f2ef', borderRadius: 3 }}><motion.div initial={{ width: 0 }} animate={{ width: (x / 3.4) * 100 + '%' }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease }} style={{ height: '100%', borderRadius: 3, background: x < 1 ? '#d71f26' : 'var(--cii)' }} /></div>
              <span className="meta" style={{ textAlign: 'right', color: x < 1 ? '#d71f26' : undefined }}>{x}×</span>
            </div>
          ))}
          <div className="meta" style={{ marginTop: 10 }}>By plan: Plus trials convert at 23%, Connect at 18%. By channel: CII events 34%, MyCII 27%, LinkedIn 19%, Google 11%.</div>
        </motion.div>
      </div>

      <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none', marginBottom: 12, overflowX: 'auto' }}>
        <div className="h3">Weekly trial cohorts</div>
        <div className="meta" style={{ marginBottom: 10 }}>Share of each week's trials still active, then paid by week 4</div>
        <div style={{ display: 'grid', gridTemplateColumns: '80px 70px repeat(5, minmax(64px,1fr))', gap: 4, minWidth: 560, fontSize: 12.5 }}>
          {['Week of', 'Trials', 'Start', 'Week 1', 'Week 2', 'Week 3', 'Paid by week 4'].map(h => <span key={h} className="meta" style={{ fontSize: 10.5, padding: '0 4px' }}>{h}</span>)}
          {COHORTS.map(([w, n, r]) => (
            <div key={w} style={{ display: 'contents' }}>
              <span style={{ padding: '7px 4px' }}>{w}</span><span className="meta" style={{ padding: '7px 4px' }}>{n}</span>
              {r.map((v, k) => <span key={k} style={{ padding: '7px 4px', borderRadius: 6, textAlign: 'center', background: v ? `rgba(11,61,145,${k === 4 ? 0.35 + v / 60 : v / 130})` : '#f7f7f5', color: v && (k === 4 || v > 60) ? '#fff' : v ? 'var(--ink)' : 'var(--mute)', fontWeight: k === 4 ? 600 : 400 }}>{v ? v + '%' : '·'}</span>)}
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={rise} style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px' }}><div className="h3">Trials ending in the next 7 days</div><div className="meta">Likelihood to pay comes from how much and how they used the trial</div></div>
          <SearchBox v={q} set={setQ} ph="Search member or company" />
        </div>
        <Table cols={[['Member', 'minmax(0,1.4fr)'], ['Trial', '76px'], ['Ends in', '84px'], ['Questions', '70px'], ['Likely to pay', 'minmax(0,1fr)'], ['', '250px']]}>
          {shown.map(t => (
            <Row key={t.n} cols={cols} hi={!!t.note}>
              <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{t.n}</span><span className="meta ell" style={{ display: 'block' }}>{t.c} · via {t.via}</span></span>
              <span className="muted">{t.plan}</span>
              <span className="meta" style={{ color: t.left <= 2 ? '#d71f26' : undefined }}><Clock size={11} style={{ verticalAlign: -1 }} /> {t.left} day{t.left > 1 ? 's' : ''}</span>
              <span className="meta">{t.q}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, height: 6, borderRadius: 3, background: '#f3f2ef', maxWidth: 90 }}><span style={{ display: 'block', height: '100%', width: t.score + '%', borderRadius: 3, background: t.score > 60 ? '#15803d' : t.score > 30 ? '#f59e0b' : '#d71f26' }} /></span>
                <span className="meta">{t.score > 60 ? 'High' : t.score > 30 ? 'Medium' : 'Low'}</span>
              </span>
              {t.note ? <span className="chip green" style={{ height: 24, fontSize: 12, justifySelf: 'start' }}>{t.note}</span> : (
                <span style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn ghost sm" onClick={() => act(t.n, 'Trial extended 7 days', x => ({ ...x, left: x.left + 7 }))}>+7 days</button>
                  <button className="btn ghost sm" onClick={() => setOffer(t)}><Gift size={12} /> Offer</button>
                  <button className="btn ghost sm" onClick={() => act(t.n, t.score < 30 ? 'Onboarding call booked' : 'Reminder sent')}>{t.score < 30 ? 'Call' : <><Send size={12} /> Remind</>}</button>
                </span>
              )}
            </Row>
          ))}
        </Table>
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', alignItems: 'start' }}>
        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Automatic nudges</div>
          <div className="meta" style={{ marginBottom: 6 }}>Sent once per member, never more than one a day. Effect is measured against a 10% holdout.</div>
          {rules.map(r => (
            <div key={r.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 0', borderTop: '1px solid var(--line-2)', opacity: r.on ? 1 : 0.6 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{r.t}</div>
                <div className="muted" style={{ fontSize: 12.5 }}><ArrowRight size={11} style={{ verticalAlign: -1 }} /> {r.a}</div>
                <div className="meta" style={{ fontSize: 10.5, marginTop: 2 }}>{r.ch.includes('Email') && <Mail size={10} />} {r.ch.includes('WhatsApp') && <Smartphone size={10} />} {r.ch.includes('app') && <MessageSquare size={10} />} {r.ch}</div>
              </div>
              <span className="meta" style={{ width: 84, textAlign: 'right', color: r.conv.startsWith('+') || r.conv.startsWith('rec') ? 'var(--green)' : undefined }}>{r.conv}</span>
              <Toggle on={r.on} label={r.t} onChange={v => { setRules(x => x.map(y => (y.id === r.id ? { ...y, on: v } : y))); say(`${r.t}: ${v ? 'on' : 'off'}`) }} />
            </div>
          ))}
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Trial settings</div>
          <div className="meta" style={{ marginBottom: 12 }}>Applies to new trials from today</div>
          <Field l={<span>Trial length <span className="meta">{len} days</span></span>}><input type="range" min={7} max={30} step={7} value={len} onChange={e => setLen(+e.target.value)} style={{ accentColor: '#0b3d91' }} /></Field>
          <div style={{ fontSize: 12.5, fontWeight: 500, margin: '14px 0 8px' }}>When a trial ends without payment</div>
          {([['free', 'Move to Free', 'Keeps CII AI with daily limits, advisors locked. Most come back to pay later (9% in 60 days).'], ['grace', '3-day grace, then Free', 'Full access for 3 more days with a banner to pay.'], ['pause', 'Pause access', 'Read-only chats until they pay. Highest pressure, highest churn.']] as const).map(([k, l, d]) => (
            <button key={k} onClick={() => { setAfter(k); say('After trial: ' + l) }} style={{ display: 'flex', gap: 10, width: '100%', textAlign: 'left', padding: 10, borderRadius: 12, marginBottom: 6, border: '1px solid ' + (after === k ? '#0b3d91' : 'var(--line)'), background: after === k ? '#f3f7ff' : '#fff' }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, border: '1.5px solid ' + (after === k ? '#0b3d91' : '#c4c4c8'), display: 'grid', placeItems: 'center', flex: 'none', marginTop: 2 }}>{after === k && <motion.span layoutId="aft" transition={spring} style={{ width: 8, height: 8, borderRadius: 4, background: '#0b3d91' }} />}</span>
              <span><span style={{ display: 'block', fontSize: 13, fontWeight: 500 }}>{l}</span><span className="muted" style={{ fontSize: 12 }}>{d}</span></span>
            </button>
          ))}
        </motion.div>
      </div>

      <Modal open={!!offer} onClose={() => setOffer(null)} w={480}>
        {offer && <Offer t={offer} done={(note) => { act(offer.n, note); setOffer(null) }} />}
      </Modal>
      {toast}
    </motion.div>
  )
}

function Offer({ t, done }: { t: T; done: (note: string) => void }) {
  const [off, setOff] = useState(15)
  const [days, setDays] = useState(7)
  const price = t.plan === 'Plus' ? 7500 : 22000
  return (
    <div>
      <div className="h2" style={{ marginBottom: 4 }}>Send an offer</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 16 }}>{t.n}, {t.c}. {t.plan} yearly is ₹{price.toLocaleString('en-IN')}.</div>
      <div style={{ display: 'grid', gap: 12 }}>
        <Field l={<span>Discount on the first year <span className="meta">{off}%</span></span>}><input type="range" min={0} max={30} step={5} value={off} onChange={e => setOff(+e.target.value)} style={{ accentColor: '#0b3d91' }} /></Field>
        <Field l="Valid for"><select className="adm-in" value={days} onChange={e => setDays(+e.target.value)}>{[3, 7, 14].map(d => <option key={d} value={d}>{d} days</option>)}</select></Field>
        <div className="card" style={{ boxShadow: 'none', padding: 14, background: '#fafaf9', fontSize: 13 }}>
          <div className="meta" style={{ marginBottom: 4 }}>They will see</div>
          “Your {t.plan} trial ends in {t.left} day{t.left > 1 ? 's' : ''}. Keep everything for <b>₹{Math.round(price * (1 - off / 100)).toLocaleString('en-IN')}</b> for the first year{off ? ` (${off}% off)` : ''}. Offer ends in {days} days.”
        </div>
        <button className="btn primary" onClick={() => done(off ? `${off}% offer sent` : 'Reminder sent')}><Send size={13} /> Send by email and WhatsApp</button>
      </div>
    </div>
  )
}
