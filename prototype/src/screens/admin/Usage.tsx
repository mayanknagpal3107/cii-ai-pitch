import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Download, Bookmark, TrendingUp, TrendingDown, X, Check } from 'lucide-react'
import { stagger, rise, ease } from '../../ui/kit'
import { Head, Kpi, Bars, Spark, AnalyticsNote } from './ui'

/* Usage analytics. Every number is sample data and moves with the segment filters,
   so CII can slice by any combination of plan, member type, region, sector and channel. */

const DIMS = {
  Plan: ['Free and trial', 'Plus', 'Connect'],
  'Member type': ['Company seat', 'Direct'],
  Region: ['North', 'West', 'South', 'East'],
  Sector: ['Engineering', 'Auto components', 'Textiles', 'Food processing', 'Chemicals', 'Services'],
  Channel: ['Web app', 'WhatsApp', 'Mobile app', 'Email'],
} as const
type Dim = keyof typeof DIMS
type Filters = Partial<Record<Dim, string>>

const SHARE: Record<string, number> = {
  'Free and trial': 0.42, Plus: 0.36, Connect: 0.22, 'Company seat': 0.46, Direct: 0.54,
  North: 0.34, West: 0.3, South: 0.22, East: 0.14,
  Engineering: 0.24, 'Auto components': 0.18, Textiles: 0.16, 'Food processing': 0.14, Chemicals: 0.12, Services: 0.16,
  'Web app': 0.54, WhatsApp: 0.21, 'Mobile app': 0.15, Email: 0.1,
}
const seed = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h }
const wobble = (s: string, k: string, amt = 0.25) => 1 + (((seed(s + k) % 100) / 100) - 0.5) * amt

const PAGES = ['Home feed', 'Ask CII AI', 'Policy advisor', 'Tender radar widget', 'Library', 'Insights videos', 'Network advisor', 'Profile', 'Plans and pricing', 'Email inbox']
const QUERIES: [string, string][] = [
  ['US tariffs on auto components', 'Trade'], ['CBAM reporting for steel exporters', 'Trade'], ['BIS QCO for forgings and castings', 'Compliance'],
  ['PLI scheme eligibility for textiles', 'Schemes'], ['GeM tenders for bearings', 'Tenders'], ['Find buyers in Germany', 'Network'],
  ['West Bengal investment policy 2026', 'Schemes'], ['DPDP Act for MSMEs', 'Compliance'], ['Export to UAE for food processing', 'Trade'], ['ZED certification steps', 'Quality'],
]
const TOPICS = ['Exports and tariffs', 'Government schemes', 'Compliance and QCOs', 'Tenders', 'Finding buyers', 'Sustainability and CBAM', 'Finance and credit', 'Skilling and hiring']
const BOTS = ['CII AI (generalist)', 'Policy', 'Tenders', 'Network', 'Subsidy Finder', 'Mentor', 'Business', 'ZED Certification Coach']
const WIDGETS = ['Tender radar', 'Policy tracker', 'Compliance calendar', 'Insights for you', 'People to meet', 'Events across India', 'Scheme finder']
const FEATURES = [['Voice questions', 31], ['File uploads', 44], ['WhatsApp', 38], ['Network intros sent', 12], ['Widgets added to Home', 57], ['Own bot made', 4]] as const

export default function Usage() {
  const [f, setF] = useState<Filters>({ })
  const [pivot, setPivot] = useState<Dim>('Sector')
  const [saved, setSaved] = useState(false)
  const key = JSON.stringify(f)
  const share = Object.values(f).reduce((a, v) => a * (SHARE[v!] ?? 1), 1)
  const members = Math.round(6420 * share)
  const free = f.Plan ? (f.Plan === 'Free and trial' ? members : 0) : Math.round(members * 0.42 * wobble(key, 'f', 0.2))
  const paid = members - free
  const conv = Math.round(37 * wobble(key, 'c', 0.5) * (f.Plan === 'Free and trial' ? 0.9 : 1))
  const label = Object.entries(f).map(([, v]) => v).join(' · ') || 'All members'

  const ranked = <T,>(xs: readonly T[], k: string, base: number, name: (x: T) => string) =>
    xs.map((x, i) => ({ x, n: Math.round(base * share * (1 - i * 0.075) * wobble(key, k + name(x), 0.6)), d: Math.round((seed(key + k + name(x)) % 70) - 18) }))
      .sort((a, b) => b.n - a.n)

  const pages = useMemo(() => ranked(PAGES, 'p', 41200, x => x), [key])
  const queries = useMemo(() => ranked(QUERIES, 'q', 2600, x => x[0]), [key])
  const topics = useMemo(() => ranked(TOPICS, 't', 3900, x => x), [key])
  const bots = useMemo(() => ranked(BOTS, 'b', 4100, x => x), [key])
  const widgets = useMemo(() => ranked(WIDGETS, 'w', 3600, x => x), [key])
  const weeks = useMemo(() => Array.from({ length: 12 }, (_, i) => Math.round((260 + i * 38) * share * wobble(key, 'wk' + i, 0.3))), [key])
  const weeksFree = useMemo(() => Array.from({ length: 12 }, (_, i) => Math.round((300 + i * 22) * share * wobble(key, 'wf' + i, 0.3) * (f.Plan && f.Plan !== 'Free and trial' ? 0 : 1))), [key])

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Insights" t="Usage analytics" d="Who uses CII AI, for what, and where. Combine any filters to look at one slice of members."
        right={<div style={{ display: 'flex', gap: 8 }}>
          <button className="btn ghost" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }}>{saved ? <><Check size={14} /> Segment saved</> : <><Bookmark size={14} /> Save segment</>}</button>
          <button className="btn ghost"><Download size={14} /> Export CSV</button>
        </div>} />
      <AnalyticsNote />

      {/* segment builder */}
      <motion.div variants={rise} className="card" style={{ padding: 14, boxShadow: 'none', marginBottom: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <span className="meta" style={{ marginRight: 4 }}>Filter</span>
        {(Object.keys(DIMS) as Dim[]).map(d => (
          <label key={d} style={{ position: 'relative' }}>
            <select className="adm-in" value={f[d] ?? ''} onChange={e => setF(x => { const n = { ...x }; if (e.target.value) n[d] = e.target.value; else delete n[d]; return n })}
              style={{ height: 34, width: 'auto', paddingRight: 28, fontSize: 13, background: f[d] ? '#eef3fc' : '#fff', borderColor: f[d] ? '#b9cbee' : undefined, color: f[d] ? 'var(--cii)' : undefined }}>
              <option value="">{d}: all</option>
              {DIMS[d].map(v => <option key={v} value={v}>{d}: {v}</option>)}
            </select>
          </label>
        ))}
        <AnimatePresence>{Object.keys(f).length > 0 && <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="btn ghost sm" onClick={() => setF({})}><X size={12} /> Clear</motion.button>}</AnimatePresence>
        <span style={{ marginLeft: 'auto', fontSize: 13 }}><span className="muted">Showing </span><b style={{ fontWeight: 500 }}>{label}</b><span className="muted"> · {members.toLocaleString('en-IN')} members</span></span>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div key={key} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(6, minmax(0,1fr))' }}>
            <Kpi l="Members" v={members} d="signed up" tone="var(--mute)" />
            <Kpi l="Free and trial" v={free} d={Math.round((free / Math.max(1, members)) * 100) + '% of members'} tone="var(--mute)" />
            <Kpi l="Paid" v={paid} d={Math.round((paid / Math.max(1, members)) * 100) + '% of members'} />
            <Kpi l="Free to paid" v={conv} s="%" d="within 30 days of sign-up" />
            <Kpi l="Weekly / monthly active" v={Math.round(54 * wobble(key, 's', 0.3))} s="%" d="stickiness" />
            <Kpi l="Questions per member" v={7.3 * wobble(key, 'qpm', 0.4)} dec={1} d="each week" />
          </div>

          <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', alignItems: 'start' }}>
            <div className="card card-pad" style={{ boxShadow: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ flex: 1 }}><div className="h3">Active members each week</div><div className="meta">Paid on the bottom, free and trial on top</div></div>
                <span className="meta" style={{ display: 'flex', gap: 12 }}><span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--cii)', marginRight: 5 }} />Paid</span><span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#9db4e0', marginRight: 5 }} />Free</span></span>
              </div>
              <div style={{ marginTop: 14 }}><Bars data={weeks} stack={weeksFree} labels={weeks.map((_, i) => 'W' + (39 + i))} h={170} fmt={v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v)} /></div>
            </div>
            <div className="card card-pad" style={{ boxShadow: 'none' }}>
              <div className="h3">When members use it</div>
              <div className="meta" style={{ marginBottom: 10 }}>Questions by day and hour (IST)</div>
              <Heat k={key} />
            </div>
          </div>

          <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'start' }}>
            <List t="Trending questions" d="What members asked most, change vs last period" rows={queries.map(q => ({ l: q.x[0], tag: q.x[1], n: q.n, d: q.d }))} unit="asks" />
            <List t="Top pages" d="Where members spend time in the app" rows={pages.map(p => ({ l: p.x, n: p.n, d: p.d }))} unit="views" spark />
          </div>

          <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', alignItems: 'start' }}>
            <BarList t="Topics members care about" d="From profiles and questions" rows={topics.map(t => ({ l: t.x, n: t.n, d: t.d }))} color="var(--cii)" />
            <BarList t="Most used bots" d="Members who chatted this period" rows={bots.map(b => ({ l: b.x, n: b.n, d: b.d }))} color="#3b6cf6" />
            <BarList t="Most used widgets" d="Members with it on Home and opening it" rows={widgets.map(w => ({ l: w.x, n: w.n, d: w.d }))} color="#7aa2ff" />
          </div>

          <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', alignItems: 'start' }}>
            <div className="card" style={{ boxShadow: 'none', overflow: 'hidden' }}>
              <div style={{ padding: '16px 18px 10px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}><div className="h3">Compare by</div><div className="meta">Split the current slice by any dimension</div></div>
                <div className="seg">{(Object.keys(DIMS) as Dim[]).filter(d => !f[d]).map(d => <button key={d} className={pivot === d ? 'on' : ''} onClick={() => setPivot(d)}>{pivot === d && <motion.span layoutId="pivot" className="seg-pill" />}{d}</button>)}</div>
              </div>
              <div className="adm-row adm-th" style={{ gridTemplateColumns: 'minmax(0,1.2fr) repeat(4, minmax(0,1fr)) minmax(0,1.2fr)' }}><span>{pivot}</span><span>Members</span><span>Paid</span><span>Free to paid</span><span>Qs / week</span><span>Top topic</span></div>
              {(f[pivot] ? [f[pivot]!] : DIMS[pivot]).map(v => {
                const m = Math.round(members * (SHARE[v] ?? 1))
                return (
                  <div key={v} className="adm-row" style={{ gridTemplateColumns: 'minmax(0,1.2fr) repeat(4, minmax(0,1fr)) minmax(0,1.2fr)' }}>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                    <span className="meta">{m.toLocaleString('en-IN')}</span>
                    <span className="meta">{Math.round(58 * wobble(key + v, 'pp', 0.5))}%</span>
                    <span className="meta">{Math.round(conv * wobble(key + v, 'cv', 0.6))}%</span>
                    <span className="meta">{(7.3 * wobble(key + v, 'qq', 0.6)).toFixed(1)}</span>
                    <span className="ell">{TOPICS[seed(key + v) % TOPICS.length]}</span>
                  </div>
                )
              })}
            </div>
            <div className="card card-pad" style={{ boxShadow: 'none' }}>
              <div className="h3">Feature adoption</div>
              <div className="meta" style={{ marginBottom: 10 }}>Share of active members who used it</div>
              {FEATURES.map(([l, v], i) => {
                const p = Math.min(95, Math.round(v * wobble(key, l, 0.5)))
                return (
                  <div key={l} style={{ display: 'grid', gridTemplateColumns: '150px minmax(0,1fr) 36px', gap: 10, alignItems: 'center', fontSize: 12.5, padding: '5px 0' }}>
                    <span>{l}</span>
                    <span style={{ height: 8, background: 'var(--sunk)', borderRadius: 4, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: p + '%' }} transition={{ delay: i * 0.04, duration: 0.6, ease }} style={{ display: 'block', height: '100%', background: 'var(--cii)', borderRadius: 4 }} /></span>
                    <span className="meta" style={{ textAlign: 'right' }}>{p}%</span>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

const Delta = ({ d }: { d: number }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 11, fontFamily: 'var(--mono)', color: d >= 0 ? 'var(--green)' : '#d71f26', width: 48, justifyContent: 'flex-end' }}>
    {d >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{d >= 0 ? '+' : ''}{d}%
  </span>
)

function List({ t, d, rows, unit, spark }: { t: string; d: string; rows: { l: string; tag?: string; n: number; d: number }[]; unit: string; spark?: boolean }) {
  return (
    <div className="card" style={{ boxShadow: 'none', overflow: 'hidden' }}>
      <div style={{ padding: '16px 18px 8px' }}><div className="h3">{t}</div><div className="meta">{d}</div></div>
      {rows.slice(0, 8).map((r, i) => (
        <motion.div key={r.l} layout className="adm-row" style={{ gridTemplateColumns: '20px minmax(0,1fr) auto 92px 52px' }}>
          <span className="meta">{i + 1}</span>
          <span className="ell">{r.l}{r.tag && <span className="chip line" style={{ height: 20, fontSize: 10.5, marginLeft: 8 }}>{r.tag}</span>}</span>
          {spark ? <Spark data={Array.from({ length: 8 }, (_, k) => r.n * (0.7 + ((k * 13 + i * 7) % 10) / 25 + (r.d > 0 ? k * 0.03 : -k * 0.02)))} w={54} h={18} fill={false} /> : <span />}
          <span className="meta" style={{ textAlign: 'right' }}>{r.n.toLocaleString('en-IN')} {unit}</span>
          <Delta d={r.d} />
        </motion.div>
      ))}
    </div>
  )
}

function BarList({ t, d, rows, color }: { t: string; d: string; rows: { l: string; n: number; d: number }[]; color: string }) {
  const max = Math.max(...rows.map(r => r.n), 1)
  return (
    <div className="card card-pad" style={{ boxShadow: 'none' }}>
      <div className="h3">{t}</div>
      <div className="meta" style={{ marginBottom: 10 }}>{d}</div>
      {rows.slice(0, 7).map((r, i) => (
        <motion.div key={r.l} layout style={{ padding: '5px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 12.5, marginBottom: 4 }}>
            <span className="ell" style={{ flex: 1 }}>{r.l}</span><span className="meta">{r.n.toLocaleString('en-IN')}</span><Delta d={r.d} />
          </div>
          <span style={{ display: 'block', height: 6, background: 'var(--sunk)', borderRadius: 3, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: (r.n / max) * 100 + '%' }} transition={{ delay: i * 0.04, duration: 0.6, ease }} style={{ display: 'block', height: '100%', background: color, borderRadius: 3 }} /></span>
        </motion.div>
      ))}
    </div>
  )
}

function Heat({ k }: { k: string }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = [8, 10, 12, 14, 16, 18, 20, 22]
  const v = (d: number, h: number) => {
    const work = d < 5 ? 1 : 0.35
    const shape = h === 10 || h === 16 ? 1 : h === 12 || h === 14 || h === 18 ? 0.8 : h === 20 ? 0.55 : 0.3
    return Math.min(1, work * shape * wobble(k, 'h' + d + h, 0.5))
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `34px repeat(${hours.length}, 1fr)`, gap: 3, fontSize: 10 }}>
      <span />{hours.map(h => <span key={h} className="meta" style={{ fontSize: 9.5, textAlign: 'center' }}>{h}:00</span>)}
      {days.map((d, di) => (
        <span key={d} style={{ display: 'contents' }}>
          <span className="meta" style={{ fontSize: 10, alignSelf: 'center' }}>{d}</span>
          {hours.map((h, hi) => <motion.span key={h} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (di * 8 + hi) * 0.006 }} title={`${d} ${h}:00`} style={{ height: 22, borderRadius: 4, background: `rgba(11,61,145,${0.08 + v(di, h) * 0.85})` }} />)}
        </span>
      ))}
    </div>
  )
}
