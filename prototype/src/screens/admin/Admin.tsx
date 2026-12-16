import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { LayoutDashboard, Activity, Cpu, Database, Plug, Gem, Users, ShieldCheck, ArrowLeft, Search, AlertTriangle, ArrowRight, Check, Clock, Menu, X, BarChart3, MessageSquareHeart, ScrollText, TrendingUp, Clapperboard, FileText, FileCheck2 } from 'lucide-react'
import type { Route } from '../../App'
import { ease, spring, stagger, rise } from '../../ui/kit'
import { readBots, saveBots, type CustomBot } from '../../ui/BotBuilder'
import { Head, Kpi, Dot, Bars, Spark, Pill } from './ui'
import { SOURCES, APIS, SERVICES } from './data'
import Platform, { Models } from './Platform'
import Sources from './Sources'
import Integrations from './Integrations'
import Revenue from './Revenue'
import Members from './Members'
import Usage from './Usage'
import Feedback from './Feedback'
import Prompts from './Prompts'
import Conversion from './Conversion'
import Insights from './Insights'
import Pages from './Pages'
import Consent from './Consent'

export type Tab = 'usage' | 'feedback' | 'prompts' | 'conversion' | 'insights' | 'pages' | 'consent' | 'overview' | 'platform' | 'models' | 'sources' | 'apis' | 'plans' | 'members' | 'review'
const TABS: { id: Tab; l: string; I: typeof Gem; g?: string }[] = [
  { id: 'overview', l: 'Overview', I: LayoutDashboard },
  { id: 'platform', l: 'Health and uptime', I: Activity, g: 'Platform' },
  { id: 'models', l: 'Models and routing', I: Cpu },
  { id: 'prompts', l: 'Prompts', I: ScrollText },
  { id: 'sources', l: 'Data sources', I: Database, g: 'Data' },
  { id: 'apis', l: 'Integrations', I: Plug },
  { id: 'plans', l: 'Plans and revenue', I: Gem, g: 'Business' },
  { id: 'members', l: 'Members and teams', I: Users },
  { id: 'usage', l: 'Usage analytics', I: BarChart3, g: 'Insights' },
  { id: 'conversion', l: 'Trial to paid', I: TrendingUp },
  { id: 'feedback', l: 'Feedback', I: MessageSquareHeart },
  { id: 'insights', l: 'Insights videos', I: Clapperboard, g: 'Content' },
  { id: 'pages', l: 'Web pages', I: FileText },
  { id: 'review', l: 'Bot and answer review', I: ShieldCheck, g: 'Trust' },
  { id: 'consent', l: 'Consent', I: FileCheck2 },
]
const readTab = (): Tab => { const t = location.hash.split('/')[1] as Tab; return TABS.some(x => x.id === t) ? t : 'overview' }

export default function Admin({ go }: { go: (r: Route) => void }) {
  const [tab, setTab] = useState<Tab>(readTab)
  const [range, setRange] = useState('30 days')
  const [menu, setMenu] = useState(false)
  useEffect(() => { const on = () => setTab(readTab()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  const open = (t: Tab) => { location.hash = 'control/' + t; setTab(t); setMenu(false); document.querySelector('.adm-main')?.scrollTo({ top: 0 }) }
  const badge: Partial<Record<Tab, [number, boolean]>> = {
    sources: [SOURCES.filter(s => s.h === 'down' || s.h === 'warn').length, true],
    apis: [APIS.filter(a => a.h === 'warn' || a.h === 'down').length, false],
    feedback: [3, false],
    insights: [1, true],
    review: [readBots().filter(b => b.status === 'pending').length + 2 + 3, false],
  }
  return (
    <div className="adm-shell">
      <aside className={'adm-side' + (menu ? ' open' : '')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 12px' }}>
          <span className="brand-mark">CII</span>
          <span style={{ lineHeight: 1.15, flex: 1 }}><span style={{ display: 'block', color: '#fff', fontWeight: 500 }}>CII AI Admin</span><span style={{ fontSize: 11.5, color: '#7d8bab' }}>Control room</span></span>
          <button className="icon-btn m-only" aria-label="Close menu" onClick={() => setMenu(false)} style={{ color: '#fff' }}><X size={18} /></button>
        </div>
        {TABS.map(t => (
          <div key={t.id}>
            {t.g && <div className="s-label">{t.g}</div>}
            <button className={'adm-nav' + (tab === t.id ? ' on' : '')} onClick={() => open(t.id)}>
              {tab === t.id && <motion.span layoutId="adm-pill" className="pill" transition={spring} />}
              <t.I size={16} strokeWidth={1.8} /><span>{t.l}</span>
              {badge[t.id]?.[0] ? <span className={'n' + (badge[t.id]![1] ? ' red' : '')}>{badge[t.id]![0]}</span> : null}
            </button>
          </div>
        ))}
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,.05)' }}>
            <span className="avatar" style={{ background: '#28406b', color: '#fff', fontSize: 11 }}>AR</span>
            <span style={{ lineHeight: 1.25, fontSize: 12.5 }}><span style={{ display: 'block', color: '#fff' }}>Ananya Rao</span><span style={{ color: '#7d8bab' }}>Admin · all pages</span></span>
          </div>
          <button className="adm-nav" onClick={() => go('today')}><ArrowLeft size={16} /> Back to CII AI</button>
        </div>
      </aside>

      <AnimatePresence>{menu && <motion.div className="side-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />}</AnimatePresence>
      <main className="adm-main">
        <div className="adm-top">
          <button className="icon-btn m-only" aria-label="Open admin menu" onClick={() => setMenu(true)} style={{ marginLeft: -8 }}><Menu size={20} /></button>
          <span className="muted d-only" style={{ fontSize: 13 }}>Admin</span><span className="muted d-only">/</span>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{TABS.find(t => t.id === tab)!.l}</span>
          <span className="chip line d-only" style={{ height: 24, fontSize: 11, marginLeft: 8 }}><Dot h="ok" pulse /> Production · Mumbai</span>
          <span className="chip amber" style={{ height: 24, fontSize: 11 }}>Sample data</span>
          <span style={{ flex: 1 }} />
          <div className="d-only" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 34, width: 240 }}>
            <Search size={14} color="var(--mute)" /><input placeholder="Search members, sources, bots" style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent' }} />
          </div>
          <div className="seg adm-range">
            {['7 days', '30 days', '90 days'].map(r => (
              <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{range === r && <motion.span layoutId="adm-range" className="seg-pill" transition={spring} />}{r}</button>
            ))}
          </div>
        </div>
        <div className="adm-page">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease }}>
              {tab === 'overview' && <Overview open={open} />}
              {tab === 'platform' && <Platform />}
              {tab === 'models' && <Models />}
              {tab === 'sources' && <Sources />}
              {tab === 'apis' && <Integrations />}
              {tab === 'plans' && <Revenue />}
              {tab === 'members' && <Members />}
              {tab === 'review' && <Review />}
              {tab === 'usage' && <Usage />}
              {tab === 'feedback' && <Feedback />}
              {tab === 'prompts' && <Prompts />}
              {tab === 'conversion' && <Conversion />}
              {tab === 'insights' && <Insights />}
              {tab === 'pages' && <Pages />}
              {tab === 'consent' && <Consent />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

function Overview({ open }: { open: (t: Tab) => void }) {
  const failing = SOURCES.find(s => s.h === 'down')!
  const alerts: [string, string, Tab, 'down' | 'warn'][] = [
    [`${failing.name} has failed 3 runs in a row`, 'Page layout changed. No new notifications are being read.', 'sources', 'down'],
    ['MyCII API is slow (p95 4.1 s)', 'Tenders are 52 minutes behind. Answers use cached member data.', 'apis', 'warn'],
    ['WhatsApp access token expires in 9 days', 'Renew it before 24 Dec or WhatsApp replies stop.', 'apis', 'warn'],
    ['Northstar Castings membership has lapsed', 'Membership directory says unpaid. 8 seats are paused.', 'members', 'warn'],
    [`${readBots().filter(b => b.status === 'pending').length + 2} community bots and 3 flagged answers to review`, 'Members built bots and flagged answers.', 'review', 'warn'],
  ]
  const days = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15']
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Overview" t="Good evening, Ananya" d="Everything CII runs on CII AI: the platform, the data it reads, members and money." />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Companies onboarded" v={146} d="+12 this month" spark={[96, 104, 110, 118, 126, 133, 140, 146]} />
        <Kpi l="Members invited / joined" v={2318} d="1,904 joined · 82%" />
        <Kpi l="Paid users" v={1160} d="+9.4% this month" spark={[820, 870, 910, 960, 1010, 1060, 1110, 1160]} />
        <Kpi l="Weekly active members" v={1284} d="+18% week on week" />
        <Kpi l="Chats this week" v={9412} d="7.3 per active member" />
        <Kpi l="Tokens used this month" v={41.6} dec={1} s=" Cr" d="of 92 Cr allocated · 45%" tone="var(--mute)" />
        <Kpi l="Answer accuracy (sampled)" v={91} s="%" d="+6 pts since November" />
        <Kpi l="Cancelled in 30 days" v={23} d="2.0% of paid · see why" tone="var(--amber)" />
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)', alignItems: 'start' }}>
        <motion.div variants={rise} className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
          <div style={{ padding: '16px 18px 8px', display: 'flex', alignItems: 'center' }}>
            <div style={{ flex: 1 }}><div className="h3">Needs attention</div><div className="meta">Sorted by impact on members</div></div>
            <span className="chip" style={{ background: '#fdecec', color: '#d71f26', height: 24 }}>{alerts.length} open</span>
          </div>
          {alerts.map(([t, d, to, h], i) => (
            <motion.button key={t} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05 }} onClick={() => open(to)} className="adm-row click" style={{ gridTemplateColumns: '18px minmax(0,1fr) 16px', width: '100%', textAlign: 'left' }}>
              <AlertTriangle size={15} color={h === 'down' ? '#d71f26' : '#b45309'} />
              <span><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{t}</span><span className="muted" style={{ fontSize: 12 }}>{d}</span></span>
              <ArrowRight size={14} color="var(--mute)" />
            </motion.button>
          ))}
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ flex: 1 }}><div className="h3">Systems</div><div className="meta">Live status of each part of CII AI</div></div>
            <button className="btn ghost sm" onClick={() => open('platform')}>Details</button>
          </div>
          {SERVICES.map(s => (
            <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderTop: '1px solid var(--line-2)', fontSize: 13 }}>
              <Dot h={s.h} pulse={s.h !== 'ok'} /><span style={{ flex: 1 }}>{s.n}</span><span className="meta">{s.up}%</span>
            </div>
          ))}
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Chats per day</div>
          <div className="meta" style={{ marginBottom: 14 }}>Questions asked across web, app, WhatsApp and email</div>
          <Bars data={[980, 1040, 1120, 760, 690, 1210, 1290, 1330, 1280, 1350, 840, 760, 1390, 1460]} labels={days} fmt={v => (v / 1000).toFixed(1) + 'k'} h={150} />
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Where questions come from</div>
          <div className="meta" style={{ marginBottom: 14 }}>Share of chats this month</div>
          {[['Web app', 54], ['WhatsApp', 21], ['Mobile app', 13], ['Email ask@ciiai.in', 7], ['Telegram', 3], ['Browser extension', 2]].map(([l, v], i) => (
            <div key={l} style={{ display: 'grid', gridTemplateColumns: '130px minmax(0,1fr) 36px', gap: 10, alignItems: 'center', fontSize: 13, padding: '5px 0' }}>
              <span>{l}</span>
              <span style={{ height: 8, background: 'var(--sunk)', borderRadius: 4, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: (v as number) + '%' }} transition={{ delay: 0.2 + i * 0.05, duration: 0.7, ease }} style={{ display: 'block', height: '100%', background: 'var(--cii)', borderRadius: 4 }} /></span>
              <span className="meta" style={{ textAlign: 'right' }}>{v}%</span>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
            <span className="meta" style={{ flex: 1 }}>Median answer time</span><Spark data={[14, 12, 9.5, 8, 6.2, 5.1, 4.4, 3.8]} w={90} h={22} color="#15803d" /><b style={{ fontWeight: 500 }}>3.8 s</b><span className="meta">was 14 s</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

/* Community bots wait here until CII approves them, plus answers members or the evaluator flagged. */
function Review() {
  const seed: CustomBot[] = [
    { id: 'q1', name: 'GeM Seller Onboarding', goal: 'Gets an MSME listed and bidding on GeM in a week.', style: 'Step-by-step guide', inputs: ['PDF'], share: 'community', hue: '#f29900', status: 'pending', by: 'A member in Pune' },
    { id: 'q2', name: 'Textile Export Pricing', goal: 'Works out landed price and margin for garment exports to the EU and UK.', style: 'Quick answers', inputs: ['PDF', 'Word'], share: 'community', hue: '#7b4bc4', status: 'pending', by: 'CII Textiles Council' },
  ]
  const [items, setItems] = useState<(CustomBot & { verdict?: 'members' | 'public' | 'no' })[]>(() => [...readBots().filter(b => b.status === 'pending'), ...seed])
  const [flags, setFlags] = useState([
    { t: 'Answer cited a 2024 tariff rate', d: 'Policy · 2 thumbs down · newer DGFT notice exists', fix: 'Marked old notice as superseded', done: false },
    { t: 'Intro sent to an inactive contact', d: 'Connect · bounced · member left in October', fix: 'Contact hidden from Network', done: false },
    { t: 'Political name in an event summary', d: 'Masking · Intelscribe session, 11 Dec', fix: 'Masked and re-indexed', done: false },
  ])
  const decide = (id: string, v: 'members' | 'public' | 'no') => {
    setItems(x => x.map(b => (b.id === id ? { ...b, verdict: v } : b)))
    if (v !== 'no') saveBots(readBots().map(b => (b.id === id ? { ...b, status: 'approved' } : b)))
  }
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Trust" t="Bot and answer review" d="Nothing a member builds reaches others until CII approves it. Flagged answers come here too." />
      <motion.div variants={rise} className="card card-pad" style={{ marginBottom: 16, boxShadow: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{ flex: 1 }}><div className="h3">Community bots waiting for review</div><div className="meta">Approve for members, or feature them publicly in the Library.</div></div>
          <span className="chip amber">{items.filter(b => !b.verdict).length} pending</span>
        </div>
        {items.map((b, i) => (
          <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', padding: '12px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
            <span style={{ width: 36, height: 36, borderRadius: '46% 54% 50% 50% / 52% 48% 52% 48%', background: b.hue, position: 'relative', flex: 'none' }}>{[0.34, 0.6].map((x, k) => <span key={k} style={{ position: 'absolute', left: `${x * 100}%`, top: '36%', width: 3.5, height: 5.5, borderRadius: 3, background: '#fff' }} />)}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500 }}>{b.name} <span className="muted" style={{ fontWeight: 400, fontSize: 12.5 }}>· by {b.by} · {b.style}</span></div>
              <div className="muted" style={{ fontSize: 12.5 }}>{b.goal} Accepts: {b.inputs.join(', ')}.</div>
            </div>
            {b.verdict ? (
              <span className={'chip ' + (b.verdict === 'no' ? 'line' : 'green')}>{b.verdict === 'no' ? 'Sent back with notes' : b.verdict === 'public' ? <><Check size={12} /> Approved and featured</> : <><Check size={12} /> Approved for members</>}</span>
            ) : (
              <div className="rv-act" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button className="btn ghost sm" onClick={() => decide(b.id, 'no')}>Send back</button>
                <button className="btn ghost sm" onClick={() => decide(b.id, 'members')}>Approve for members</button>
                <button className="btn primary sm" onClick={() => decide(b.id, 'public')}>Approve and feature</button>
              </div>
            )}
          </div>
        ))}
      </motion.div>
      <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
        <div className="h3">Flagged answers</div>
        <div className="meta" style={{ marginBottom: 8 }}>From member thumbs-down and the hourly quality check</div>
        {flags.map((f, i) => (
          <div key={f.t} style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: '1px solid var(--line-2)', alignItems: 'center' }}>
            {f.done ? <Check size={15} color="var(--green)" /> : <Clock size={15} color="var(--amber)" />}
            <div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 500 }}>{f.t}</div><div className="meta">{f.done ? f.fix : f.d}</div></div>
            {f.done ? <Pill h="ok" label="Fixed" /> : <button className="btn ghost sm" onClick={() => setFlags(x => x.map((y, k) => (k === i ? { ...y, done: true } : y)))}>Fix</button>}
          </div>
        ))}
      </motion.div>
    </motion.div>
  )
}
