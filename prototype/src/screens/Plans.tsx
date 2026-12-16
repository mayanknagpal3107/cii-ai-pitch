import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Minus, Lock, Building2, RefreshCw, Sparkles } from 'lucide-react'
import { AdvisorIcon, advisor, type AdvisorId } from '../ui/advisors'
import { WIDGETS } from '../ui/widgets'
import { PLANS, RANK, inr, lakh, usePlan, readEnt, type PlanId } from '../ui/plan'
import { rise, stagger, spring, TextSwap, ease } from '../ui/kit'
import type { Route } from '../App'

const BOTS: AdvisorId[] = ['cii', 'niti', 'nivida', 'setu', 'saathi', 'vyapar']

export default function Plans({ go }: { go?: (r: Route) => void }) {
  const [yearly, setYearly] = useState(true)
  const pl = usePlan()
  const ent = readEnt()
  const [toast, setToast] = useState<string | null>(null)
  const used = pl.used
  const choose = (id: PlanId) => {
    const before = RANK[pl.plan]
    pl.set(id)
    const unlocked = BOTS.filter(b => RANK[ent['bot:' + b]] > before && RANK[ent['bot:' + b]] <= RANK[id]).map(b => advisor(b).name)
    setToast(RANK[id] > before
      ? `You're on ${PLANS.find(p => p.id === id)!.name}.${unlocked.length ? ' ' + unlocked.join(' and ') + ' unlocked.' : ''}`
      : `You're on ${PLANS.find(p => p.id === id)!.name}. Some bots and widgets are now locked.`)
    setTimeout(() => setToast(null), 3200)
  }
  const rows: [string, string][] = [
    ...BOTS.map(b => [advisor(b).name + (b === 'cii' ? ' (generalist)' : ' advisor'), 'bot:' + b] as [string, string]),
    ['Community bots', 'bot:community'], ['Make your own bot', 'bot:make'],
    ...WIDGETS.filter(w => ent['w:' + w.id]).map(w => [w.name + ' widget', 'w:' + w.id] as [string, string]),
    ['CII AI on WhatsApp', 's:wa'], ['CII MCP Connector (Claude, ChatGPT)', 's:mcp'],
  ]

  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
          <div style={{ flex: 1 }}>
            <h1 className="h1"><span className="gtext">Plans and pricing</span></h1>
            <p className="sub">Plus and Connect are today's CII AI plans and prices. Your plan decides which advisors, bots and widgets you see.</p>
          </div>
          <div className="seg">
            {[['Monthly', false], ['Yearly · 2 months free', true]].map(([l, v]) => (
              <button key={String(v)} className={yearly === v ? 'on' : ''} onClick={() => setYearly(v as boolean)}>
                {yearly === v && <motion.span layoutId="bill" className="seg-pill" transition={spring} />}{l as string}
              </button>
            ))}
          </div>
        </motion.div>

        {/* your plan */}
        <motion.div variants={rise} className="card stack-m" style={{ padding: 20, marginBottom: 16, display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr)', gap: 24, alignItems: 'center' }}>
          <div>
            <div className="meta">Your plan</div>
            <div style={{ fontSize: 22, fontWeight: 500, margin: '4px 0 2px' }}><TextSwap text={pl.info.name} /></div>
            <div className="muted" style={{ fontSize: 13 }}>{pl.info.status === 'live' ? 'Yearly · renews 20 Nov 2027 · paid via Razorpay' : pl.info.status === 'planned' ? 'Early access · price to be confirmed by CII' : 'No login needed'}</div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}><span className="muted">Tokens this month</span><span>{lakh(Math.min(used, pl.info.tokens))} of {lakh(pl.info.tokens)}</span></div>
            <div className="bar" style={{ height: 6 }}><motion.i animate={{ width: Math.min(100, (used / pl.info.tokens) * 100) + '%' }} transition={{ duration: 0.8, ease }} style={{ background: used >= pl.info.tokens ? 'var(--cii-red)' : 'var(--cii)' }} /></div>
            <div className="meta" style={{ marginTop: 6, fontSize: 10.5 }}>Resets 20 Dec · {pl.info.history}</div>
          </div>
          <div style={{ fontSize: 12.5, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <RefreshCw size={15} style={{ flex: 'none', marginTop: 2, color: 'var(--cii)' }} />
            <span className="muted">Run out early? Top up tokens once this month's run out. Top-up tokens carry over only when you renew. <button onClick={() => go?.('billing')} style={{ color: 'var(--cii)', fontWeight: 500 }}>Billing and invoices</button></span>
          </div>
        </motion.div>

        <motion.div className="stack-m" variants={stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 12 }}>
          {PLANS.map(t => {
            const cur = t.id === pl.plan
            const hot = t.id === 'connect'
            const advs = BOTS.filter(b => RANK[ent['bot:' + b]] <= RANK[t.id])
            const price = t.m === null ? 'Coming 2027' : t.m === 0 ? 'Free' : inr(yearly ? t.y! : t.m)
            return (
              <motion.div key={t.id} variants={rise} whileHover={{ y: -4 }} className={'card' + (cur ? ' beam on' : '')}
                style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, borderColor: cur ? 'var(--cii)' : undefined, background: hot && !cur ? '#fbfcff' : undefined }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="meta" style={{ flex: 1 }}>{t.status === 'live' ? 'On ciiai.cii.in today' : t.status === 'planned' ? 'Planned by CII' : 'Proposed'}</span>
                  {cur && <span className="chip ink" style={{ height: 22, fontSize: 11 }}>Your plan</span>}
                  {hot && !cur && <span className="chip line" style={{ height: 22, fontSize: 11 }}>Most chosen</span>}
                </div>
                <div>
                  <div className="h2" style={{ fontSize: 20 }}>{t.name}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{t.who}</div>
                </div>
                <div style={{ minHeight: 52 }}>
                  <span style={{ fontFamily: 'var(--display)', fontWeight: 300, fontSize: t.m === null ? 26 : 34, letterSpacing: '-0.03em' }}><TextSwap text={price} /></span>
                  {!!t.m && <span className="muted" style={{ fontSize: 13 }}> / {yearly ? 'year' : 'month'}</span>}
                  <div className="meta" style={{ fontSize: 10.5 }}>{t.m === null ? 'Price set by CII' : lakh(t.tokens) + ' tokens a month'}{yearly && !!t.m && ' · ' + inr(Math.round(t.y! / 12)) + '/mo'}</div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>{advs.map(a => <span key={a} title={advisor(a).name}><AdvisorIcon id={a} size={26} /></span>)}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {t.features.map(f => <div key={f} style={{ fontSize: 13.5, display: 'flex', gap: 8 }}><Check size={14} style={{ flex: 'none', marginTop: 3, color: 'var(--cii)' }} />{f}</div>)}
                </div>
                <button className={'btn ' + (cur ? 'ghost' : 'primary')} disabled={cur} onClick={() => choose(t.id)} style={{ marginTop: 'auto', background: cur ? undefined : 'var(--cii)' }}>
                  {cur ? 'Current plan' : t.status === 'planned' ? 'Try early access' : RANK[t.id] > RANK[pl.plan] ? 'Upgrade to ' + t.short : 'Switch to ' + t.short}
                </button>
              </motion.div>
            )
          })}
        </motion.div>

        <motion.div variants={rise} className="card" style={{ marginTop: 20, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) repeat(4, minmax(0,1fr))', padding: '14px 20px', borderBottom: '1px solid var(--line)', background: 'var(--side)' }}>
            <span style={{ fontWeight: 500 }}>What each plan unlocks</span>
            {PLANS.map(p => <span key={p.id} style={{ textAlign: 'center', fontWeight: p.id === pl.plan ? 600 : 500, color: p.id === pl.plan ? 'var(--cii)' : undefined, fontSize: 13 }}>{p.short}</span>)}
          </div>
          {rows.map(([label, key], i) => (
            <div key={key} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) repeat(4, minmax(0,1fr))', padding: '10px 20px', borderBottom: i < rows.length - 1 ? '1px solid var(--line-2)' : 0, alignItems: 'center', fontSize: 13.5 }}>
              <span>{label}</span>
              {PLANS.map(p => (
                <span key={p.id} style={{ textAlign: 'center', background: p.id === pl.plan ? 'rgba(11,61,145,.04)' : undefined, margin: '-10px 0', padding: '10px 0' }}>
                  {RANK[p.id] >= RANK[ent[key]] ? <Check size={15} color="var(--cii)" /> : <Minus size={15} color="var(--line)" />}
                </span>
              ))}
            </div>
          ))}
        </motion.div>

        <motion.div className="stack-m" variants={rise} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
          <div className="card" style={{ padding: 18, display: 'flex', gap: 14 }}>
            <Building2 size={18} style={{ flex: 'none', color: 'var(--cii)' }} />
            <div style={{ fontSize: 13.5 }}><b style={{ fontWeight: 500 }}>For companies.</b> <span className="muted">A company buys seats on Plus or Connect. Its admin invites staff, and every seat gets the plan's full tokens. CII checks the membership number against the member directory before seats switch on.</span></div>
          </div>
          <div className="card" style={{ padding: 18, display: 'flex', gap: 14 }}>
            <Lock size={18} style={{ flex: 'none', color: 'var(--cii)' }} />
            <div style={{ fontSize: 13.5 }}><b style={{ fontWeight: 500 }}>CII decides what each plan unlocks.</b> <span className="muted">Admins change which bots and widgets sit in each plan, with no release needed.</span> {go && <button onClick={() => { location.hash = 'control/plans' }} style={{ color: 'var(--cii)', fontWeight: 500 }}>Open Admin › Plans</button>}</div>
          </div>
        </motion.div>
      </motion.div>

      {createPortal(<AnimatePresence>{toast && (
        <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={spring}
          style={{ position: 'fixed', bottom: 28, left: '50%', translate: '-50% 0', background: '#141414', color: '#fff', padding: '12px 18px', borderRadius: 14, fontSize: 14, display: 'flex', gap: 10, alignItems: 'center', boxShadow: '0 16px 40px rgba(0,0,0,.25)', zIndex: 50 }}>
          <Sparkles size={15} /> {toast}
        </motion.div>
      )}</AnimatePresence>, document.body)}
    </div>
  )
}
