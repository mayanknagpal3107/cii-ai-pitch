import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Play, MessageCircle, Sparkles, Mic, Bookmark, LayoutGrid } from 'lucide-react'
import { NumberRoll, rise, stagger, Magnetic, spring } from '../ui/kit'
import { ADVISORS, AdvisorIcon, type AdvisorId } from '../ui/advisors'
import { MEMBERS, CompanyMark } from './ReadyMap'
import KnowledgeGraph, { GROUP_TINT, type KNode } from '../ui/KnowledgeGraph'
import Orb, { type OrbMood, MOOD_LABEL } from '../ui/Orb'
import { WIDGETS, readBoard, MVP_WIDGETS } from '../ui/widgets'
import { Verified } from './Ask'
import { person, ConnectReasons, ProfileSheet } from '../ui/MemberProfile'
import type { Route } from '../App'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import AskDock from '../ui/AskBar'
import { VoiceSheet, type VoiceLine } from '../ui/Voice'
import { X, Plus, Check, Smartphone, Puzzle, Mail, Plug } from 'lucide-react'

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
    <motion.div variants={rise} className="card stack-m" style={{ marginTop: 14, padding: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 240px', overflow: 'hidden' }}>
      <div className="brain-l" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8, borderRight: '1px solid var(--line-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px 10px', flexWrap: 'wrap' }}>
          <span className="h3">Your CII brain</span>
          <span className="chip line" style={{ height: 22, fontSize: 11 }}><span className="dot live" style={{ width: 6, height: 6 }} /> Ever evolving</span>
          <span className="meta" style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>{nodes.length} signals · updated just now</span>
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
  const [interview, setInterview] = useState(false)
  const [tuned, setTuned] = useState<string[]>([])
  const [intro, setIntro] = useState<string[]>([])
  const [board] = useState<string[]>(readBoard)
  const [gone, setGone] = useState<string[]>([])
  const [reqs, setReqs] = useState<Record<string, 'yes' | 'no'>>({})
  const [openP, setOpenP] = useState<string | null>(null)
  const openM = MEMBERS.find(m => m.name === openP)
  const isReq = REQUESTS.some(r => r.name === openP)
  const widget = (id: string) => WIDGETS.find(w => w.id === id)
  const dismiss = (id: string) => setGone(g => [...g, id])
  const mine = board.map(widget).filter(Boolean) as typeof WIDGETS

  const posts: { id: string; who: AdvisorId; kind: string; t: string; why: string; body: React.ReactNode; acts?: React.ReactNode }[] = [
    { id: 'requests', who: 'setu', kind: 'Connection requests', t: '1h', why: 'Members who asked to connect with you', body: (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {REQUESTS.map((r, i) => {
          const st = reqs[r.name]
          return (
            <div key={r.name} className="req-row" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', borderTop: i ? '1px solid var(--line-2)' : 0 }}>
              <CompanyMark co={r.co} size={44} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><b style={{ fontWeight: 500 }}>{r.name}</b><Verified v /></div>
                <div className="muted" style={{ fontSize: 12.5 }}>{r.title} · {r.co} · {r.at}</div>
                <div style={{ fontSize: 13.5, marginTop: 6, color: 'var(--ink-2)' }}>"{r.msg}"</div>
                <ConnectReasons p={person(r)} compact />
                <button className="s-more" style={{ padding: 0, marginTop: 6, color: 'var(--cii)', fontSize: 12.5 }} onClick={() => setOpenP(r.name)}>View full profile</button>
              </div>
              {st ? <span className="meta" style={{ fontSize: 10.5, display: 'flex', gap: 5, alignItems: 'center', paddingTop: 4 }}>{st === 'yes' ? <><Check size={11} /> Connected · email shared</> : 'Declined'}</span> : (
                <div style={{ display: 'flex', gap: 6, flex: 'none' }}>
                  <button className="btn ghost sm" onClick={() => setReqs(x => ({ ...x, [r.name]: 'no' }))}>Decline</button>
                  <button className="btn primary sm" onClick={() => setReqs(x => ({ ...x, [r.name]: 'yes' }))}>Accept</button>
                </div>)}
            </div>
          )
        })}
      </div>), acts: <span className="muted" style={{ fontSize: 12.5 }}>Their email stays hidden until you accept. Accepting shares yours.</span> },
    { id: 'policy', who: 'niti', kind: 'Policy', t: '2h', why: 'You make HS 7307.91 flanges', body: (
      <>
        <div className="h2" style={{ fontSize: 22, lineHeight: 1.2 }}>New BIS Quality Control Order covers forged steel flanges from 1 March 2027.</div>
        <p className="sub" style={{ margin: '8px 0 0' }}>Your flanges and forgings need BIS certification before dispatch. Lead time is 10 to 14 weeks, so the safe start date is <b style={{ color: 'var(--ink)' }}>this week</b>.</p>
      </>), acts: <><Magnetic><button className="btn primary sm" onClick={() => go('ask')}><Sparkles size={13} /> Make me a compliance plan</button></Magnetic><button className="btn ghost sm">Read the 2-page summary</button></> },
    { id: 'tender', who: 'nivida', kind: 'Tender', t: '4h', why: '91% match with your products', body: (
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontWeight: 500, fontSize: 16.5 }}>NHAI · Forged bridge bearings, Package 4</div>
          <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>Est. value ₹<NumberRoll to={1.8} decimals={1} /> Cr · EMD ₹3.6 L · closes in</div>
        </div>
        <Countdown />
      </div>), acts: <><button className="btn primary sm">Start my bid</button><button className="btn ghost sm">View tender <ArrowUpRight size={13} /></button></> },
    { id: 'people', who: 'setu', kind: 'People to meet', t: '5h', why: 'They buy or supply what you make', body: (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {MEMBERS.slice(0, 3).map((m, i) => (
          <div key={m.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', borderTop: i ? '1px solid var(--line-2)' : 0 }}>
            <CompanyMark co={m.co} size={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><b style={{ fontWeight: 500 }}>{m.name}</b><Verified v /></div>
              <div className="muted" style={{ fontSize: 12.5 }}>{m.title} · {m.co} · {m.at}</div>
              <ConnectReasons p={person(m)} />
              <button className="s-more" style={{ padding: 0, marginTop: 6, color: 'var(--cii)', fontSize: 12.5 }} onClick={() => setOpenP(m.name)}>View full profile</button>
            </div>
            <button className={'btn sm ' + (intro.includes(m.name) ? 'ghost' : 'primary')} style={{ flex: 'none' }} onClick={() => setIntro(x => (x.includes(m.name) ? x : [...x, m.name]))}>{intro.includes(m.name) ? <><Check size={12} /> Request sent</> : 'Connect'}</button>
          </div>
        ))}
      </div>) },
    { id: 'insight', who: 'cii', kind: 'CII Insights', t: '8h', why: 'New videos on your HS codes and markets', body: (
      <div className="ins-row">
        {INSIGHTS.map(v => (
          <button key={v.id} className="ins-card" onClick={() => go('ask')}>
            <span className="ins-img"><img src={'../img/p-' + v.im + '.jpg'} alt="" loading="lazy" /><span className="ins-play"><Play size={12} fill="#fff" color="#fff" /></span><span className="ins-dur">{v.d}</span></span>
            <span className="meta" style={{ fontSize: 10, display: 'block', marginTop: 8 }}>{v.k}</span>
            <span style={{ display: 'block', fontWeight: 500, fontSize: 13.5, lineHeight: 1.3, marginTop: 2 }}>{v.t}</span>
          </button>
        ))}
      </div>), acts: <span className="muted" style={{ fontSize: 12.5 }}>Two-minute videos from CII Insights, on the current CII AI platform</span> },
    { id: 'event', who: 'cii', kind: 'Event', t: 'Yesterday', why: '3 of your target buyers are speaking', body: (
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <div style={{ border: '1px solid var(--line)', borderRadius: 12, width: 54, textAlign: 'center', overflow: 'hidden', flex: 'none' }}>
          <div style={{ background: 'var(--red)', color: '#fff', fontSize: 10.5, fontWeight: 600, padding: '2px 0' }}>JAN</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 500, padding: '2px 0 4px' }}>22</div>
        </div>
        <div><div style={{ fontWeight: 500, fontSize: 16 }}>CII Northern Region MSME Export Conclave</div><div className="muted" style={{ fontSize: 13 }}>Faridabad · 10 AM to 5 PM</div></div>
      </div>), acts: <button className="btn ghost sm">Register in one tap</button> },
  ]
  if (intro.length) posts[3].acts = <span className="muted" style={{ fontSize: 12.5 }}>Network is drafting {intro.length === 1 ? 'the intro' : intro.length + ' intros'} for you to approve. <button className="s-more" style={{ padding: 0, color: 'var(--cii)' }} onClick={() => go('connect')}>See drafts</button></span>
  // widgets from the board slot in between posts, like cards in a feed
  const feed: React.ReactNode[] = []
  const ws = mine.filter(w => w.C && MVP_WIDGETS.includes(w.id) && !['people', 'tenders', 'insights'].includes(w.id))
  posts.filter(p => !gone.includes(p.id)).forEach((p, i) => {
    feed.push(<Post key={p.id} {...p} onHide={() => dismiss(p.id)} go={go} />)
    const w = ws[i]
    if (w && !gone.includes('w-' + w.id)) feed.push(
      <motion.div key={'w-' + w.id} variants={rise} className="card" style={{ padding: 20, boxShadow: 'none' }}>
        <div className="meta" style={{ fontSize: 10.5, marginBottom: 10, display: 'flex', gap: 6 }}><LayoutGrid size={11} /> Your widget · {w.name}<button style={{ marginLeft: 'auto', color: 'var(--mute)' }} onClick={() => dismiss('w-' + w.id)}>Hide</button></div>
        {w.C && <w.C />}
      </motion.div>)
  })

  return (
    <div className="page feed-page">
      <motion.div variants={stagger} initial="hidden" animate="show" className="feed-grid">
        <div className="feed-col" data-tour="feed">
          <motion.div variants={rise} className="greet" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22 }}>
            <OrbMoment go={go} />
            <div style={{ flex: 1 }}>
              <div className="meta" style={{ marginBottom: 6 }}>Monday, 14 December · Faridabad</div>
              <h1 className="h1" style={{ fontSize: 34 }}><span className="gtext">Good morning, Rakesh.</span></h1>
              <div className="muted" style={{ marginTop: 4 }}>Three things need you today. Here is your feed.</div>
            </div>
          </motion.div>

          <AskDock go={go} />

          <motion.div variants={rise} className="home-strip">
            <div className="card" style={{ padding: 16, boxShadow: 'none', background: 'linear-gradient(135deg,#eef3fd,#f6effd)', border: 'none', display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>Make it yours</div><div className="muted" style={{ fontSize: 12.5 }}>Two minutes with CII AI sharpens your feed.</div></div>
              <button className="btn primary sm" onClick={() => setInterview(true)} style={{ borderRadius: 999, background: 'linear-gradient(90deg,#0b3d91,#3b6cf6,#d71f26)', border: 'none', flex: 'none' }}><Mic size={13} /> Interview me</button>
            </div>
            <div className="card" style={{ padding: '12px 16px', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>Your connections</div><div className="muted" style={{ fontSize: 12 }}>{CONNECT_STATS.left} requests left this month</div></div>
              {[['Sent', CONNECT_STATS.sent], ['Received', CONNECT_STATS.received], ['Replied', CONNECT_STATS.replied]].map(([l, n]) => (
                <div key={l} style={{ textAlign: 'center', minWidth: 44 }}><div style={{ fontFamily: 'var(--display)', fontSize: 20, lineHeight: 1.1 }}>{n}</div><div className="meta" style={{ fontSize: 10 }}>{l}</div></div>
              ))}
            </div>
            <div className="card" style={{ gridColumn: '1 / -1', padding: '14px 16px', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 260px' }}><div style={{ fontWeight: 500 }}>Take CII AI wherever you are</div><div className="muted" style={{ fontSize: 12.5 }}>The app, WhatsApp, the Chrome extension, email, and Claude or ChatGPT through the CII MCP Connector.</div></div>
              <div style={{ display: 'flex', gap: 6 }}>{[Smartphone, MessageCircle, Puzzle, Mail, Plug].map((I, i) => <span key={i} style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--sunk)', display: 'grid', placeItems: 'center', color: 'var(--cii)' }}><I size={14} /></span>)}</div>
              <button className="btn ghost sm" onClick={() => go('everywhere')}>See all ways in <ArrowUpRight size={12} /></button>
            </div>
          </motion.div>

          <AnimatePresence>{tuned.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: 16, marginBottom: 14, boxShadow: 'none', display: 'flex', gap: 12, alignItems: 'center', background: '#f4f7fc', borderColor: '#d9e3f5' }}>
              <Orb size={34} mood="happy" particles={480} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>I tuned your feed from our interview</div><div className="muted" style={{ fontSize: 12.5 }}>{tuned.join(' · ')}</div></div>
              <button className="icon-btn" aria-label="Dismiss" onClick={() => setTuned([])}><X size={15} /></button>
            </motion.div>
          )}</AnimatePresence>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{feed}</div>
          <motion.div variants={rise} className="card" style={{ padding: 16, boxShadow: 'none', marginTop: 14 }} data-tour="widgets">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}><span style={{ fontWeight: 500 }}>Your widgets</span><span className="muted" style={{ fontSize: 12.5, marginLeft: 8 }}>They show up in your feed</span><button className="s-more" style={{ marginLeft: 'auto', padding: 0 }} onClick={() => go('library')}>Library</button></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {mine.map(w => (
                <span key={w.id} className="chip line" style={{ height: 32, gap: 8, paddingLeft: 6 }}>
                  <span style={{ width: 22, height: 22, borderRadius: 7, background: w.hue + '1f', color: w.hue, display: 'grid', placeItems: 'center' }}><w.icon size={12} /></span>{w.name}{!MVP_WIDGETS.includes(w.id) && <span className="meta" style={{ fontSize: 9.5 }}>Later</span>}
                </span>
              ))}
              <button className="chip line" style={{ height: 32 }} onClick={() => go('library')}><Plus size={13} /> Add a widget</button>
            </div>
          </motion.div>
          <BrainCard />
          <div className="meta" style={{ marginTop: 18, textAlign: 'center' }}>You're all caught up · Sample member and data, for illustration.</div>
        </div>

      </motion.div>
      <ProfileSheet p={openM ? person(openM) : null} onClose={() => setOpenP(null)} actions={openM && (isReq
        ? (reqs[openM.name] ? <span className="meta" style={{ fontSize: 11 }}>{reqs[openM.name] === 'yes' ? 'Connected · email shared' : 'Declined'}</span> : <>
          <button className="btn ghost sm" onClick={() => { setReqs(x => ({ ...x, [openM.name]: 'no' })); setOpenP(null) }}>Decline</button>
          <button className="btn primary sm" onClick={() => { setReqs(x => ({ ...x, [openM.name]: 'yes' })); setOpenP(null) }}>Accept and share my email</button></>)
        : <button className={'btn sm ' + (intro.includes(openM.name) ? 'ghost' : 'primary')} onClick={() => setIntro(x => (x.includes(openM.name) ? x : [...x, openM.name]))}>{intro.includes(openM.name) ? <><Check size={12} /> Request sent</> : 'Connect'}</button>)} />
      <AnimatePresence>{interview && <Interview onClose={() => setInterview(false)} onApplied={setTuned} />}</AnimatePresence>
    </div>
  )
}

const REQUESTS = [
  { ...MEMBERS[2], msg: 'We buy 400 flanges a month for a Chennai plant. Can you share your capacity for DN 50 to DN 150?' },
  { ...MEMBERS[4], msg: 'Saw you are starting CBAM work. Happy to share how we did ours for German buyers.' },
]
export const CONNECT_STATS = { sent: 6, received: 2, replied: 3, left: 14 }

const INSIGHTS = [
  { id: 'cbam', t: 'CBAM: Why Carbon Is Now Part of Your Export Price', k: 'Trade', d: '01:37', im: 'port' },
  { id: 'bis', t: "BIS Quality Control Orders: What's Changed for Your Business", k: 'Compliance', d: '01:21', im: 'qc' },
  { id: 'ustariff', t: 'US Tariffs on Indian Exports: What You Actually Pay Today', k: 'Trade', d: '02:13', im: 'forge' },
  { id: 'indiaeu', t: 'India-EU Trade Deal: Is Your Export Ready for Zero Duty?', k: 'Trade', d: '01:44', im: 'textile' },
  { id: 'delhi', t: 'Delhi Industrial Policy 2026: What It Means for Your Business', k: 'Policy', d: '01:21', im: 'owner' },
]

function Post({ who, kind, t, why, body, acts, onHide, go }: { id: string; who: AdvisorId; kind: string; t: string; why: string; body: React.ReactNode; acts?: React.ReactNode; onHide: () => void; go: (r: Route) => void }) {
  const a = ADVISORS.find(x => x.id === who)
  const [saved, setSaved] = useState(false)
  return (
    <motion.article variants={rise} layout exit={{ opacity: 0, height: 0 }} className="card" style={{ padding: 20, boxShadow: 'none' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <AdvisorIcon id={who} size={30} />
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontSize: 14 }}><b style={{ fontWeight: 500 }}>{a?.name || 'CII AI'}</b> <span className="muted">· {a && kind.startsWith(a.name.replace(/s$/, '')) ? '' : kind + ' · '}{t}</span></div>
          <div className="muted" style={{ fontSize: 12 }}>{why}</div>
        </div>
        <button className="icon-btn" style={{ marginLeft: 'auto', width: 30, height: 30 }} aria-label="Not relevant" onClick={onHide}><X size={15} /></button>
      </header>
      {body}
      <footer style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        {acts}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
          <button className="icon-btn" style={{ width: 32, height: 32 }} aria-label="Save" onClick={() => setSaved(v => !v)}><Bookmark size={15} fill={saved ? 'currentColor' : 'none'} /></button>
          <button className="icon-btn" style={{ width: 32, height: 32 }} aria-label="Ask about this" onClick={() => go('ask')}><MessageCircle size={15} /></button>
        </span>
      </footer>
    </motion.article>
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

/* "Interview me": CII AI asks a few quick questions and learns */
const QS = [
  { q: 'What would make this week a good week for you?', a: ['A new export order', 'Clearing BIS certification', 'Getting paid on time', 'Hiring 2 machinists'] },
  { q: 'When do you like to hear from me?', a: ['8 AM brief only', 'Only when something is urgent', 'Morning and evening'] },
  { q: 'How do you like answers?', a: ['Short, with next steps', 'Detailed, with sources', 'Voice note in Hindi'] },
]
const INTERVIEW: VoiceLine[] = [
  { who: 'ai', t: 'Two minutes, Rakesh, and I will tune your Home. What would make this a good week for you?' },
  { who: 'me', t: 'Honestly, a new export order. And clearing BIS before March.', act: 'Ranked export buyers and BIS steps higher' },
  { who: 'ai', t: 'When do you like to hear from me?' },
  { who: 'me', t: 'Eight in the morning is fine. Only call me out for urgent things.', act: 'Brief at 8 AM · urgent alerts only' },
  { who: 'ai', t: 'And how do you like answers?' },
  { who: 'me', t: 'Short, with next steps. Hindi voice notes when I am on the floor.', act: 'Short answers · Hindi voice notes on WhatsApp' },
  { who: 'ai', t: 'Done. Your feed now leads with buyers and BIS, and I will keep it short.' },
]
function Interview({ onClose, onApplied }: { onClose: () => void; onApplied: (a: string[]) => void }) {
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<string[]>([])
  const [voice, setVoice] = useState(false)
  const done = i >= QS.length
  const pick = (a: string) => { setAns(x => [...x, a]); setI(n => n + 1) }
  if (voice) return <VoiceSheet title="Interview with CII AI" script={INTERVIEW} onClose={() => setVoice(false)} onDone={() => { onApplied(['A new export order', 'Clearing BIS certification', '8 AM brief', 'Short, with next steps']); onClose() }} />
  return createPortal(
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
                <button className="btn primary" onClick={() => { onApplied(ans); onClose() }}>See my Home</button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                {QS[i].a.map(a => <button key={a} className="chip line" style={{ height: 38, padding: '0 16px', fontSize: 14 }} onClick={() => pick(a)}>{a}</button>)}
                <button className="chip line" style={{ height: 38, padding: '0 16px', fontSize: 14 }} onClick={() => setVoice(true)}><Mic size={13} /> Say it instead</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>,
    document.body
  )
}
