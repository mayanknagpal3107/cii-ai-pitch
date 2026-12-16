import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Check, ExternalLink, RotateCcw } from 'lucide-react'
import { stagger, spring, ease } from '../../ui/kit'
import { PLANS, RANK, inr, lakh, readEnt, saveEnt, DEFAULT_ENT, type PlanId } from '../../ui/plan'
import { advisor, type AdvisorId } from '../../ui/advisors'
import { WIDGETS } from '../../ui/widgets'
import { Head, Kpi, Bars, Toggle, Field } from './ui'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const PLUS = [0.4, 0.9, 1.4, 1.9, 2.3, 2.8, 3.1, 3.5, 3.9, 4.3, 4.6, 4.9]
const CONN = [0.6, 1.3, 2.0, 2.8, 3.6, 4.4, 5.0, 5.7, 6.4, 7.0, 7.5, 8.0]

export default function Revenue() {
  const [sub, setSub] = useState<'Analytics' | 'Plans' | 'What each plan unlocks'>('Analytics')
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Business" t="Plans and revenue" d="Who pays, for what, what it costs CII to serve them, and why people leave." />
      <div className="adm-tabs">
        {(['Analytics', 'Plans', 'What each plan unlocks'] as const).map(t => (
          <button key={t} className={sub === t ? 'on' : ''} onClick={() => setSub(t)}>{t}{sub === t && <motion.span layoutId="rev-u" className="u" transition={spring} />}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sub} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
          {sub === 'Analytics' && <Analytics />}
          {sub === 'Plans' && <PlanEditor />}
          {sub === 'What each plan unlocks' && <Unlocks />}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

function Analytics() {
  const funnel = [['Visited ciiai.cii.in', 48200], ['Signed up', 6420], ['Started a trial', 3110], ['Paid', 1160]] as const
  const reasons = [['Not using it enough', 9], ['Company gave me a seat', 5], ['Price', 4], ['Answers not specific to my sector', 3], ['Other', 2]] as const
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(6, minmax(0,1fr))' }}>
        <Kpi l="Monthly recurring revenue" v={12.9} dec={1} p="₹" s=" L" d="+8.1% this month" />
        <Kpi l="Paid members" v={1160} d="742 Plus · 418 Connect" tone="var(--mute)" />
        <Kpi l="Trial to paid" v={37} s="%" d="+5 pts since plans shown in app" />
        <Kpi l="Monthly churn" v={2.0} dec={1} s="%" d="23 cancelled in 30 days" tone="var(--amber)" />
        <Kpi l="Top-ups this month" v={84} d={inr(1_26_000) + ' extra revenue'} />
        <Kpi l="AI cost per paid member" v={71} p="₹" d="5.8% of revenue" />
      </div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ flex: 1 }}><div className="h3">Monthly recurring revenue, 2026</div><div className="meta">₹ lakh · yearly plans counted as 1/12 a month</div></div>
            <span className="meta" style={{ display: 'flex', gap: 12 }}><span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--cii)', marginRight: 5 }} />Connect</span><span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#9db4e0', marginRight: 5 }} />Plus</span></span>
          </div>
          <div style={{ marginTop: 14 }}><Bars data={CONN} stack={PLUS} labels={MONTHS} fmt={v => v.toFixed(1)} h={180} /></div>
        </div>

        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Members by plan</div>
          <div className="meta" style={{ marginBottom: 10 }}>Same split as today's User Details page, plus company seats</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 60px 60px 80px', gap: '0 0', fontSize: 13 }}>
            <span className="meta">Plan</span><span className="meta" style={{ textAlign: 'right' }}>Trial</span><span className="meta" style={{ textAlign: 'right' }}>Paid</span><span className="meta" style={{ textAlign: 'right' }}>Co. seats</span>
            {[['CII AI Plus', 412, 742, 1104], ['CII AI Connect', 186, 418, 536], ['CII AI Intelligence', 0, 0, 0]].map(([n, t, p, c]) => (
              <span key={n as string} style={{ display: 'contents' }}>
                <span style={{ fontWeight: 500, padding: '8px 0', borderTop: '1px solid var(--line-2)' }}>{n}</span>
                {[t, p, c].map((v, i) => <span key={i} style={{ textAlign: 'right', padding: '8px 0', borderTop: '1px solid var(--line-2)', fontFamily: 'var(--mono)', fontSize: 12.5 }}>{(v as number).toLocaleString('en-IN')}</span>)}
              </span>
            ))}
          </div>
          <div className="h3" style={{ marginTop: 18 }}>From visit to paid</div>
          {funnel.map(([l, v], i) => (
            <div key={l} style={{ display: 'grid', gridTemplateColumns: '130px minmax(0,1fr) 60px', gap: 10, alignItems: 'center', fontSize: 12.5, padding: '5px 0' }}>
              <span>{l}</span>
              <span style={{ height: 18, background: 'var(--sunk)', borderRadius: 5, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: Math.max(3, (v / funnel[0][1]) * 100) + '%' }} transition={{ delay: 0.2 + i * 0.08, duration: 0.7, ease }} style={{ display: 'block', height: '100%', background: i === 3 ? 'var(--cii)' : '#9db4e0' }} /></span>
              <span className="meta" style={{ textAlign: 'right' }}>{v.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="card" style={{ boxShadow: 'none', overflow: 'hidden' }}>
          <div style={{ padding: '16px 18px 8px' }}><div className="h3">What each plan earns and costs</div><div className="meta">Per paid member, per month, at current model choices</div></div>
          <div className="adm-row adm-th" style={{ gridTemplateColumns: 'minmax(0,1.2fr) repeat(5, minmax(0,1fr))' }}><span>Plan</span><span>Price</span><span>Tokens given</span><span>Used (avg)</span><span>AI cost</span><span>Margin</span></div>
          {[['CII AI Plus', 625, 10_00_000, 3_80_000, 38], ['CII AI Connect', 1833, 20_00_000, 9_10_000, 96], ['Company seat (Connect)', 1833, 20_00_000, 5_20_000, 54]].map(([n, p, g, u, c]) => (
            <div key={n as string} className="adm-row" style={{ gridTemplateColumns: 'minmax(0,1.2fr) repeat(5, minmax(0,1fr))' }}>
              <span style={{ fontWeight: 500 }}>{n}</span><span className="meta">{inr(p as number)}</span><span className="meta">{lakh(g as number)}</span><span className="meta">{lakh(u as number)}</span><span className="meta">{inr(c as number)}</span>
              <span style={{ color: 'var(--green)', fontWeight: 500 }}>{Math.round((1 - (c as number) / (p as number)) * 100)}%</span>
            </div>
          ))}
          <div className="meta" style={{ padding: '10px 18px 14px' }}>Price is the yearly plan divided by 12. Switching member answers to a cheaper model in Models changes the cost column.</div>
        </div>

        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Why people cancelled</div>
          <div className="meta" style={{ marginBottom: 10 }}>Last 30 days · asked at cancellation</div>
          {reasons.map(([l, v], i) => (
            <div key={l} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 90px 20px', gap: 10, alignItems: 'center', fontSize: 12.5, padding: '5px 0' }}>
              <span>{l}</span>
              <span style={{ height: 8, background: 'var(--sunk)', borderRadius: 4, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: (v / 9) * 100 + '%' }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease }} style={{ display: 'block', height: '100%', background: 'var(--amber)' }} /></span>
              <span className="meta" style={{ textAlign: 'right' }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: 10, borderTop: '1px solid var(--line-2)' }}>
            {[['Pooja Iyer', 'Plus · yearly', '12 Dec', 'Not using it enough'], ['Harsh Vardhan', 'Connect · monthly', '10 Dec', 'Company gave me a seat'], ['Sunita Rao', 'Plus · monthly', '8 Dec', 'Price']].map(([n, p, d, r]) => (
              <div key={n} style={{ display: 'flex', gap: 10, fontSize: 12.5, padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                <span style={{ flex: 1 }}><b style={{ fontWeight: 500 }}>{n}</b> <span className="muted">· {p}</span><span className="muted" style={{ display: 'block', fontSize: 11.5 }}>{r}</span></span><span className="meta">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PlanEditor() {
  const [plans, setPlans] = useState(PLANS.filter(p => p.id !== 'guest').map(p => ({ ...p, on: p.status === 'live', rzp: p.status === 'live' ? 'plan_' + p.id.toUpperCase() + 'Y26' : '' })))
  const [saved, setSaved] = useState<string | null>(null)
  const set = (id: PlanId, k: string, v: unknown) => setPlans(x => x.map(p => (p.id === id ? { ...p, [k]: v } : p)))
  return (
    <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', alignItems: 'start' }}>
      {plans.map(p => (
        <motion.div key={p.id} layout className="card" style={{ padding: 18, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 16 }}>{p.name}</span><span className="meta">{p.status === 'live' ? 'Live today' : 'Planned · not on sale'}</span></span>
            <span className="meta">{p.on ? 'On sale' : 'Off'}</span><Toggle on={p.on} onChange={v => set(p.id, 'on', v)} label={'Sell ' + p.name} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Field l="Monthly ₹"><input className="adm-in" type="number" value={p.m ?? ''} placeholder="Set price" onChange={e => set(p.id, 'm', e.target.value ? +e.target.value : null)} /></Field>
            <Field l="Yearly ₹"><input className="adm-in" type="number" value={p.y ?? ''} placeholder="Set price" onChange={e => set(p.id, 'y', e.target.value ? +e.target.value : null)} /></Field>
            <Field l="Tokens a month"><input className="adm-in" type="number" value={p.tokens} onChange={e => set(p.id, 'tokens', +e.target.value)} /></Field>
            <Field l="Razorpay plan ID"><input className="adm-in" value={p.rzp} placeholder="plan_…" onChange={e => set(p.id, 'rzp', e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 12 }} /></Field>
          </div>
          <div className="meta">{lakh(p.tokens)} a month · {lakh(p.tokens * 12)} a year</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {p.features.map(f => <div key={f} style={{ fontSize: 12.5, display: 'flex', gap: 8 }}><Check size={13} color="var(--cii)" style={{ flex: 'none', marginTop: 2 }} />{f}</div>)}
          </div>
          <button className="btn primary sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setSaved(p.id); setTimeout(() => setSaved(null), 2600) }}>
            <AnimatePresence mode="wait" initial={false}><motion.span key={saved === p.id ? 'y' : 'n'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{saved === p.id ? 'Saved · applies at next renewal' : 'Save plan'}</motion.span></AnimatePresence>
          </button>
        </motion.div>
      ))}
      <div className="meta" style={{ gridColumn: '1 / -1' }}>Top-ups: members can buy more tokens only after this month's run out; top-up tokens carry over only when the plan renews (today's portal rule).</div>
    </div>
  )
}

function Unlocks() {
  const [ent, setEnt] = useState(readEnt)
  const [flash, setFlash] = useState<string | null>(null)
  const setMin = (k: string, p: PlanId) => { const n = { ...ent, [k]: p }; setEnt(n); saveEnt(n); setFlash(k); setTimeout(() => setFlash(null), 1200) }
  const bots: [string, string][] = (['cii', 'niti', 'nivida', 'setu', 'saathi', 'vyapar'] as AdvisorId[]).map(id => ['bot:' + id, advisor(id).name + (id === 'cii' ? ' (generalist)' : ' advisor')])
  const extra: [string, string][] = [['bot:community', 'Community bots'], ['bot:make', 'Make your own bot']]
  const widgets: [string, string][] = WIDGETS.filter(w => ent['w:' + w.id]).map(w => ['w:' + w.id, w.name])
  const Group = ({ t, rows }: { t: string; rows: [string, string][] }) => (
    <>
      <div className="adm-row" style={{ gridTemplateColumns: '1fr', background: 'var(--side)', fontWeight: 500, fontSize: 12.5 }}>{t}</div>
      {rows.map(([k, l]) => (
        <motion.div key={k} className="adm-row" animate={{ background: flash === k ? '#eef3fc' : 'rgba(255,255,255,0)' }} style={{ gridTemplateColumns: 'minmax(0,1.6fr) repeat(4, minmax(0,1fr))' }}>
          <span>{l}</span>
          {PLANS.map(p => {
            const inc = RANK[p.id] >= RANK[ent[k]]
            const min = ent[k] === p.id
            return (
              <button key={p.id} onClick={() => setMin(k, p.id)} title={'Make it start at ' + p.name} style={{ justifySelf: 'center', width: 28, height: 28, borderRadius: 8, display: 'grid', placeItems: 'center', background: min ? 'var(--cii)' : inc ? '#eef3fc' : 'transparent', color: min ? '#fff' : 'var(--cii)', border: inc ? 'none' : '1px dashed var(--line)', transition: 'background .2s' }}>
                {inc && <Check size={13} />}
              </button>
            )
          })}
        </motion.div>
      ))}
    </>
  )
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <p className="muted" style={{ fontSize: 13.5, margin: 0, flex: 1 }}>Click a cell to set the lowest plan that gets each bot or widget. The member app updates straight away: locked items show "Available on …" in the Library.</p>
        <button className="btn ghost sm" onClick={() => { setEnt(DEFAULT_ENT); saveEnt({}) }}><RotateCcw size={12} /> Reset</button>
        <button className="btn ghost sm" onClick={() => { location.hash = 'library' }}><ExternalLink size={12} /> See it in the Library</button>
      </div>
      <div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
        <div className="adm-row adm-th" style={{ gridTemplateColumns: 'minmax(0,1.6fr) repeat(4, minmax(0,1fr))' }}>
          <span>Bot or widget</span>{PLANS.map(p => <span key={p.id} style={{ textAlign: 'center' }}>{p.short}</span>)}
        </div>
        <Group t="Advisors" rows={bots} />
        <Group t="Bots from the community" rows={extra} />
        <Group t="Widgets" rows={widgets} />
        <Group t="Surfaces" rows={[['s:wa', 'CII AI on WhatsApp'], ['s:mcp', 'CII MCP Connector']]} />
      </div>
    </div>
  )
}
