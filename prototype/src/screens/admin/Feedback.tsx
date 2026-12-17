import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ThumbsDown, ThumbsUp, Lightbulb, Bug, Search, MessageSquare, Smartphone, Mail, Globe, ChevronDown } from 'lucide-react'
import { stagger, rise, spring, ease } from '../../ui/kit'
import { Head, Kpi, Spark, Pill, type Health, AnalyticsNote } from './ui'

/* Member feedback: thumbs on answers, comments, feature requests and bug reports, from every channel. Fictional members. */
type Kind = 'Bad answer' | 'Good answer' | 'Feature request' | 'Bug' | 'Missing content'
type Status = 'New' | 'Looking into it' | 'Planned' | 'Fixed' | 'Closed'
const KIND: Record<Kind, { I: typeof Bug; c: string }> = {
  'Bad answer': { I: ThumbsDown, c: '#d71f26' }, 'Good answer': { I: ThumbsUp, c: '#15803d' }, 'Feature request': { I: Lightbulb, c: '#0b3d91' }, Bug: { I: Bug, c: '#b45309' }, 'Missing content': { I: Search, c: '#7b4bc4' },
}
const CH = { 'In chat': MessageSquare, WhatsApp: Smartphone, Email: Mail, Website: Globe }
const ST: Record<Status, Health> = { New: 'new', 'Looking into it': 'warn', Planned: 'new', Fixed: 'ok', Closed: 'paused' }

const ITEMS0: { id: number; k: Kind; ch: keyof typeof CH; who: string; plan: string; t: string; q?: string; bot: string; when: string; s: Status }[] = [
  { id: 1, k: 'Bad answer', ch: 'In chat', who: 'Sameer Joshi · Joshi Auto Parts', plan: 'Connect', t: 'It quoted the 2024 duty rate. DGFT changed it last week.', q: 'What is the export duty on steel bars now?', bot: 'Policy', when: '12 min ago', s: 'New' },
  { id: 2, k: 'Feature request', ch: 'WhatsApp', who: 'Bidisha Das · Konark Agro Foods', plan: 'Plus', t: 'Can the morning brief come in Bengali too?', bot: 'CII AI', when: '40 min ago', s: 'New' },
  { id: 3, k: 'Missing content', ch: 'In chat', who: 'Lata Menon · Coastline Seafoods', plan: 'Plus', t: 'Nothing on the new EU seafood traceability rules.', q: 'What does the EU catch certificate change mean for shrimp exports?', bot: 'CII AI', when: '2 h ago', s: 'Looking into it' },
  { id: 4, k: 'Good answer', ch: 'In chat', who: 'Rakesh Gupta · Gupta Precision Forgings', plan: 'Connect', t: 'The CBAM table was exactly what my buyer asked for.', q: 'How do US tariffs and CBAM affect my auto component exports?', bot: 'CII AI', when: '3 h ago', s: 'Closed' },
  { id: 5, k: 'Bug', ch: 'Email', who: 'Imran Qureshi · Qureshi Leather Works', plan: 'Connect', t: 'Uploaded PDF of 40 pages, only the first 10 were read.', bot: 'Business', when: 'Yesterday', s: 'Planned' },
  { id: 6, k: 'Feature request', ch: 'In chat', who: 'Neha Kulkarni · Shakti Polymers', plan: 'Plus', t: 'Let my team share one chat so we don\'t ask the same question twice.', bot: 'CII AI', when: 'Yesterday', s: 'Planned' },
  { id: 7, k: 'Bad answer', ch: 'WhatsApp', who: 'Harpreet Kaur · Kaur Agro Machines', plan: 'Free trial', t: 'Tender list included one that had already closed.', q: 'Any tenders for threshers in Punjab?', bot: 'Tenders', when: '2 days ago', s: 'Fixed' },
  { id: 8, k: 'Good answer', ch: 'In chat', who: 'Karthik Raman · Meridian Textiles', plan: 'Connect', t: 'Intro to the Tiruppur buyer got a reply in a day.', bot: 'Network', when: '2 days ago', s: 'Closed' },
]
const THEMES = [['Answers quote older rules', 34, 'Policy'], ['Wants regional languages (Bengali, Tamil, Marathi)', 21, 'All'], ['Tender alerts should arrive earlier', 17, 'Tenders'], ['Team sharing of chats', 12, 'All'], ['More state-level schemes', 11, 'Policy']] as const

export default function Feedback() {
  const [items, setItems] = useState(ITEMS0)
  const [kind, setKind] = useState<Kind | 'All'>('All')
  const [status, setStatus] = useState<Status | 'Open' | 'All'>('Open')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<number | null>(1)
  const shown = items.filter(i => (kind === 'All' || i.k === kind) && (status === 'All' || (status === 'Open' ? !['Fixed', 'Closed'].includes(i.s) : i.s === status)) && (!q || (i.t + i.who + (i.q ?? '')).toLowerCase().includes(q.toLowerCase())))
  const set = (id: number, s: Status) => setItems(x => x.map(i => (i.id === id ? { ...i, s } : i)))
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Insights" t="Feedback" d="Every thumbs-down, comment and request from members, from the app, WhatsApp and email, in one inbox." />
      <AnalyticsNote />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Answers rated" v={4812} d="7.1% of all answers" tone="var(--mute)" />
        <Kpi l="Thumbs up" v={87} s="%" d="+4 pts this month" spark={[78, 80, 79, 82, 84, 85, 86, 87]} />
        <Kpi l="Net promoter score" v={46} d="Survey, 312 replies" />
        <Kpi l="New this week" v={132} d="41 requests · 9 bugs" tone="var(--mute)" />
        <Kpi l="Median time to fix" v={2.4} dec={1} s=" days" d="Bad answers and bugs" />
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>
        <motion.div variants={rise} className="card" style={{ boxShadow: 'none', overflow: 'hidden' }}>
          <div style={{ padding: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', borderBottom: '1px solid var(--line-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 34, flex: '1 1 200px' }}>
              <Search size={14} color="var(--mute)" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search feedback, members, questions" style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent' }} />
            </div>
            <select className="adm-in" style={{ height: 34, width: 'auto', fontSize: 13 }} value={kind} onChange={e => setKind(e.target.value as Kind)}>
              <option value="All">All types</option>{(Object.keys(KIND) as Kind[]).map(k => <option key={k}>{k}</option>)}
            </select>
            <div className="seg">{(['Open', 'All', 'Fixed'] as const).map(s => <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{status === s && <motion.span layoutId="fb-s" className="seg-pill" transition={spring} />}{s}</button>)}</div>
          </div>
          <AnimatePresence initial={false}>
            {shown.map(i => {
              const K = KIND[i.k], C = CH[i.ch], open = openId === i.id
              return (
                <motion.div key={i.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} style={{ borderTop: '1px solid var(--line-2)' }}>
                  <button onClick={() => setOpenId(open ? null : i.id)} style={{ display: 'flex', gap: 12, padding: '12px 16px', width: '100%', textAlign: 'left', alignItems: 'flex-start' }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: K.c + '14', color: K.c, display: 'grid', placeItems: 'center', flex: 'none' }}><K.I size={14} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500 }}>{i.t}</span>
                      <span className="muted" style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 2 }}><C size={11} />{i.ch} · {i.who} · {i.plan} · {i.bot} · {i.when}</span>
                    </span>
                    <Pill h={ST[i.s]} label={i.s} />
                    <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={14} color="var(--mute)" /></motion.span>
                  </button>
                  <AnimatePresence>{open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease }} style={{ overflow: 'hidden' }}>
                      <div style={{ padding: '0 16px 14px 58px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {i.q && <div style={{ fontSize: 12.5, background: 'var(--side)', borderRadius: 10, padding: 10 }}><span className="meta">Question asked</span><div>{i.q}</div></div>}
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {(['Looking into it', 'Planned', 'Fixed', 'Closed'] as Status[]).map(s => <button key={s} className={'btn sm ' + (i.s === s ? 'primary' : 'ghost')} onClick={() => set(i.id, s)}>{s}</button>)}
                          {i.k === 'Bad answer' && <button className="btn ghost sm">Open in answer review</button>}
                          <button className="btn ghost sm">Reply to member</button>
                        </div>
                      </div>
                    </motion.div>
                  )}</AnimatePresence>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {!shown.length && <div className="muted" style={{ padding: 24, textAlign: 'center', fontSize: 13 }}>Nothing matches these filters.</div>}
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
            <div className="h3">What members keep saying</div>
            <div className="meta" style={{ marginBottom: 8 }}>Grouped automatically from this month's comments</div>
            {THEMES.map(([t, n, b], i) => (
              <div key={t} style={{ padding: '7px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                <div style={{ display: 'flex', fontSize: 13, gap: 8 }}><span style={{ flex: 1 }}>{t}</span><span className="meta">{n}</span></div>
                <span className="meta" style={{ fontSize: 10.5 }}>{b === 'All' ? 'All bots' : b + ' advisor'}</span>
              </div>
            ))}
          </motion.div>
          <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
            <div className="h3">Thumbs up by bot</div>
            <div className="meta" style={{ marginBottom: 8 }}>Share of rated answers</div>
            {[['Network', 93], ['CII AI', 89], ['Tenders', 86], ['Mentor', 85], ['Policy', 81], ['Business', 79]].map(([b, v], i) => (
              <div key={b} style={{ display: 'grid', gridTemplateColumns: '80px minmax(0,1fr) 36px', gap: 10, alignItems: 'center', fontSize: 12.5, padding: '4px 0' }}>
                <span>{b}</span>
                <span style={{ height: 8, background: 'var(--sunk)', borderRadius: 4, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: v + '%' }} transition={{ delay: i * 0.05, duration: 0.6, ease }} style={{ display: 'block', height: '100%', background: (v as number) < 82 ? 'var(--amber)' : 'var(--green)', borderRadius: 4 }} /></span>
                <span className="meta" style={{ textAlign: 'right' }}>{v}%</span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line-2)' }}>
              <span className="meta" style={{ flex: 1 }}>NPS, last 6 months</span><Spark data={[28, 31, 35, 38, 43, 46]} w={90} h={22} color="#15803d" /><b style={{ fontWeight: 500 }}>46</b>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
