import { motion } from 'motion/react'
import { useState } from 'react'
import { Lock, GripVertical, AlertTriangle, ShieldCheck, Server, Cloud, Check } from 'lucide-react'
import { readBots, saveBots, type CustomBot } from '../ui/BotBuilder'
import { NumberRoll, rise, stagger, spring, ease } from '../ui/kit'

const MODELS = [
  { id: 'gemini', n: 'Gemini 3.5 Flash', k: 'Frontier · Google', icon: Cloud },
  { id: 'claude', n: 'Claude Sonnet 5.5', k: 'Frontier · Anthropic', icon: Cloud },
  { id: 'local', n: 'Sovereign LLM', k: 'Self-hosted · India region', icon: Server },
]
const SOURCES0 = [
  { n: 'Govt notifications', fresh: '12 min ago', w: 90, local: false },
  { n: 'CII Policy Advocacy', fresh: '2 h ago', w: 85, local: false },
  { n: 'Knowledge Management', fresh: 'Today', w: 80, local: false },
  { n: 'Intelscribe (event transcripts)', fresh: '1 h ago', w: 70, local: true },
  { n: 'Tenders (MyCII)', fresh: '5 min ago', w: 75, local: false },
  { n: 'Insights videos', fresh: 'Yesterday', w: 50, local: false },
  { n: 'Verified web', fresh: 'Live', w: 40, local: false },
]
const WEEK = [62, 71, 68, 80, 84, 77, 91]

export default function Control() {
  const [model, setModel] = useState('gemini')
  const [speed, setSpeed] = useState(55)
  const [src, setSrc] = useState(SOURCES0)
  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}>
          <div style={{ flex: 1 }}>
            <div className="meta" style={{ marginBottom: 6 }}>CII admin · Control room</div>
            <h1 className="h1">CII controls the intelligence</h1>
            <p className="sub">Switch models, rank sources and watch answer quality, without a developer.</p>
          </div>
          <span className="chip green" style={{ height: 30 }}><ShieldCheck size={13} /> All systems healthy</span>
        </motion.div>

        <motion.div variants={stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 12, marginBottom: 16 }}>
          {[
            { l: 'Answer accuracy (sampled)', v: 91, s: '%', d: '+6 pts this month' },
            { l: 'Median response', v: 3.8, s: ' s', d: 'was 14 s on the POC', dec: 1 },
            { l: 'Weekly active members', v: 1284, s: '', d: '+18% week on week' },
            { l: 'Intros that got a reply', v: 47, s: '%', d: 'tracked since Q1' },
          ].map(k => (
            <motion.div key={k.l} variants={rise} className="card card-pad">
              <div className="meta">{k.l}</div>
              <div className="big-num" style={{ fontSize: 36, margin: '10px 0 6px' }}><NumberRoll to={k.v} decimals={k.dec || 0} />{k.s}</div>
              <div style={{ fontSize: 12.5, color: 'var(--green)' }}>{k.d}</div>
            </motion.div>
          ))}
        </motion.div>

        <BotQueue />

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
          <motion.div variants={rise} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div><div className="h3">Model router</div><div className="meta">Pick per task. Sensitive sources never leave India.</div></div>
            {MODELS.map(m => (
              <button key={m.id} onClick={() => setModel(m.id)} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, border: '1px solid var(--line)', textAlign: 'left' }}>
                {model === m.id && <motion.span layoutId="model" transition={spring} style={{ position: 'absolute', inset: -1, borderRadius: 12, border: '1.5px solid var(--ink)' }} />}
                <m.icon size={16} />
                <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>{m.n}</div><div className="meta">{m.k}</div></div>
                <span style={{ width: 16, height: 16, borderRadius: 8, border: '1.5px solid var(--ink)', display: 'grid', placeItems: 'center' }}>{model === m.id && <motion.span layoutId="radio" style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--ink)' }} />}</span>
              </button>
            ))}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }} className="muted"><span>Faster, cheaper</span><span>Smarter, deeper</span></div>
              <input type="range" min={0} max={100} value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: '100%', accentColor: '#0a0a0a' }} />
              <div className="meta">Est. cost ₹{(0.4 + speed * 0.018).toFixed(2)} per answer · {(2 + speed * 0.05).toFixed(1)} s median</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, background: 'var(--bg)', borderRadius: 10, padding: 10 }}>
              <Lock size={14} /> Rule: Intelscribe and member data are always answered by the sovereign model.
            </div>
          </motion.div>

          <motion.div variants={rise} className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px 10px' }}><div className="h3">Source registry</div><div className="meta">Drag the weight to change how much each source counts</div></div>
            {src.map((s, i) => (
              <div key={s.n} style={{ display: 'grid', gridTemplateColumns: '16px minmax(0,1fr) 110px', gap: 10, padding: '10px 20px', borderTop: '1px solid var(--line-2)', alignItems: 'center' }}>
                <GripVertical size={14} color="var(--faint)" />
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13.5, display: 'flex', gap: 6, alignItems: 'center' }}>{s.n}{s.local && <Lock size={11} />}</div>
                  <div className="meta" style={{ fontSize: 10.5 }}>Refreshed {s.fresh}</div>
                </div>
                <input type="range" min={0} max={100} value={s.w} onChange={e => setSrc(v => v.map((x, k) => k === i ? { ...x, w: +e.target.value } : x))} style={{ accentColor: '#0a0a0a' }} aria-label={s.n + ' weight'} />
              </div>
            ))}
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--line-2)' }}><button className="btn ghost sm">+ Add a data source</button></div>
          </motion.div>

          <motion.div variants={rise} className="card card-pad">
            <div className="h3">Answer quality, last 7 days</div>
            <div className="meta" style={{ marginBottom: 16 }}>Share of sampled answers rated correct and complete</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 140 }}>
              {WEEK.map((v, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <span className="meta" style={{ fontSize: 10 }}>{v}</span>
                  <motion.div initial={{ height: 0 }} animate={{ height: v * 1.2 }} transition={{ delay: 0.3 + i * 0.06, duration: 0.7, ease }}
                    style={{ width: '100%', borderRadius: 6, background: i === WEEK.length - 1 ? 'var(--ink)' : 'repeating-linear-gradient(135deg, #d6d3d1 0 2px, #f4f4f2 2px 6px)' }} />
                  <span className="meta" style={{ fontSize: 10 }}>{'MTWTFSS'[i]}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={rise} className="card card-pad">
            <div className="h3">Needs review</div>
            <div className="meta" style={{ marginBottom: 12 }}>Flagged by members or by the evaluator</div>
            {[
              ['Answer cited a 2024 tariff rate', 'Policy · 2 thumbs down'],
              ['Intro sent to an inactive contact', 'Connect · bounced'],
              ['Political name in an event summary', 'Masking · auto-fixed'],
            ].map(([a, b]) => (
              <div key={a} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: '1px solid var(--line-2)', alignItems: 'center' }}>
                <AlertTriangle size={14} color="var(--amber)" />
                <div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 500 }}>{a}</div><div className="meta">{b}</div></div>
                <button className="btn ghost sm">Review</button>
              </div>
            ))}
          </motion.div>
        </div>
        <div className="meta" style={{ marginTop: 16 }}>The full admin (companies, seats, plans, Insights, prompts, consent) follows the current portal and will be added here.</div>
      </motion.div>
    </div>
  )
}

/* Community bots wait here until CII approves them for the Library, and then for the public */
function BotQueue() {
  const seed: CustomBot[] = [
    { id: 'q1', name: 'GeM Seller Onboarding', goal: 'Gets an MSME listed and bidding on GeM in a week.', style: 'Step-by-step guide', inputs: ['PDF'], share: 'community', hue: '#f29900', status: 'pending', by: 'A member in Pune' },
    { id: 'q2', name: 'Textile Export Pricing', goal: 'Works out landed price and margin for garment exports to the EU and UK.', style: 'Quick answers', inputs: ['PDF', 'Word'], share: 'community', hue: '#7b4bc4', status: 'pending', by: 'CII Textiles Council' },
  ]
  const [items, setItems] = useState<(CustomBot & { verdict?: 'members' | 'public' | 'no' })[]>(() => [...readBots().filter(b => b.status === 'pending'), ...seed])
  const decide = (id: string, v: 'members' | 'public' | 'no') => {
    setItems(x => x.map(b => (b.id === id ? { ...b, verdict: v } : b)))
    if (v !== 'no') saveBots(readBots().map(b => (b.id === id ? { ...b, status: 'approved' } : b)))
  }
  return (
    <motion.div variants={rise} className="card card-pad" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1 }}><div className="h3">Community bots waiting for review</div><div className="meta">Members built these. Approve for members, or feature them publicly.</div></div>
        <span className="chip amber">{items.filter(b => !b.verdict).length} pending</span>
      </div>
      {items.map((b, i) => (
        <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
          <span style={{ width: 36, height: 36, borderRadius: '46% 54% 50% 50% / 52% 48% 52% 48%', background: b.hue, position: 'relative', flex: 'none' }}>{[0.34, 0.6].map((x, k) => <span key={k} style={{ position: 'absolute', left: `${x * 100}%`, top: '36%', width: 3.5, height: 5.5, borderRadius: 3, background: '#fff' }} />)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 500 }}>{b.name} <span className="muted" style={{ fontWeight: 400, fontSize: 12.5 }}>· by {b.by} · {b.style}</span></div>
            <div className="muted" style={{ fontSize: 12.5 }}>{b.goal} Accepts: {b.inputs.join(', ')}.</div>
          </div>
          {b.verdict ? (
            <span className={'chip ' + (b.verdict === 'no' ? 'line' : 'green')}>{b.verdict === 'no' ? 'Sent back with notes' : b.verdict === 'public' ? <><Check size={12} /> Approved and featured publicly</> : <><Check size={12} /> Approved for members</>}</span>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn ghost sm" onClick={() => decide(b.id, 'no')}>Send back</button>
              <button className="btn ghost sm" onClick={() => decide(b.id, 'members')}>Approve for members</button>
              <button className="btn primary sm" onClick={() => decide(b.id, 'public')}>Approve and feature</button>
            </div>
          )}
        </div>
      ))}
    </motion.div>
  )
}
