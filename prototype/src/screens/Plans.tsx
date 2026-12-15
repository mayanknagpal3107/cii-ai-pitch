import { motion } from 'motion/react'
import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { AdvisorIcon } from '../ui/advisors'
import { rise, stagger, spring, TextSwap } from '../ui/kit'

const TIERS = [
  { id: 'guest', n: 'Guest', who: 'Anyone, no login', m: 0, y: 0, tag: 'Try it', adv: ['cii'] as const, f: ['5 questions a day', 'Public CII reports and Insights', 'Answers with sources'] },
  { id: 'plus', n: 'CII AI Plus', who: 'Individuals and non-members', m: 1499, y: 14990, tag: 'Tier 1', adv: ['cii', 'niti', 'nivida'] as const, f: ['Unlimited questions', 'Policy and tender alerts for your HS codes', 'PDF and Word uploads', 'Voice in English and Hindi', 'WhatsApp companion'] },
  { id: 'connect', n: 'CII AI Connect', who: 'Growing MSMEs', m: 3999, y: 39990, tag: 'Tier 2 · most chosen', adv: ['cii', 'niti', 'nivida', 'setu', 'saathi'] as const, f: ['Everything in Plus', 'Setu: verified B2B introductions', 'Saathi: weekly mentor check-ins', 'Reports and slides', 'Skills, reminders and triggers'] },
  { id: 'intel', n: 'CII AI Intelligence', who: 'Exporters and Tier-1 suppliers', m: 9999, y: 99990, tag: 'Tier 3', adv: ['cii', 'niti', 'nivida', 'setu', 'saathi', 'vyapar'] as const, f: ['Everything in Connect', 'Vyapar: market and export reports', 'Agents that pre-fill bids and filings', 'Team seats and admin', 'Tally, Drive and email connectors'] },
]

const MATRIX = [
  ['Ask with CII sources', 1, 1, 1, 1], ['Policy and tender alerts', 0, 1, 1, 1], ['Voice and WhatsApp', 0, 1, 1, 1], ['B2B introductions', 0, 0, 1, 1], ['Mentor check-ins', 0, 0, 1, 1], ['Market reports', 0, 0, 0, 1], ['Agent actions', 0, 0, 0, 1],
] as const

export default function Plans() {
  const [yearly, setYearly] = useState(true)
  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 26 }}>
          <div style={{ flex: 1 }}>
            <h1 className="h1">Membership that grows with you</h1>
            <p className="sub">CII members get Plus included. Upgrade when you want more advisors. Prices shown are a starting point for discussion.</p>
          </div>
          <div className="seg">
            {[['Monthly', false], ['Yearly · 2 months free', true]].map(([l, v]) => (
              <button key={String(v)} className={yearly === v ? 'on' : ''} onClick={() => setYearly(v as boolean)}>
                {yearly === v && <motion.span layoutId="bill" className="seg-pill" transition={spring} />}{l as string}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div variants={stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 12 }}>
          {TIERS.map(t => {
            const hot = t.id === 'connect'
            return (
              <motion.div key={t.id} variants={rise} whileHover={{ y: -4 }} className={'card' + (hot ? ' beam on' : '')} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, background: hot ? '#0b0b0c' : undefined, color: hot ? '#fff' : undefined, borderColor: hot ? '#0b0b0c' : undefined }}>
                <span className="meta" style={{ color: hot ? '#a1a1aa' : undefined }}>{t.tag}</span>
                <div>
                  <div className="h2" style={{ fontSize: 20 }}>{t.n}</div>
                  <div style={{ fontSize: 13, color: hot ? '#a1a1aa' : 'var(--mute)' }}>{t.who}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, minHeight: 44 }}>
                  <span style={{ fontFamily: 'var(--display)', fontWeight: 300, fontSize: 36, letterSpacing: '-0.03em' }}>
                    <TextSwap text={t.m ? '₹' + (yearly ? Math.round(t.y / 12) : t.m).toLocaleString('en-IN') : 'Free'} />
                  </span>
                  {t.m > 0 && <span style={{ fontSize: 13, color: hot ? '#a1a1aa' : 'var(--mute)' }}>/ month</span>}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>{t.adv.map(a => <AdvisorIcon key={a} id={a} size={28} />)}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {t.f.map(f => <div key={f} style={{ fontSize: 13.5, display: 'flex', gap: 8 }}><Check size={14} style={{ flex: 'none', marginTop: 3 }} />{f}</div>)}
                </div>
                <button className="btn" style={{ marginTop: 'auto', background: hot ? '#fff' : 'var(--ink)', color: hot ? '#0a0a0a' : '#fff' }}>{t.m ? 'Choose ' + t.n.replace('CII AI ', '') : 'Start as guest'}</button>
              </motion.div>
            )
          })}
        </motion.div>

        <motion.div variants={rise} className="card" style={{ marginTop: 20, overflow: 'hidden' }}>
          {MATRIX.map((r, i) => (
            <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) repeat(4, minmax(0,1fr))', padding: '11px 20px', borderBottom: i < MATRIX.length - 1 ? '1px solid var(--line-2)' : 0, alignItems: 'center' }}>
              <span>{r[0]}</span>
              {r.slice(1).map((v, k) => <span key={k} style={{ textAlign: 'center' }}>{v ? <Check size={15} /> : <Minus size={15} color="var(--line)" />}</span>)}
            </div>
          ))}
        </motion.div>
        <div className="meta" style={{ marginTop: 14 }}>Enterprise: companies buy seats, an admin invites staff, and CII validates membership numbers automatically.</div>
      </motion.div>
    </div>
  )
}
