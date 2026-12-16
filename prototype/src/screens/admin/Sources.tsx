import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Globe, Plug, Smartphone, Rss, Upload, Database, Video, Search, Play, Pause, Trash2, Lock, Check, Loader2, AlertTriangle, X, FileText } from 'lucide-react'
import { rise, stagger, spring, ease } from '../../ui/kit'
import { Head, Kpi, Pill, Toggle, Drawer, Modal, Field, Table, Row } from './ui'
import { SOURCES, type Source, type SourceType } from './data'

const TYPE_ICON: Record<SourceType, typeof Globe> = { Website: Globe, API: Plug, App: Smartphone, Feed: Rss, Upload, Database, Video }
const TYPES: { t: SourceType; d: string; ph: string }[] = [
  { t: 'Website', d: 'Read pages and PDFs from a site', ph: 'https://www.ibef.org/industry' },
  { t: 'API', d: 'Pull from a system with an API key', ph: 'https://api.example.gov.in/v1/notices' },
  { t: 'App', d: 'Content feed from a mobile app', ph: 'MyCII app · Events feed' },
  { t: 'Feed', d: 'RSS or Atom feed', ph: 'https://pib.gov.in/RssMain.aspx' },
  { t: 'Upload', d: 'A folder CII staff upload to', ph: 'Council papers 2026' },
  { t: 'Database', d: 'Sync from a CII database', ph: 'KM repository · read replica' },
  { t: 'Video', d: 'Transcribe videos and read on-screen text', ph: 'CII YouTube channel' },
]
const DOMAINS: Record<string, string[]> = {
  gov: ['egazette.gov.in', 'dgft.gov.in', 'cbic.gov.in', 'bis.gov.in', 'msme.gov.in'], dgft: ['dgft.gov.in', 'content.dgft.gov.in'], gaz: ['egazette.gov.in'], cbic: ['cbic.gov.in', 'taxinformation.cbic.gov.in'],
  bis: ['bis.gov.in', 'services.bis.gov.in'], gem: ['gem.gov.in', 'bidplus.gem.gov.in'], pib: ['pib.gov.in'], cbam: ['taxation-customs.ec.europa.eu', 'eur-lex.europa.eu'], wbidc: ['wbidc.com', 'wbindustries.gov.in'],
  news: ['ibef.org', 'rbi.org.in', 'sidbi.in', 'investindia.gov.in', 'fieo.org'], 'mycii-app': ['api.mycii.example.in/feed'], tend: ['api.mycii.example.in/tenders'], b2b: ['api.mycii.example.in/members'], ev: ['api.cii.example.in/events'],
  km: ['km-db.cii.internal'], pa: ['policy-db.cii.internal'], intel: ['Uploads › Intelscribe'], ins: ['Uploads › Insights'],
}
const SAMPLES: Record<string, string[]> = {
  gaz: ['Notification S.O. 5512(E): steel QCO amendment', 'Notification G.S.R. 801(E): customs tariff'], gov: ['DGFT Trade Notice 41/2026', 'CBIC Circular 22/2026-Customs', 'BIS QCO: flanges and fittings'],
}
const COLS = 'minmax(0,1.7fr) 92px 112px 92px 96px 72px 96px 40px'
const PriDots = ({ p, onSet }: { p: number; onSet?: (n: 1 | 2 | 3 | 4 | 5) => void }) => (
  <span style={{ display: 'flex', gap: 3 }} title={'Priority ' + p + ' of 5'}>
    {[1, 2, 3, 4, 5].map(n => <button key={n} aria-label={'Priority ' + n} onClick={e => { e.stopPropagation(); onSet?.(n as 1) }} style={{ width: 8, height: 14, borderRadius: 3, background: n <= p ? 'var(--cii)' : 'var(--line)', transition: 'background .2s' }} />)}
  </span>
)

export default function Sources() {
  const [list, setList] = useState<Source[]>(SOURCES)
  const [f, setF] = useState<'All' | 'Internal' | 'External' | 'Needs attention'>('All')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [allow, setAllow] = useState(['ibef.org', 'rbi.org.in', 'sidbi.in', 'investindia.gov.in', 'commerce.gov.in', 'fieo.org', 'wto.org', 'kpmg.com', 'bengalchamber.com', 'economictimes.com', 'business-standard.com', 'livemint.com', 'thehindubusinessline.com', 'pwc.in'])
  const [block, setBlock] = useState(['quora.com', 'reddit.com', 'personal blogs'])
  const [dom, setDom] = useState('')
  const upd = (id: string, p: Partial<Source>) => setList(l => l.map(s => (s.id === id ? { ...s, ...p } : s)))
  const shown = list.filter(s => (f === 'All' || s.kind === f || (f === 'Needs attention' && (s.h === 'down' || s.h === 'warn'))) && (!q || (s.name + s.where + s.type).toLowerCase().includes(q.toLowerCase())))
  const cur = list.find(s => s.id === sel)
  const docs = list.reduce((a, s) => a + s.docs, 0)

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Data" t="Data sources" d="Every place CII AI reads from: when it last read it, how often, and how much it counts. Add or remove a source in a minute."
        right={<button className="btn primary" onClick={() => setAdding(true)}><Plus size={14} /> Add a source</button>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))', marginBottom: 16 }}>
        <Kpi l="Sources" v={list.length} d={`${list.filter(s => s.kind === 'Internal').length} CII · ${list.filter(s => s.kind === 'External').length} external`} tone="var(--mute)" />
        <Kpi l="Documents indexed" v={docs} d="+1,204 today" />
        <Kpi l="Runs today" v={312} d="99.0% succeeded" />
        <Kpi l="Failing or late" v={list.filter(s => s.h === 'down' || s.h === 'warn').length} d="eGazette, Tenders" tone="#d71f26" />
        <Kpi l="Answers citing CII sources" v={78} s="%" d="up from 52% on the POC" />
      </motion.div>

      <motion.div variants={rise} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <div className="seg">
          {(['All', 'Internal', 'External', 'Needs attention'] as const).map(x => (
            <button key={x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{f === x && <motion.span layoutId="src-f" className="seg-pill" transition={spring} />}{x === 'Internal' ? 'CII internal' : x}</button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 34, width: 260 }}>
          <Search size={14} color="var(--mute)" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search sources" style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent' }} />
        </div>
        <span className="meta" style={{ marginLeft: 'auto' }}>Click a source for its history and rules</span>
      </motion.div>

      <motion.div variants={rise}>
        <Table cols={[['Source', 'minmax(0,1.7fr)'], ['Type', '92px'], ['Schedule', '112px'], ['Last read', '92px'], ['Priority', '96px'], ['Docs', '72px'], ['Status', '96px'], ['On', '40px']]}>
          <AnimatePresence initial={false}>
            {shown.map(s => {
              const I = TYPE_ICON[s.type]
              return (
                <Row key={s.id} cols={COLS} onClick={() => setSel(s.id)} hi={s.h === 'new'}>
                  <span style={{ display: 'flex', gap: 10, alignItems: 'center', minWidth: 0 }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: s.kind === 'Internal' ? '#eef3fc' : 'var(--sunk)', color: s.kind === 'Internal' ? 'var(--cii)' : 'var(--ink-2)', display: 'grid', placeItems: 'center', flex: 'none' }}><I size={14} /></span>
                    <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 500 }}>{s.name}{s.mask && <Lock size={11} color="var(--mute)" />}</span><span className="muted ell" style={{ display: 'block', fontSize: 11.5 }}>{s.kind === 'Internal' ? 'CII · ' : ''}{s.where}</span></span>
                  </span>
                  <span className="muted">{s.type}</span>
                  <span className="muted ell">{s.every}</span>
                  <span className="meta" style={{ color: s.h === 'down' ? '#d71f26' : undefined }}>{s.last}</span>
                  <PriDots p={s.pri} onSet={n => upd(s.id, { pri: n })} />
                  <span className="meta">{s.docs ? s.docs.toLocaleString('en-IN') : 'live'}</span>
                  <Pill h={s.on ? s.h : 'paused'} />
                  <Toggle on={s.on} label={s.name} onChange={v => upd(s.id, { on: v, h: v ? (s.h === 'paused' ? 'ok' : s.h) : 'paused' })} />
                </Row>
              )
            })}
          </AnimatePresence>
        </Table>
      </motion.div>

      <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none', marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}><div className="h3">Open web: allowed and blocked sites</div><div className="meta">Today the portal steers web search with a prompt. Here CII keeps an explicit list, and answers label web results as unverified.</div></div>
          <input className="adm-in" style={{ width: 220, height: 34 }} placeholder="Add a domain, e.g. dpiit.gov.in" value={dom} onChange={e => setDom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && dom.trim()) { setAllow(a => [dom.trim(), ...a]); setDom('') } }} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <AnimatePresence initial={false}>
            {allow.map(d => (
              <motion.span key={d} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="chip green" style={{ height: 28, gap: 6 }}>
                <Check size={11} />{d}<button aria-label={'Remove ' + d} onClick={() => setAllow(a => a.filter(x => x !== d))}><X size={11} /></button>
              </motion.span>
            ))}
            {block.map(d => (
              <motion.span key={d} layout className="chip" style={{ height: 28, gap: 6, background: '#fdecec', color: '#d71f26' }}>
                <X size={11} />Blocked: {d}<button aria-label={'Unblock ' + d} onClick={() => setBlock(a => a.filter(x => x !== d))}><X size={11} /></button>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      <Drawer open={!!cur} onClose={() => setSel(null)}>{cur && <SourceDetail s={cur} upd={p => upd(cur.id, p)} remove={() => { setList(l => l.filter(x => x.id !== cur.id)); setSel(null) }} />}</Drawer>
      <AddSource open={adding} onClose={() => setAdding(false)} onAdd={s => {
        setList(l => [s, ...l]); setF('All'); setAdding(false)
        setTimeout(() => setList(l => l.map(x => (x.id === s.id ? { ...x, h: 'ok', docs: s.type === 'Website' ? 1240 : 86, last: 'Just now', runs: [...x.runs.slice(1), 0.9] } : x))), 4200)
      }} />
    </motion.div>
  )
}

function SourceDetail({ s, upd, remove }: { s: Source; upd: (p: Partial<Source>) => void; remove: () => void }) {
  const [run, setRun] = useState<'idle' | 'run' | 'done'>('idle')
  const [confirm, setConfirm] = useState(false)
  const [typed, setTyped] = useState('')
  const [doms, setDoms] = useState<string[]>(DOMAINS[s.id] ?? [s.where])
  const [dom, setDom] = useState('')
  const [dropped, setDropped] = useState<string | null>(null)
  const I = TYPE_ICON[s.type]
  const web = s.type === 'Website' || s.type === 'Feed'
  const props: [string, string][] = [
    ['Source ID', 'src_' + s.id], ['Kind', s.kind === 'Internal' ? 'CII internal' : 'External'], ['How it is read', s.method], ['Owner', s.owner],
    ['Added', s.h === 'new' ? 'Today by Ananya Rao' : '14 Mar 2026 by CII AI team'], ['Languages', web ? 'English, Hindi' : 'English'],
    ['File types', web ? 'HTML, PDF' : s.type === 'Video' ? 'MP4, captions, on-screen text' : s.type === 'Upload' ? 'Audio, PDF, Word' : 'JSON records'],
    ['Crawl depth', web ? '3 links from the start page' : 'n/a'], ['Rate limit', web ? '1 page every 2 s, polite' : s.type === 'API' ? '60 calls a minute' : 'n/a'],
    ['Sign-in', s.type === 'API' ? 'API key in secrets vault' : s.kind === 'Internal' ? 'CII network only' : 'Public'], ['robots.txt', web ? 'Respected' : 'n/a'],
    ['Keeps documents', s.fresh], ['Added this week', s.docs ? Math.round(s.docs * 0.012).toLocaleString('en-IN') + ' documents' : 'Live'], ['Cited in answers', s.docs ? (s.pri * 3.1).toFixed(1) + '% last month' : 'Unverified label'],
    ['Sectors tagged', s.kind === 'Internal' ? 'All 129 sectors' : 'Trade, Manufacturing'], ['Last error', s.h === 'down' ? '14 Dec 16:02 · 0 items parsed' : s.h === 'warn' ? 'Timeout after 30 s' : 'None in 30 days'],
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingRight: 40 }}>
        <span style={{ width: 44, height: 44, borderRadius: 13, background: '#eef3fc', color: 'var(--cii)', display: 'grid', placeItems: 'center' }}><I size={19} /></span>
        <div style={{ flex: 1 }}><div className="h2" style={{ fontSize: 20 }}>{s.name}</div><div className="muted" style={{ fontSize: 13 }}>{s.kind === 'Internal' ? 'CII internal' : 'External'} · {s.type} · {s.where}</div></div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Pill h={s.on ? s.h : 'paused'} /><span className="meta">Owner: {s.owner}</span>
      </div>
      {s.note && <div style={{ display: 'flex', gap: 10, padding: 12, borderRadius: 12, background: s.h === 'down' ? '#fdecec' : '#fff7e6', color: s.h === 'down' ? '#9b1218' : '#8a4b0b', fontSize: 13 }}><AlertTriangle size={15} style={{ flex: 'none', marginTop: 1 }} />{s.note}</div>}

      <div>
        <div className="meta" style={{ marginBottom: 8 }}>Last 24 runs</div>
        <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 46 }}>
          {s.runs.map((v, i) => <motion.span key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.015 }} title={v ? 'Succeeded' : 'Failed'} style={{ flex: 1, height: v ? `${v * 100}%` : '100%', transformOrigin: 'bottom', borderRadius: 3, background: v === 0 ? '#d71f26' : v < 0.6 ? '#f59e0b' : 'var(--cii)', opacity: v === 0 ? 0.9 : 0.75 }} />)}
        </div>
        <div className="meta" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span>Last read {s.last}</span><span>Next {s.next}</span></div>
      </div>

      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field l="How often to read"><select className="adm-in" value={s.every} onChange={e => upd({ every: e.target.value })}>{['Every 15 min', 'Every 30 min', 'Hourly', 'Every 2 h', 'Every 6 h', 'Daily, 02:00', 'Daily', 'Weekly', 'On upload', 'Live, per question', s.every].filter((v, i, a) => a.indexOf(v) === i).map(o => <option key={o}>{o}</option>)}</select></Field>
        <Field l="Priority in answers" hint="Higher sources win when two disagree"><div style={{ height: 38, display: 'flex', alignItems: 'center' }}><PriDots p={s.pri} onSet={n => upd({ pri: n })} /><span className="meta" style={{ marginLeft: 10 }}>{['', 'Low', 'Below normal', 'Normal', 'High', 'Highest'][s.pri]}</span></div></Field>
        <Field l="Freshness rule" hint="Dated vs undated information"><select className="adm-in" value={s.fresh} onChange={e => upd({ fresh: e.target.value })}>{[s.fresh, 'Newest wins', 'Keep 12 months', 'Keep 24 months', 'Keep all', 'Drop after closing date'].filter((v, i, a) => a.indexOf(v) === i).map(o => <option key={o}>{o}</option>)}</select></Field>
        <Field l="Who can see answers from it"><select className="adm-in" defaultValue="All plans"><option>All plans</option><option>Plus and above</option><option>Connect and above</option><option>CII staff only</option></select></Field>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, padding: '12px 0', borderTop: '1px solid var(--line-2)', borderBottom: '1px solid var(--line-2)' }}>
        <Lock size={14} /><span style={{ flex: 1 }}>Mask personal data and read only with the sovereign model</span><Toggle on={!!s.mask} onChange={v => upd({ mask: v })} />
      </div>
      {s.type === 'Website' && (
        <div>
          <div className="meta" style={{ marginBottom: 6 }}>Crawl rules</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, background: 'var(--side)', borderRadius: 12, padding: 12, lineHeight: 1.7 }}>
            <div><span style={{ color: 'var(--green)' }}>allow</span> /notifications/*  /circulars/*  *.pdf</div>
            <div><span style={{ color: '#d71f26' }}>skip </span> /archive/before-2020/*  /hindi/* (read via translation)</div>
            <div><span style={{ color: 'var(--cii)' }}>stop </span> after 3 failures, alert Policy team</div>
          </div>
        </div>
      )}
      <div>
        <div className="meta" style={{ marginBottom: 6 }}>{web ? 'Domains it reads' : 'Where it reads from'} · {doms.length}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          <AnimatePresence initial={false}>
            {doms.map(d => (
              <motion.span key={d} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} className="chip line" style={{ height: 28, gap: 6, fontFamily: 'var(--mono)', fontSize: 11.5 }}>
                {d}<button aria-label={'Remove ' + d} title="Stop reading this domain" onClick={() => { setDoms(x => x.filter(y => y !== d)); setDropped(d) }} style={{ color: 'var(--mute)', display: 'flex' }}><X size={11} /></button>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <input className="adm-in" style={{ height: 34, fontSize: 12.5 }} placeholder={web ? 'Add a domain, e.g. commerce.gov.in' : 'Add an endpoint or folder'} value={dom} onChange={e => setDom(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && dom.trim()) { setDoms(x => [...x, dom.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')]); setDom('') } }} />
          <button className="btn ghost sm" style={{ height: 34 }} disabled={!dom.trim()} onClick={() => { setDoms(x => [...x, dom.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')]); setDom('') }}><Plus size={13} /> Add</button>
        </div>
        <AnimatePresence>{dropped && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, fontSize: 12.5, color: '#8a4b0b', background: '#fff7e6', borderRadius: 10, padding: '8px 10px' }}>
            <AlertTriangle size={13} /><span style={{ flex: 1 }}>{dropped} removed. Its documents leave answers after the next read.</span>
            <button style={{ fontWeight: 500, color: 'var(--cii)' }} onClick={() => { setDoms(x => [...x, dropped]); setDropped(null) }}>Undo</button>
          </motion.div>
        )}</AnimatePresence>
      </div>

      <div>
        <div className="meta" style={{ marginBottom: 6 }}>Properties</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid var(--line-2)', borderRadius: 12, overflow: 'hidden' }}>
          {props.map(([k, v], i) => (
            <div key={k} style={{ padding: '8px 10px', borderTop: i > 1 ? '1px solid var(--line-2)' : 'none', borderLeft: i % 2 ? '1px solid var(--line-2)' : 'none', minWidth: 0 }}>
              <div className="meta" style={{ fontSize: 10 }}>{k}</div><div className="ell" style={{ fontSize: 12.5, color: k === 'Last error' && s.h === 'down' ? '#d71f26' : undefined }} title={v}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="meta" style={{ marginBottom: 6 }}>Latest documents</div>
        {(SAMPLES[s.id] ?? [s.name + ': update ' + (s.docs % 97), s.name + ': circular ' + (s.docs % 41), s.name + ': report ' + (s.docs % 13)]).map((d, i) => (
          <div key={d} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, padding: '6px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
            <FileText size={13} color="var(--mute)" /><span className="ell" style={{ flex: 1 }}>{d}</span><span className="meta">{['Today', 'Yesterday', '12 Dec'][i] ?? ''}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn primary" disabled={run === 'run'} onClick={() => { setRun('run'); setTimeout(() => { setRun('done'); upd({ last: 'Just now', h: s.h === 'down' ? 'warn' : s.h }) }, 2200) }}>
          {run === 'run' ? <><Loader2 size={14} className="spin" /> Reading…</> : run === 'done' ? <><Check size={14} /> {s.h === 'down' ? '0 new, still failing' : '14 new documents'}</> : <><Play size={14} /> Read now</>}
        </button>
        <button className="btn ghost" onClick={() => upd({ on: !s.on, h: s.on ? 'paused' : 'ok' })}>{s.on ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Resume</>}</button>
      </div>

      <div style={{ border: '1px solid #f3b4b6', borderRadius: 14, padding: 14, background: '#fffafa' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <AlertTriangle size={16} color="#d71f26" />
          <span style={{ flex: 1 }}><b style={{ fontWeight: 500, color: '#9b1218' }}>Danger zone</b><span className="muted" style={{ display: 'block', fontSize: 12 }}>Removing un-indexes every document from this source. Answers stop citing it straight away.</span></span>
          {!confirm && <button className="btn sm" onClick={() => setConfirm(true)} style={{ background: '#fff', color: '#d71f26', border: '1px solid #f3b4b6' }}><Trash2 size={13} /> Remove source</button>}
        </div>
        <AnimatePresence>{confirm && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 12.5, color: '#9b1218', margin: '12px 0 8px', lineHeight: 1.5 }}>
              {s.docs ? s.docs.toLocaleString('en-IN') + ' documents will be deleted from the index. ' : ''}{s.pri >= 4 ? 'This is a high-priority source: answers on ' + (s.kind === 'Internal' ? 'CII topics' : 'government rules') + ' will get weaker. ' : ''}Pausing keeps everything and can be undone.
            </div>
            <Field l={<>Type <b style={{ fontWeight: 600 }}>{s.name}</b> to confirm</>}><input className="adm-in" autoFocus value={typed} onChange={e => setTyped(e.target.value)} style={{ borderColor: '#f3b4b6' }} /></Field>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
              <button className="btn ghost sm" onClick={() => { setConfirm(false); setTyped('') }}>Keep it</button>
              {s.on && <button className="btn ghost sm" onClick={() => { upd({ on: false, h: 'paused' }); setConfirm(false); setTyped('') }}><Pause size={12} /> Pause instead</button>}
              <button className="btn sm" disabled={typed !== s.name} onClick={remove} style={{ background: typed === s.name ? '#d71f26' : '#f3b4b6', color: '#fff' }}><Trash2 size={12} /> Remove for good</button>
            </div>
          </motion.div>
        )}</AnimatePresence>
      </div>
    </div>
  )
}

function AddSource({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (s: Source) => void }) {
  const [type, setType] = useState<SourceType | null>(null)
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [kind, setKind] = useState<'Internal' | 'External'>('External')
  const [every, setEvery] = useState('Daily')
  const [pri, setPri] = useState<1 | 2 | 3 | 4 | 5>(3)
  const [mask, setMask] = useState(false)
  const [checks, setChecks] = useState(0)
  const reset = () => { setType(null); setUrl(''); setName(''); setChecks(0); setKind('External'); setEvery('Daily'); setPri(3); setMask(false) }
  const close = () => { onClose(); setTimeout(reset, 300) }
  const T = TYPES.find(t => t.t === type)
  const CHECKS = type === 'Website' ? ['Site is reachable', 'robots.txt allows reading', 'Found a sitemap with 1,240 pages', 'Read 3 sample pages and 2 PDFs'] : type === 'API' ? ['Endpoint answers', 'API key accepted', 'Schema mapped: title, date, body, link', 'Read 20 sample records'] : ['Source is reachable', 'Format recognised', 'Read sample items']
  const check = () => { setChecks(0); CHECKS.forEach((_, i) => setTimeout(() => setChecks(i + 1), 500 + i * 550)) }
  const host = (() => { try { return new URL(url).hostname.replace('www.', '') } catch { return url } })()
  return (
    <Modal open={open} onClose={close} w={640}>
      <div className="meta">Add a data source</div>
      <div className="h2" style={{ fontSize: 22, margin: '4px 0 16px' }}>{type ? 'Tell CII AI where to read' : 'What kind of source?'}</div>
      <AnimatePresence mode="wait">
        {!type ? (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -10 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {TYPES.map((t, i) => {
              const I = TYPE_ICON[t.t]
              return (
                <motion.button key={t.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -2 }} onClick={() => { setType(t.t); setKind(t.t === 'Database' || t.t === 'Upload' ? 'Internal' : 'External'); setMask(t.t === 'Database' || t.t === 'Upload') }}
                  className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', boxShadow: 'none' }}>
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: '#eef3fc', color: 'var(--cii)', display: 'grid', placeItems: 'center' }}><I size={16} /></span>
                  <span><span style={{ display: 'block', fontWeight: 500 }}>{t.t}</span><span className="muted" style={{ fontSize: 12 }}>{t.d}</span></span>
                </motion.button>
              )
            })}
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease }} style={{ display: 'grid', gap: 12 }}>
            <Field l={type === 'Website' || type === 'Feed' || type === 'API' ? 'Address' : 'Where'}>
              <input className="adm-in" autoFocus value={url} placeholder={T!.ph} onChange={e => { setUrl(e.target.value); setChecks(0) }} onBlur={() => !name && url && setName(host)} />
            </Field>
            {type === 'API' && <Field l="API key" hint="Stored in the secrets vault; staff never see it again"><input className="adm-in" type="password" placeholder="••••••••••••" /></Field>}
            <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 10 }}>
              <Field l="Name members will see in sources"><input className="adm-in" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. IBEF sector reports" /></Field>
              <Field l="Belongs to"><div className="seg" style={{ height: 38 }}>{(['Internal', 'External'] as const).map(k => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)} style={{ flex: 1 }}>{kind === k && <motion.span layoutId="add-k" className="seg-pill" transition={spring} />}{k === 'Internal' ? 'CII' : 'External'}</button>)}</div></Field>
              <Field l="How often to read"><select className="adm-in" value={every} onChange={e => setEvery(e.target.value)}>{['Every 15 min', 'Hourly', 'Every 6 h', 'Daily', 'Weekly', 'On upload'].map(o => <option key={o}>{o}</option>)}</select></Field>
              <Field l="Priority in answers"><div style={{ height: 38, display: 'flex', alignItems: 'center', gap: 10 }}><PriDots p={pri} onSet={setPri} /><span className="meta">{['', 'Low', 'Below normal', 'Normal', 'High', 'Highest'][pri]}</span></div></Field>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}><Lock size={14} /><span style={{ flex: 1 }}>Contains personal or confidential data (mask it, sovereign model only)</span><Toggle on={mask} onChange={setMask} /></div>
            <div style={{ background: 'var(--side)', borderRadius: 14, padding: 14, minHeight: 60 }}>
              {checks === 0 ? <button className="btn ghost sm" disabled={!url} onClick={check}><Search size={13} /> Check the source</button> : CHECKS.map((c, i) => (
                <motion.div key={c} initial={{ opacity: 0, y: 4 }} animate={{ opacity: i < checks ? 1 : 0.35, y: 0 }} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, padding: '3px 0' }}>
                  {i < checks ? <Check size={14} color="var(--green)" /> : <Loader2 size={14} className="spin" />}{c}
                </motion.div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => { setType(null); setChecks(0) }}>Back</button>
              <button className="btn primary" disabled={checks < CHECKS.length} onClick={() => {
                onAdd({ id: 'n' + Date.now(), name: name || host || T!.t, kind, type, where: url || T!.ph, method: type === 'Website' ? 'Scrape' : type === 'API' ? 'API pull' : type, every, last: 'Running now', next: every.toLowerCase(), docs: 0, pri, h: 'new', on: true, fresh: 'Newest wins', mask, owner: 'Ananya Rao', runs: Array.from({ length: 24 }, () => 0.8) })
                setTimeout(reset, 300)
              }}>Add and start reading</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}

