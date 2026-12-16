import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Users, Gavel, Lightbulb, CalendarDays, Receipt, Landmark, MapPin, Check, ArrowUpRight, FileCheck2, Calculator, Ship, Coins, LineChart, Wallet, Truck, BadgeIndianRupee, type LucideIcon } from 'lucide-react'
import { MEMBERS, TENDERS, CompanyMark } from '../screens/ReadyMap'
import { indiaPath, project } from './india'
import { spring } from './kit'
import { person, ProfileSheet } from './MemberProfile'

/* Widgets for the Home board. All data is sample data for the pitch. */

const Head = ({ I, t, sub, hue }: { I: LucideIcon; t: string; sub?: string; hue: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
    <span style={{ width: 30, height: 30, borderRadius: 10, background: hue + '1f', color: hue, display: 'grid', placeItems: 'center', flex: 'none' }}><I size={15} /></span>
    <span style={{ fontWeight: 500, fontSize: 15, flex: 1 }}>{t}</span>
    {sub && <span className="meta" style={{ fontSize: 10.5 }}>{sub}</span>}
  </div>
)

function People() {
  const [sent, setSent] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const om = MEMBERS.find(m => m.name === open)
  return (<>
    <Head I={Users} t="People to meet" sub="5 picked for you this week" hue="#4285f4" />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {MEMBERS.slice(0, 4).map(m => (
        <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CompanyMark co={m.co} size={34} />
          <button onClick={() => setOpen(m.name)} style={{ flex: 1, minWidth: 0, textAlign: 'left' }}><span style={{ display: 'block', fontSize: 13.5, fontWeight: 500 }}>{m.name}</span><span className="muted" style={{ display: 'block', fontSize: 12 }}>{m.title} · {m.co}</span><span style={{ display: 'block', fontSize: 12, color: 'var(--ink-2)', marginTop: 2 }}>{person(m).help[0]}</span></button>
          <button className={'chip' + (sent.includes(m.name) ? ' green' : ' line')} style={{ height: 26 }} onClick={() => setSent(s => [...s, m.name])}>{sent.includes(m.name) ? <><Check size={11} /> Sent</> : 'Intro'}</button>
        </div>
      ))}
    </div>
    <ProfileSheet p={om ? person(om) : null} onClose={() => setOpen(null)} actions={om && <button className={'btn sm ' + (sent.includes(om.name) ? 'ghost' : 'primary')} onClick={() => setSent(s => [...s, om.name])}>{sent.includes(om.name) ? <><Check size={12} /> Request sent</> : 'Connect'}</button>} />
  </>)
}

function Tenders() {
  const fit = [94, 88, 81]
  return (<>
    <Head I={Gavel} t="Tenders for you" sub="27 open" hue="#f29900" />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {TENDERS.map((t, i) => (
        <div key={t.org} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
          <span style={{ fontSize: 13.5, fontWeight: 500 }}>{t.what}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#188038' }}>{fit[i]}% fit</span>
          <span className="muted" style={{ fontSize: 12 }}>{t.org} · {t.val}</span>
          <span className="meta" style={{ fontSize: 10.5 }}>{t.due}</span>
          <div style={{ gridColumn: 'span 2', height: 3, borderRadius: 3, background: 'var(--sunk)', overflow: 'hidden' }}><motion.div initial={{ width: 0 }} animate={{ width: fit[i] + '%' }} transition={{ delay: 0.2 + i * 0.1, duration: 0.8 }} style={{ height: '100%', background: '#f29900' }} /></div>
        </div>
      ))}
    </div>
  </>)
}

function Insights() {
  const items = [
    { tag: 'Report', t: 'Auto components: where Indian exporters are winning in the EU', m: '6 min read' },
    { tag: 'Policy note', t: 'What the India-EU trade deal means for forgings', m: '4 min read' },
    { tag: 'Video', t: 'CBAM: why carbon is now part of your export price', m: '1:37' },
  ]
  return (<>
    <Head I={Lightbulb} t="Insights for you" sub="CII research" hue="#a142f4" />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map(x => (
        <div key={x.t} style={{ display: 'flex', gap: 10, cursor: 'pointer' }}>
          <span className="chip" style={{ height: 20, fontSize: 10.5, flex: 'none' }}>{x.tag}</span>
          <span style={{ flex: 1, fontSize: 13.5, lineHeight: 1.4 }}>{x.t} <span className="meta" style={{ fontSize: 10.5 }}>· {x.m}</span></span>
        </div>
      ))}
    </div>
  </>)
}

function Compliance() {
  const due: Record<number, { t: string; c: string }> = { 7: { t: 'TDS deposit for December', c: '#4285f4' }, 11: { t: 'GSTR-1 for December', c: '#188038' }, 20: { t: 'GSTR-3B for December', c: '#188038' }, 26: { t: 'BIS certification: lab sample due (sample)', c: '#ea4335' } }
  const [sel, setSel] = useState(11)
  const first = new Date(2027, 0, 1).getDay()
  return (<>
    <Head I={CalendarDays} t="Compliance calendar" sub="January 2027" hue="#188038" />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center' }}>
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="meta" style={{ fontSize: 10 }}>{d}</span>)}
      {Array.from({ length: first }, (_, i) => <span key={'b' + i} />)}
      {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
        <button key={d} onClick={() => due[d] && setSel(d)} style={{ position: 'relative', height: 26, borderRadius: 8, fontSize: 12, background: sel === d ? 'var(--ink)' : due[d] ? due[d].c + '18' : 'transparent', color: sel === d ? '#fff' : 'var(--ink)', fontWeight: due[d] ? 600 : 400, cursor: due[d] ? 'pointer' : 'default' }}>
          {d}{due[d] && sel !== d && <span style={{ position: 'absolute', bottom: 2, left: '50%', width: 4, height: 4, marginLeft: -2, borderRadius: 2, background: due[d].c }} />}
        </button>
      ))}
    </div>
    <motion.div key={sel} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 10, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: due[sel]?.c }} /><b style={{ fontWeight: 500 }}>{sel} Jan</b> {due[sel]?.t}
    </motion.div>
  </>)
}

function Gst() {
  const [filed, setFiled] = useState(false)
  return (<>
    <Head I={Receipt} t="GST return filer" sub="from Tally" hue="#188038" />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[['GSTR-1 · December', filed ? 'Filed · ARN sent to email' : '142 invoices · ₹1.21 Cr · 3 need a fix', filed], ['GSTR-3B · December', 'Draft from GSTR-1 and 2B · due 20 Jan', false]].map(([t, d, ok], i) => (
        <div key={i} style={{ padding: '10px 12px', borderRadius: 14, background: 'var(--sunk)', display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: ok ? '#188038' : i ? '#9aa0a6' : '#f29900' }} />
          <span style={{ flex: 1 }}><span style={{ display: 'block', fontSize: 13.5, fontWeight: 500 }}>{t as string}</span><span className="muted" style={{ fontSize: 12 }}>{d as string}</span></span>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn primary sm" onClick={() => setFiled(true)} disabled={filed} style={{ opacity: filed ? 0.5 : 1 }}>{filed ? <><Check size={12} /> Filed</> : 'Fix 3 and file GSTR-1'}</button>
        <button className="btn ghost sm">Review</button>
      </div>
    </div>
  </>)
}

function Policy() {
  const rows = [
    { t: 'BIS QCO: forged steel flanges', s: 'Takes effect 1 Mar 2027', c: '#ea4335', tag: 'Act now' },
    { t: 'India-EU trade agreement: auto parts', s: 'Duty cut being phased in', c: '#f29900', tag: 'Watching' },
    { t: 'Haryana MSME capital subsidy', s: 'Window opens next week', c: '#188038', tag: 'Opportunity' },
    { t: 'US tariffs on steel articles', s: 'No change this month', c: '#9aa0a6', tag: 'Stable' },
  ]
  return (<>
    <Head I={Landmark} t="Policy tracker" sub="for HS 7307, 7326, 8483" hue="#ea4335" />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {rows.map(r => (
        <div key={r.t} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, background: r.c }} />
          <span style={{ flex: 1 }}><span style={{ display: 'block', fontSize: 13.5, fontWeight: 500 }}>{r.t}</span><span className="muted" style={{ fontSize: 12 }}>{r.s}</span></span>
          <span className="chip" style={{ height: 20, fontSize: 10.5, color: r.c, background: r.c + '14', border: 'none' }}>{r.tag}</span>
        </div>
      ))}
    </div>
  </>)
}

const EVENTS = [
  { city: 'New Delhi', lon: 77.21, lat: 28.61, t: 'MSME Export Conclave', d: '22 Jan' },
  { city: 'Pune', lon: 73.85, lat: 18.52, t: 'Auto Components Supplier Meet', d: '29 Jan' },
  { city: 'Chennai', lon: 80.27, lat: 13.08, t: 'Manufacturing Quality Summit', d: '5 Feb' },
  { city: 'Kolkata', lon: 88.36, lat: 22.57, t: 'Steel and Engineering Fair', d: '12 Feb' },
  { city: 'Ahmedabad', lon: 72.57, lat: 23.02, t: 'Exporters Clinic: EU rules', d: '19 Feb' },
]
function Events() {
  const W = 180, H = 180
  const path = useMemo(() => indiaPath(W, H), [])
  const [on, setOn] = useState(0)
  return (<>
    <Head I={MapPin} t="Events across India" sub="engineering and auto" hue="#4285f4" />
    <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 12, alignItems: 'center' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
        <path d={path} fill="var(--sunk)" stroke="#c4c7c5" strokeWidth={0.6} />
        {EVENTS.map((e, i) => { const [x, y] = project(e.lon, e.lat, W, H); return (
          <g key={e.city} onMouseEnter={() => setOn(i)} style={{ cursor: 'pointer' }}>
            {on === i && <motion.circle cx={x} cy={y} r={4} fill="none" stroke="#4285f4" initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 3.2, opacity: 0 }} transition={{ duration: 1.4, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
            <circle cx={x} cy={y} r={on === i ? 4.5 : 3.2} fill={on === i ? '#4285f4' : '#1f1f1f'} />
          </g>
        ) })}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {EVENTS.map((e, i) => (
          <button key={e.city} onMouseEnter={() => setOn(i)} style={{ textAlign: 'left', padding: '4px 8px', borderRadius: 10, background: on === i ? 'var(--sunk)' : 'transparent' }}>
            <span style={{ display: 'block', fontSize: 13, fontWeight: 500 }}>{e.t}</span><span className="muted" style={{ fontSize: 11.5 }}>{e.city} · {e.d}</span>
          </button>
        ))}
      </div>
    </div>
  </>)
}

export type WidgetDef = { id: string; name: string; by: string; cat: string; d: string; icon: LucideIcon; hue: string; users: string; span?: 1 | 2; C?: () => React.ReactElement }
/** In the MVP: widgets built only on data CII already has. The rest are on the roadmap. */
export const MVP_WIDGETS = ['people', 'tenders', 'insights', 'compliance', 'policy', 'events', 'schemes']

export const WIDGETS: WidgetDef[] = [
  { id: 'people', name: 'People to meet', by: 'CII Business Network', cat: 'Network', d: 'Members who buy, supply or mentor in your space, with one-tap intros.', icon: Users, hue: '#4285f4', users: '9.2k', C: People },
  { id: 'tenders', name: 'Tender radar', by: 'CII Tenders', cat: 'Growth', d: 'GeM, CPPP and PSU tenders scored against your HS codes and capacity.', icon: Gavel, hue: '#f29900', users: '6.8k', C: Tenders },
  { id: 'insights', name: 'Insights for you', by: 'CII Research', cat: 'Knowledge', d: 'Reports, policy notes and videos picked for your sector.', icon: Lightbulb, hue: '#a142f4', users: '11k', C: Insights },
  { id: 'compliance', name: 'Compliance calendar', by: 'CII Taxation Council', cat: 'Compliance', d: 'GST, TDS, BIS and export deadlines on one calendar, with reminders.', icon: CalendarDays, hue: '#188038', users: '8.1k', C: Compliance },
  { id: 'gst', name: 'GST return filer', by: 'Partner · GSTN-ready', cat: 'Compliance', d: 'Drafts GSTR-1 and 3B from Tally, flags errors, files after you approve.', icon: Receipt, hue: '#188038', users: '5.4k', C: Gst },
  { id: 'policy', name: 'Policy tracker', by: 'CII Policy Advocacy', cat: 'Compliance', d: 'Every rule change for your products, with what to do and by when.', icon: Landmark, hue: '#ea4335', users: '7.7k', C: Policy },
  { id: 'events', name: 'Events across India', by: 'CII Events', cat: 'Network', d: 'Events in your industry on a map of India. Register in one tap.', icon: MapPin, hue: '#4285f4', users: '6.2k', span: 2, C: Events },
  { id: 'cbam', name: 'CBAM calculator', by: 'CII-Godrej GBC', cat: 'Trade', d: 'Embedded emissions and the data your EU buyer needs.', icon: Calculator, hue: '#0b8043', users: '2.3k' },
  { id: 'exportdocs', name: 'Export docs builder', by: 'CII Export Desk', cat: 'Trade', d: 'Invoice, packing list and certificate of origin, pre-filled.', icon: Ship, hue: '#0b3d91', users: '1.4k' },
  { id: 'schemes', name: 'Scheme finder', by: 'CII MSME Council', cat: 'Finance', d: 'Central and state schemes you qualify for, with the papers.', icon: BadgeIndianRupee, hue: '#e37400', users: '4.9k' },
  { id: 'steel', name: 'Steel price watch', by: 'Partner · market data', cat: 'Finance', d: 'Daily billet and bar prices, and what they mean for your quotes.', icon: LineChart, hue: '#5f6368', users: '3.1k' },
  { id: 'cash', name: 'Cash flow', by: 'Partner · Tally', cat: 'Finance', d: 'Receivables, payables and the next 30 days of cash.', icon: Wallet, hue: '#188038', users: '3.6k' },
  { id: 'shipments', name: 'Shipments tracker', by: 'Partner · logistics', cat: 'Trade', d: 'Where every export container is, and when it lands.', icon: Truck, hue: '#0b3d91', users: '1.9k' },
  { id: 'zed', name: 'ZED certification coach', by: 'CII-ZED', cat: 'Compliance', d: 'Step-by-step to ZED Bronze, Silver and Gold.', icon: FileCheck2, hue: '#188038', users: '980' },
  { id: 'credit', name: 'Credit readiness', by: 'Partner · SIDBI', cat: 'Finance', d: 'How lenders see you, and how to get a better rate.', icon: Coins, hue: '#e37400', users: '1.1k' },
]
export const DEFAULT_BOARD = ['people', 'tenders', 'insights', 'compliance', 'gst', 'policy', 'events']
export const readBoard = (): string[] => { try { return JSON.parse(localStorage.getItem('cii-board') || '') } catch { return DEFAULT_BOARD } }
export const saveBoard = (b: string[]) => localStorage.setItem('cii-board', JSON.stringify(b))

export function WidgetCard({ w, onRemove, edit }: { w: WidgetDef; onRemove?: () => void; edit?: boolean }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring}
      className="card" style={{ padding: 18, gridColumn: w.span === 2 ? 'span 2' : undefined, position: 'relative', boxShadow: 'none' }}>
      {edit && onRemove && <button className="w-x" onClick={onRemove} aria-label={'Remove ' + w.name}>×</button>}
      {w.C ? <w.C /> : (
        <>
          <Head I={w.icon} t={w.name} sub={w.by} hue={w.hue} />
          <div className="muted" style={{ fontSize: 13 }}>{w.d}</div>
          <div className="meta" style={{ marginTop: 10, fontSize: 10.5, display: 'flex', gap: 4, alignItems: 'center' }}>Setting up with your data <ArrowUpRight size={11} /></div>
        </>
      )}
    </motion.div>
  )
}
