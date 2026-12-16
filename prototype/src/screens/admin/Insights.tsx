import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Plus, Download, Play, RefreshCw, Check, ThumbsUp, ThumbsDown, Pencil, Trash2, Link2, Sparkles, Loader2, AlertTriangle, ChevronDown } from 'lucide-react'
import { stagger, rise } from '../../ui/kit'
import { SECTORS } from '../../ui/profileOptions'
import { Head, Kpi, Table, Row, Modal, Field, Toggle, SearchBox, FilePick, useToast } from './ui'

/* CII Insights: the explainer video library members see on Home and Insights. Each video is transcribed and indexed so
   members can "Ask CII AI" about it. Titles are the live portal's public Insights videos; counts are sample numbers. */

type AI = 'Ready' | 'Processing' | 'Failed'
type V = { id: string; t: string; d: string; im: string; dur: string; sec: string[]; on: boolean; ai: AI; pdf?: string; docs: string[]; web: string[]; views: number; up: number; down: number; asks: number; date: string; who: 'All members' | 'Plus and above' | 'Connect only' }

const V0: V[] = [
  { id: 'wb', t: 'West Bengal Investment Policy 2026: Key Incentives', d: 'WBIP 2026, in force from 9 May, rewards jobs and investment in priority sectors with capital and interest subsidies.', im: 'skyline', dur: '01:55', sec: ['Defence', 'Automobiles', 'Textiles & Apparel', 'Food Processing'], on: true, ai: 'Ready', docs: ['WBIP-2026-notification.pdf'], web: ['wbidc.com'], views: 3120, up: 214, down: 6, asks: 488, date: '4 Dec', who: 'All members' },
  { id: 'gcc', t: 'GCCs Are Coming to Your City: Is Your Business Ready?', d: 'India hosts 2,100+ Global Capability Centres. What that means for suppliers and services firms in tier-2 cities.', im: 'summit', dur: '01:32', sec: ['IT enabled Services & e-Commerce', 'Services'], on: true, ai: 'Ready', pdf: 'GCC-explainer.pdf', docs: [], web: [], views: 2410, up: 160, down: 9, asks: 302, date: '1 Dec', who: 'All members' },
  { id: 'bis', t: 'BIS Quality Control Orders: What’s Changed for Your Business', d: 'No BIS licence, no ISI mark, no entry. Which products the new QCOs cover and the deadlines.', im: 'qc', dur: '01:21', sec: ['Manufacturing', 'Regulatory Affairs'], on: true, ai: 'Ready', pdf: 'QCO-list.pdf', docs: ['QCO-schedule.xlsx'], web: ['bis.gov.in'], views: 4870, up: 351, down: 12, asks: 911, date: '28 Nov', who: 'All members' },
  { id: 'cbam', t: 'CBAM: Why Carbon Is Now Part of Your Export Price', d: 'The EU’s carbon border tax moves to the payment phase. How to estimate embedded emissions for steel and aluminium.', im: 'port', dur: '01:37', sec: ['Exports & Imports', 'Steel & Non-Ferrous Metals', 'Climate Change'], on: true, ai: 'Ready', docs: ['CBAM-default-values.pdf', 'Emissions-template.xlsx'], web: ['taxation-customs.ec.europa.eu'], views: 5230, up: 402, down: 15, asks: 1204, date: '24 Nov', who: 'All members' },
  { id: 'delhi', t: 'Delhi Industrial Policy 2026: What It Means for Your Business', d: 'Land, power and approval changes for units in Delhi’s industrial areas.', im: 'owner', dur: '01:21', sec: ['Micro, Medium & Small Scale Industry'], on: true, ai: 'Processing', docs: [], web: [], views: 980, up: 61, down: 3, asks: 0, date: '15 Dec', who: 'All members' },
  { id: 'eu', t: 'India-EU Trade Deal: Is Your Export Ready for Zero Duty?', d: 'Which tariff lines go to zero, rules of origin, and what to fix in your paperwork first.', im: 'textile', dur: '01:44', sec: ['International Trade Policy', 'Textiles & Apparel', 'Leather and Leather Products'], on: true, ai: 'Ready', pdf: 'FTA-tariff-lines.pdf', docs: [], web: [], views: 3655, up: 280, down: 8, asks: 655, date: '19 Nov', who: 'Plus and above' },
  { id: 'us', t: 'US Tariffs on Indian Exports: What You Actually Pay Today', d: 'Stacked duties by product, with worked examples for auto parts, forgings and textiles.', im: 'forge', dur: '02:13', sec: ['Auto Components', 'Exports & Imports'], on: true, ai: 'Failed', docs: ['HTS-rates.xlsx'], web: [], views: 6102, up: 433, down: 21, asks: 1380, date: '12 Nov', who: 'All members' },
  { id: 'solar', t: 'Rooftop Solar for Factories: The Real Payback', d: 'Net metering, open access and the subsidy for MSMEs, with a 50 kW example.', im: 'solar', dur: '01:48', sec: ['Renewable Energy', 'Micro, Medium & Small Scale Industry'], on: false, ai: 'Ready', docs: [], web: [], views: 0, up: 0, down: 0, asks: 0, date: 'Draft', who: 'All members' },
]

const AIC: Record<AI, { c: string; bg: string }> = { Ready: { c: '#15803d', bg: '#ecfdf3' }, Processing: { c: '#0b3d91', bg: '#eef3fc' }, Failed: { c: '#d71f26', bg: '#fdecec' } }
const csv = (rows: V[]) => {
  const s = ['Title,Sectors,Status,AI chat,Views,Likes,Dislikes,Questions asked', ...rows.map(v => [`"${v.t}"`, `"${v.sec.join('; ')}"`, v.on ? 'Active' : 'Inactive', v.ai, v.views, v.up, v.down, v.asks].join(','))].join('\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = 'cii-insights.csv'; a.click()
}

export default function Insights() {
  const [list, setList] = useState(V0)
  const [q, setQ] = useState('')
  const [sec, setSec] = useState('All sectors')
  const [st, setSt] = useState<'All' | 'Active' | 'Inactive'>('All')
  const [edit, setEdit] = useState<V | 'new' | null>(null)
  const [del, setDel] = useState<V | null>(null)
  const [say, toast] = useToast()
  const upd = (id: string, f: Partial<V>) => setList(x => x.map(v => (v.id === id ? { ...v, ...f } : v)))
  const reprocess = (v: V) => { upd(v.id, { ai: 'Processing' }); say('Re-indexing ' + v.t.slice(0, 32) + '…'); setTimeout(() => upd(v.id, { ai: 'Ready', asks: v.asks }), 3200) }
  useEffect(() => { const t = setTimeout(() => upd('delhi', { ai: 'Ready' }), 6000); return () => clearTimeout(t) }, [])
  const used = Array.from(new Set(list.flatMap(v => v.sec))).sort()
  const shown = list.filter(v => (st === 'All' || (st === 'Active') === v.on) && (sec === 'All sectors' || v.sec.includes(sec)) && (!q || (v.t + v.d).toLowerCase().includes(q.toLowerCase())))
  const cols = '64px minmax(0,1.6fr) minmax(0,1fr) 76px 104px 92px 70px 64px'
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Content" t="Insights" d="The explainer videos members see on Home and in Insights. Each one is transcribed and indexed, so members can ask CII AI about it."
        right={<div style={{ display: 'flex', gap: 8 }}><button className="btn ghost sm" onClick={() => csv(shown)}><Download size={14} /> Export</button><button className="btn primary sm" onClick={() => setEdit('new')}><Plus size={14} /> Add insight</button></div>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Videos" v={list.length} d={`${list.filter(v => v.on).length} active · ${list.filter(v => !v.on).length} inactive`} tone="var(--mute)" />
        <Kpi l="Views · 30 days" v={list.reduce((a, v) => a + v.views, 0)} d="+22% on last month" spark={[14, 16, 17, 19, 21, 24, 26]} />
        <Kpi l="Questions asked about videos" v={list.reduce((a, v) => a + v.asks, 0)} d="Ask CII AI under a video" />
        <Kpi l="Liked" v={Math.round((list.reduce((a, v) => a + v.up, 0) / Math.max(1, list.reduce((a, v) => a + v.up + v.down, 0))) * 100)} s="%" d="Likes over likes + dislikes" />
        <Kpi l="AI indexing" v={list.filter(v => v.ai === 'Ready').length} s={'/' + list.length} d={list.some(v => v.ai === 'Failed') ? '1 failed · re-run it' : 'All ready'} tone={list.some(v => v.ai === 'Failed') ? '#d71f26' : 'var(--green)'} />
      </motion.div>

      <motion.div variants={rise} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <SearchBox v={q} set={setQ} ph="Search videos by title or description" />
        <select className="adm-in" style={{ height: 34, width: 'auto', fontSize: 13 }} value={sec} onChange={e => setSec(e.target.value)} aria-label="Sector"><option>All sectors</option>{used.map(s => <option key={s}>{s}</option>)}</select>
        <select className="adm-in" style={{ height: 34, width: 'auto', fontSize: 13 }} value={st} onChange={e => setSt(e.target.value as typeof st)} aria-label="Status">{['All', 'Active', 'Inactive'].map(s => <option key={s}>{s}</option>)}</select>
      </motion.div>

      <motion.div variants={rise}>
        <Table cols={[['', '64px'], ['Video', 'minmax(0,1.6fr)'], ['Sectors', 'minmax(0,1fr)'], ['Status', '76px'], ['AI chat', '104px'], ['Reactions', '92px'], ['Asked', '70px'], ['', '64px']]}>
          <AnimatePresence initial={false}>
            {shown.map(v => (
              <Row key={v.id} cols={cols}>
                <span style={{ position: 'relative', width: 56, height: 36, borderRadius: 8, overflow: 'hidden', background: '#e7e5e0' }}>
                  <img src={'../img/p-' + v.im + '.jpg'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: v.on ? 1 : 0.4 }} />
                  <span style={{ position: 'absolute', right: 3, bottom: 2, fontSize: 9, color: '#fff', background: 'rgba(0,0,0,.55)', borderRadius: 4, padding: '0 3px' }}>{v.dur}</span>
                </span>
                <span style={{ minWidth: 0 }}>
                  <span className="ell" style={{ display: 'block', fontWeight: 500 }}>{v.t}</span>
                  <span className="meta ell" style={{ display: 'block' }}>{v.date} · {v.who}{v.pdf ? ' · PDF' : ''}{v.docs.length ? ` · ${v.docs.length} doc${v.docs.length > 1 ? 's' : ''}` : ''}{v.web.length ? ` · ${v.web.length} link` : ''}</span>
                </span>
                <span className="muted ell" style={{ fontSize: 12.5 }} title={v.sec.join(', ')}>{v.sec[0]}{v.sec.length > 1 ? ` +${v.sec.length - 1}` : ''}</span>
                <Toggle on={v.on} label={'Active: ' + v.t} onChange={on => { upd(v.id, { on }); say(`${on ? 'Shown to' : 'Hidden from'} members`) }} />
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="chip" style={{ height: 22, fontSize: 11, background: AIC[v.ai].bg, color: AIC[v.ai].c, gap: 4 }}>
                    {v.ai === 'Processing' ? <Loader2 size={11} className="spin" /> : v.ai === 'Failed' ? <AlertTriangle size={11} /> : <Check size={11} />}{v.ai}
                  </span>
                  {v.ai !== 'Processing' && <button aria-label="Re-index for AI chat" title="Re-index for AI chat" onClick={() => reprocess(v)}><RefreshCw size={12} color="var(--mute)" /></button>}
                </span>
                <span className="meta"><ThumbsUp size={10} /> {v.up} · <ThumbsDown size={10} /> {v.down}</span>
                <span className="meta">{v.asks.toLocaleString('en-IN')}</span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <button aria-label="Edit" onClick={() => setEdit(v)}><Pencil size={14} color="var(--mute)" /></button>
                  <button aria-label="Delete" onClick={() => setDel(v)}><Trash2 size={14} color="#d71f26" /></button>
                </span>
              </Row>
            ))}
          </AnimatePresence>
        </Table>
        {list.some(v => v.ai === 'Failed') && <div className="meta" style={{ marginTop: 8, color: '#d71f26' }}>“US Tariffs…” failed to index: the transcript service timed out on the 02:13 video. Members can watch it but can’t ask about it. Press ↻ to try again.</div>}
      </motion.div>

      <Modal open={!!edit} onClose={() => setEdit(null)} w={680}>
        {edit && <Editor v={edit === 'new' ? null : edit} onSave={v => {
          if (edit === 'new') {
            setList(x => [{ ...v, ai: 'Processing' }, ...x]); say('Uploaded. Transcribing and indexing for AI chat…')
            setTimeout(() => upd(v.id, { ai: 'Ready' }), 5000)
          } else { upd(v.id, v); say('Saved') }
          setEdit(null)
        }} />}
      </Modal>

      <Modal open={!!del} onClose={() => setDel(null)} w={460}>
        {del && (
          <div>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fdecec', display: 'grid', placeItems: 'center', marginBottom: 12 }}><Trash2 size={18} color="#d71f26" /></div>
            <div className="h2" style={{ marginBottom: 6 }}>Delete this video?</div>
            <div className="muted" style={{ fontSize: 13.5, marginBottom: 6 }}>“{del.t}” leaves Home and Insights, and CII AI stops answering from its transcript. {del.views.toLocaleString('en-IN')} views and {del.asks} questions stay in analytics.</div>
            <div className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>To keep it but hide it, turn it inactive instead.</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn ghost sm" onClick={() => { upd(del.id, { on: false }); setDel(null); say('Hidden from members') }}>Make inactive instead</button>
              <button className="btn sm" style={{ background: '#d71f26', color: '#fff' }} onClick={() => { setList(x => x.filter(v => v.id !== del.id)); setDel(null); say('Video deleted') }}>Delete video</button>
            </div>
          </div>
        )}
      </Modal>
      {toast}
    </motion.div>
  )
}

function Editor({ v, onSave }: { v: V | null; onSave: (v: V) => void }) {
  const [src, setSrc] = useState<'file' | 'link'>('file')
  const [video, setVideo] = useState<string[]>(v ? [v.t.slice(0, 24).replace(/\W+/g, '-') + '.mp4'] : [])
  const [url, setUrl] = useState('')
  const [t, setT] = useState(v?.t ?? '')
  const [d, setD] = useState(v?.d ?? '')
  const [sec, setSec] = useState<string[]>(v?.sec ?? [])
  const [sq, setSq] = useState('')
  const [secOpen, setSecOpen] = useState(false)
  const [thumb, setThumb] = useState<string[]>([])
  const [pdf, setPdf] = useState<string[]>(v?.pdf ? [v.pdf] : [])
  const [docs, setDocs] = useState<string[]>(v?.docs ?? [])
  const [web, setWeb] = useState<string[]>(v?.web.length ? v.web : [''])
  const [who, setWho] = useState<V['who']>(v?.who ?? 'All members')
  const [on, setOn] = useState(v?.on ?? true)
  const ok = t.trim().length > 4 && (video.length || url.startsWith('http'))
  const opts = SECTORS.filter(s => !sq || s.toLowerCase().includes(sq.toLowerCase()))
  return (
    <div>
      <div className="h2" style={{ marginBottom: 4 }}>{v ? 'Edit insight' : 'Add insight'}</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 16 }}>The video is transcribed automatically. The transcript, PDF and documents are indexed together so members can ask CII AI about it.</div>
      <div style={{ display: 'grid', gap: 14 }}>
        <Field l="Video">
          <div className="seg" style={{ alignSelf: 'flex-start', marginBottom: 6 }}>{(['file', 'link'] as const).map(k => <button key={k} className={src === k ? 'on' : ''} onClick={() => setSrc(k)}>{k === 'file' ? 'Upload a file' : 'Paste a link'}</button>)}</div>
          {src === 'file' ? <FilePick label="Choose video (MP4, up to 2 GB)" files={video} set={setVideo} /> : <input className="adm-in" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://youtube.com/… or an S3 link" />}
        </Field>
        <Field l={<span style={{ display: 'flex' }}><span style={{ flex: 1 }}>Title</span><span className="meta" style={{ color: t.length > 190 ? '#d71f26' : undefined }}>{t.length}/200</span></span>}>
          <input className="adm-in" value={t} maxLength={200} onChange={e => setT(e.target.value)} placeholder="e.g. Rooftop Solar for Factories: The Real Payback" />
        </Field>
        <Field l={<span style={{ display: 'flex' }}><span style={{ flex: 1 }}>Description</span><span className="meta">{d.length}/1000</span></span>}>
          <textarea className="adm-in" value={d} maxLength={1000} onChange={e => setD(e.target.value)} rows={3} style={{ padding: 10, resize: 'vertical', height: 84 }} placeholder="What a member learns in one or two lines" />
        </Field>
        <Field l="Industry / sector" hint="Members in these sectors see it first on Home.">
          <div style={{ position: 'relative' }}>
            <button className="adm-in" onClick={() => setSecOpen(o => !o)} style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minHeight: 38, height: 'auto', padding: '6px 10px', textAlign: 'left', width: '100%' }}>
              {sec.length === 0 && <span className="muted">Select sectors</span>}
              {sec.map(s => <span key={s} className="chip" style={{ height: 22, fontSize: 11.5 }}>{s}</span>)}
              <ChevronDown size={14} style={{ marginLeft: 'auto' }} />
            </button>
            {secOpen && (
              <div className="card" style={{ position: 'absolute', left: 0, right: 0, top: 'calc(100% + 4px)', zIndex: 5, padding: 8, maxHeight: 240, overflowY: 'auto' }}>
                <input className="adm-in" value={sq} onChange={e => setSq(e.target.value)} placeholder="Search sectors" autoFocus style={{ marginBottom: 6 }} />
                {opts.map(s => (
                  <label key={s} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '5px 4px', fontSize: 13, fontWeight: 400, cursor: 'pointer' }}>
                    <input type="checkbox" checked={sec.includes(s)} onChange={() => setSec(x => (x.includes(s) ? x.filter(y => y !== s) : [...x, s]))} style={{ accentColor: '#0b3d91' }} />{s}
                  </label>
                ))}
              </div>
            )}
          </div>
        </Field>
        <div className="adm-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Field l="Card thumbnail" hint="Taken from the video. Upload only to replace it (171×238, max 512 KB)."><FilePick label="Replace" files={thumb} set={setThumb} /></Field>
          <Field l="PDF attachment" hint="Optional, max 10 MB. Members can download it."><FilePick label="Choose PDF" files={pdf} set={setPdf} /></Field>
        </div>
        <Field l="Supporting documents for AI chat" hint="Up to 10 files, 25 MB each: PDF, Word, Excel, PowerPoint, text. Indexed with the transcript, not shown to members.">
          <FilePick label="Choose files" files={docs} set={setDocs} multi />
        </Field>
        <Field l="Websites" hint="Official pages CII AI may read when answering about this video.">
          {web.map((w, i) => <input key={i} className="adm-in" value={w} onChange={e => setWeb(x => x.map((y, k) => (k === i ? e.target.value : y)))} placeholder="https://…" style={{ marginBottom: 6 }} />)}
          <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => setWeb(x => [...x, ''])}><Link2 size={12} /> Add another</button>
        </Field>
        <div className="adm-grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'end' }}>
          <Field l="Who can watch"><select className="adm-in" value={who} onChange={e => setWho(e.target.value as V['who'])}>{['All members', 'Plus and above', 'Connect only'].map(o => <option key={o}>{o}</option>)}</select></Field>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 10 }}><span style={{ flex: 1, fontSize: 13 }}>Active</span><Toggle on={on} onChange={setOn} label="Active" /></div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 12, borderRadius: 12, background: '#f3f7ff', fontSize: 12.5 }}>
          <Sparkles size={14} color="var(--cii)" style={{ flex: 'none' }} />
          <span>After saving: transcribe (about 1 min per minute of video) → index transcript and documents → “Ask CII AI” appears under the video.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn primary" disabled={!ok} onClick={() => onSave({
            ...(v ?? { id: 'n' + Date.now(), im: ['solar', 'summit', 'port'][Date.now() % 3], dur: '01:40', ai: 'Processing' as AI, views: 0, up: 0, down: 0, asks: 0, date: 'Today' }),
            t, d, sec, on, who, pdf: pdf[0], docs, web: web.filter(Boolean),
          })}><Play size={13} /> {v ? 'Save changes' : 'Upload and index'}</button>
        </div>
      </div>
    </div>
  )
}
