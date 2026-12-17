import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Search, Plus, Check, Users, MessageCircle, ShieldCheck, Clock, Bot, Lock, Gem } from 'lucide-react'
import { usePlan } from '../ui/plan'
import { MVP_WIDGETS, WIDGETS, readBoard, saveBoard, type WidgetDef } from '../ui/widgets'
import { ADVISORS, ABOUT, AdvisorIcon, readMine, saveMine, type AdvisorId } from '../ui/advisors'
import { readBots, type CustomBot } from '../ui/BotBuilder'
import { ease, spring, Planned } from '../ui/kit'
import type { Route } from '../App'

const CATS = ['All', 'Bots', 'Widgets', 'Community', 'Made by you'] as const
type Cat = typeof CATS[number]

/* Bots other members built, reviewed by CII (fictional) */
const COMMUNITY: CustomBot[] = [
  { id: 'c1', name: 'ZED Certification Coach', goal: 'Walks MSMEs through ZED Bronze to Gold, step by step, with the documents each level needs.', style: 'Step-by-step guide', inputs: ['PDF', 'Image'], share: 'community', hue: '#0f9d58', status: 'approved', by: 'CII Centre for Excellence' },
  { id: 'c2', name: 'Export Rules Explainer', goal: 'Explains export rules, incentives and documentation for your HS codes, from CII trade notes and public DGFT sources.', style: 'Quick answers', inputs: ['PDF', 'Word'], share: 'community', hue: '#7b4bc4', status: 'approved', by: 'A member in Ludhiana' },
  { id: 'c4', name: 'Subsidy Finder', goal: 'Matches your company to central and state subsidies and schemes, and lists the documents and deadlines for each.', style: 'Checklist and reminders', inputs: ['PDF', 'Word'], share: 'community', hue: '#0b3d91', status: 'approved', by: 'CII MSME Council' },
  { id: 'c5', name: 'Compliance Assistant', goal: 'Answers GST, labour, BIS and export compliance questions for your products, and turns them into dated tasks.', style: 'Checklist and reminders', inputs: ['PDF', 'Image'], share: 'community', hue: '#188038', status: 'approved', by: 'CII Taxation Council' },
  { id: 'c6', name: 'DPDP Compliance Bot', goal: 'Checks how your company handles personal data against the DPDP Act 2023 and Rules, and drafts notices, consent text and a gap list.', style: 'Step-by-step guide', inputs: ['PDF', 'Word'], share: 'community', hue: '#d71f26', status: 'approved', by: 'A member in Bengaluru' },
  { id: 'c3', name: 'Plant Energy Saver', goal: 'Shares energy-saving practices from CII Green Business Centre case studies, and the schemes that fund them.', style: 'Coach that checks in', inputs: ['PDF', 'Image'], share: 'community', hue: '#00838f', status: 'approved', by: 'CII Green Business Centre' },
]

export default function Library({ go, openBot, start = 'All' }: { go: (r: Route) => void; openBot: (id: AdvisorId) => void; start?: Cat }) {
  const [cat, setCat] = useState<Cat>(start)
  const pl = usePlan()
  const [q, setQ] = useState('')
  const [board, setBoard] = useState<string[]>(readBoard)
  const [mine, setMine] = useState<AdvisorId[]>(readMine)
  const [made, setMade] = useState<CustomBot[]>(readBots)
  useEffect(() => { const on = () => setMade(readBots()); addEventListener('cii-bots', on); return () => removeEventListener('cii-bots', on) }, [])
  const toggleW = (id: string) => setBoard(b => { const n = b.includes(id) ? b.filter(x => x !== id) : [...b, id]; saveBoard(n); return n })
  const toggleB = (id: AdvisorId) => setMine(m => { const n = m.includes(id) ? m.filter(x => x !== id) : [...m, id]; saveMine(n); return n })
  const hit = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase())
  const bots = ADVISORS.filter(a => a.id !== 'cii' && hit(a.name + a.role + ABOUT[a.id].goal))
  const widgets = WIDGETS.filter(w => w.cat !== 'Advisors' && hit(w.name + w.d + w.by))
  const community = COMMUNITY.filter(b => hit(b.name + b.goal))
  const mineMade = made.filter(b => hit(b.name + b.goal))
  const show = (c: Cat) => cat === 'All' || cat === c

  const Section = ({ t, d, children }: { t: string; d: string; children: React.ReactNode }) => (
    <section style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}><span className="h2" style={{ fontSize: 19 }}>{t}</span><span className="muted" style={{ fontSize: 13 }}>{d}</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 14 }}>{children}</div>
    </section>
  )
  const Add = ({ on, onClick, yes, no }: { on: boolean; onClick: () => void; yes: string; no: string }) => (
    <motion.button whileTap={{ scale: 0.95 }} onClick={onClick} className={'chip' + (on ? ' green' : '')} style={{ height: 30, padding: '0 12px', background: on ? undefined : 'var(--ink)', color: on ? undefined : '#fff', border: 'none' }}>
      {on ? <><Check size={12} /> {yes}</> : <><Plus size={12} /> {no}</>}
    </motion.button>
  )
  const Locked = ({ k }: { k: string }) => (
    <>
      <span className="chip line" style={{ height: 26, gap: 5, color: 'var(--cii)' }}><Lock size={11} /> Available on {pl.need(k).short}</span>
      <span style={{ flex: 1 }} />
      <motion.button whileTap={{ scale: 0.95 }} className="btn ghost sm" onClick={() => go('plans')}><Gem size={12} /> Upgrade</motion.button>
    </>
  )
  const lockStyle = (k: string) => (pl.can(k) ? {} : { background: 'linear-gradient(180deg, #fff, #f8f9fc)' })
  const card = { padding: 18, display: 'flex', flexDirection: 'column' as const, gap: 10, boxShadow: 'none' }
  const rise = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.03, duration: 0.35, ease }, whileHover: { y: -3 } })
  const Blob = ({ hue, size = 44 }: { hue: string; size?: number }) => (
    <span style={{ width: size, height: size, borderRadius: '46% 54% 50% 50% / 52% 48% 52% 48%', background: `radial-gradient(120% 120% at 30% 25%, ${hue}cc, ${hue})`, position: 'relative', flex: 'none' }}>
      {[0.34, 0.6].map((x, i) => <span key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: '36%', width: size * 0.1, height: size * 0.16, borderRadius: 4, background: '#fff' }} />)}
    </span>
  )
  const Widget = ({ w, i }: { w: WidgetDef; i: number }) => (
    <motion.div {...rise(i)} className="card" style={{ ...card, ...lockStyle('w:' + w.id) }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', opacity: pl.can('w:' + w.id) ? 1 : 0.62 }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: w.hue + '1a', color: w.hue, display: 'grid', placeItems: 'center', flex: 'none' }}><w.icon size={20} /></span>
        <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>{w.name}</span><span className="muted" style={{ fontSize: 12 }}>Widget · {w.by}{!MVP_WIDGETS.includes(w.id) && <span className="chip line" style={{ height: 18, fontSize: 10, marginLeft: 6 }}>Coming later</span>}</span></span>
      </div>
      <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, flex: 1 }}>{w.d}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {pl.can('w:' + w.id) ? <>
          <span className="meta" style={{ fontSize: 10.5, display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}><Users size={11} /> {w.users} members</span>
          <Add on={board.includes(w.id)} onClick={() => toggleW(w.id)} yes="On your Home" no="Add to Home" />
        </> : <Locked k={'w:' + w.id} />}
      </div>
    </motion.div>
  )
  const Custom = ({ b, i }: { b: CustomBot; i: number }) => (
    <motion.div {...rise(i)} className="card" style={{ ...card, ...(b.status === 'approved' ? lockStyle('bot:community') : {}) }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Blob hue={b.hue} />
        <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>{b.name}</span><span className="muted" style={{ fontSize: 12 }}>Bot · {b.by}</span></span>
      </div>
      <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, flex: 1 }}>{b.goal}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {b.status === 'approved' ? <span className="chip green" style={{ height: 24 }}><ShieldCheck size={11} /> CII approved</span>
          : b.status === 'pending' ? <span className="chip amber" style={{ height: 24 }}><Clock size={11} /> In CII review</span>
          : <span className="chip line" style={{ height: 24 }}>Private</span>}
        {b.status === 'approved' && !pl.can('bot:community') ? <Locked k="bot:community" /> : <>
          <span className="meta" style={{ fontSize: 10.5, flex: 1 }}>{b.style}</span>
          <button className="btn ghost sm" onClick={() => openBot('cii')}><MessageCircle size={12} /> Chat</button>
        </>}
      </div>
    </motion.div>
  )

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h1 className="h1" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}><span className="gtext">Library</span><Planned q="Q2" style={{ fontSize: 12, height: 26 }} /></h1>
          <p className="sub">Bots and widgets in one place. A bot is an advisor for one job, with its own chat. A widget lives on your Home, already filled with your data.</p>
        </div>
        <button className="btn ghost" onClick={() => go('plans')} style={{ gap: 8 }}><Gem size={14} color="var(--cii)" /><span>You're on <b style={{ fontWeight: 600 }}>{pl.info.short}</b></span></button>
        {pl.can('bot:make')
          ? <button className="btn primary" onClick={() => dispatchEvent(new Event('cii-new-bot'))}><Bot size={14} /> Make a bot</button>
          : <button className="btn ghost" onClick={() => go('plans')}><Lock size={14} /> Make a bot · {pl.need('bot:make').short}</button>}
      </div>

      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { k: 'Featured bot', t: 'Policy', d: ABOUT.niti.goal, bg: 'linear-gradient(135deg, #0b3d91, #3b6cf6 70%, #7aa2ff)', icon: <AdvisorIcon id="niti" size={30} />, on: mine.includes('niti'), act: () => toggleB('niti'), yes: 'In your sidebar', no: 'Add to sidebar' },
          { k: 'Featured widget', t: 'Compliance calendar', d: WIDGETS.find(w => w.id === 'compliance')!.d, bg: 'linear-gradient(135deg, #7a0f14, #d71f26 65%, #ff7a6b)', icon: null, on: board.includes('compliance'), act: () => toggleW('compliance'), yes: 'On your Home', no: 'Add to Home' },
        ].map((f, i) => (
          <motion.div key={f.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.5, ease }}
            style={{ borderRadius: 24, padding: 24, minHeight: 170, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#fff', position: 'relative', overflow: 'hidden', background: f.bg }}>
            <span style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.12)' }} />
            <span style={{ fontSize: 11.5, letterSpacing: '.08em', opacity: 0.85 }}>{f.k.toUpperCase()}</span>
            <span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, fontWeight: 500 }}>{f.icon}{f.t}</span>
              <span style={{ display: 'block', opacity: 0.9, fontSize: 14, margin: '6px 0 14px', maxWidth: 420 }}>{f.d}</span>
              <button onClick={f.act} style={{ height: 36, padding: '0 16px', borderRadius: 10, background: '#fff', color: '#141414', fontWeight: 500, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {f.on ? <><Check size={14} /> {f.yes}</> : <><Plus size={14} /> {f.no}</>}
              </button>
            </span>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--sunk)', borderRadius: 12, padding: '0 14px', height: 40, width: 280 }}>
          <Search size={15} color="var(--mute)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search bots and widgets" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14 }} />
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{ position: 'relative', height: 34, padding: '0 14px', borderRadius: 10, fontSize: 13.5, fontWeight: 500, color: cat === c ? 'var(--cii)' : 'var(--ink-2)' }}>
              {cat === c && <motion.span layoutId="lib-cat" transition={spring} style={{ position: 'absolute', inset: 0, borderRadius: 10, background: '#fff', boxShadow: 'inset 0 0 0 1px #e6e3dc' }} />}
              <span style={{ position: 'relative' }}>{c}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        <motion.div key={cat + q} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {show('Bots') && bots.length > 0 && (
            <Section t="Bots by CII" d="Each one does one job, in its own continuous chat">
              {bots.map((a, i) => (
                <motion.div key={a.id} {...rise(i)} className="card" style={{ ...card, ...lockStyle('bot:' + a.id) }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', opacity: pl.can('bot:' + a.id) ? 1 : 0.62 }}>
                    <AdvisorIcon id={a.id} size={44} />
                    <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>{a.name}</span><span className="muted" style={{ fontSize: 12 }}>Bot · {a.role}</span></span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, flex: 1 }}>{ABOUT[a.id].goal}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {pl.can('bot:' + a.id) ? <>
                      <button className="btn ghost sm" onClick={() => openBot(a.id)}><MessageCircle size={12} /> Chat</button>
                      <span style={{ flex: 1 }} />
                      <Add on={mine.includes(a.id)} onClick={() => toggleB(a.id)} yes="In your sidebar" no="Add to sidebar" />
                    </> : <Locked k={'bot:' + a.id} />}
                  </div>
                </motion.div>
              ))}
            </Section>
          )}
          {show('Widgets') && widgets.length > 0 && <Section t="Widgets" d="Live cards for your Home">{widgets.map((w, i) => <Widget key={w.id} w={w} i={i} />)}</Section>}
          {show('Community') && community.length > 0 && <Section t="From the community" d="Built by members and CII centres, reviewed by CII · marketplace on the roadmap for Q2 2027">{community.map((b, i) => <Custom key={b.id} b={b} i={i} />)}</Section>}
          {show('Made by you') && (cat === 'Made by you' || mineMade.length > 0) && (
            <Section t="Made by you" d="Bots you created">
              {mineMade.map((b, i) => <Custom key={b.id} b={b} i={i} />)}
              <motion.button {...rise(0)} className="card" onClick={() => dispatchEvent(new Event('cii-new-bot'))}
                style={{ ...card, alignItems: 'center', justifyContent: 'center', minHeight: 170, borderStyle: 'dashed', background: 'transparent' }}>
                <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><Plus size={18} /></span>
                <span style={{ fontWeight: 500 }}>Make a bot</span><span className="muted" style={{ fontSize: 12.5 }}>Set a goal, a conversation style and what people can upload</span>
              </motion.button>
            </Section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
