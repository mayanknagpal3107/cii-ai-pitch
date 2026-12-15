import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ShieldCheck, Gem, MessageCircle, RotateCcw, LogOut, ArrowRight, SlidersHorizontal, Plus, Download, Trash2, Check } from 'lucide-react'
import { ADVISORS, AdvisorIcon } from '../ui/advisors'
import { readAuth } from './Auth'
import { spring, ease } from '../ui/kit'
import Orb from '../ui/Orb'
import type { Route } from '../App'

const FACTS = [
  ['Company', 'Gupta Precision Forgings Pvt Ltd · Faridabad'], ['Role', 'Managing Director'], ['Size', '140 employees · ₹38 Cr'],
  ['Products', 'HS 7307.91 flanges · 7326.19 forgings · 8483.10 shafts (planned)'], ['Sectors', 'Auto Components · Steel & Non-Ferrous Metals · Exports & Imports'],
  ['Looking for', 'A marketing channel partner · A supplier'], ['Reach me', 'WhatsApp · Hindi voice notes'],
]

export default function Profile({ go }: { go: (r: Route) => void }) {
  const a = readAuth()
  const [tab, setTab] = useState<'about' | 'bots' | 'settings'>('about')
  const [ch, setCh] = useState({ WhatsApp: true, Email: true, 'Voice in Hindi': true, Telegram: false })
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      {/* header, like a bot profile */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: '12px 0 22px' }}>
        <div style={{ position: 'relative' }}>
          <img src={a?.photo || 'img/rakesh.jpg'} alt="" width={96} height={96} style={{ borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
          <span style={{ position: 'absolute', right: -6, bottom: -6, background: '#fff', borderRadius: '50%', padding: 3 }}><Orb size={34} mood="happy" particles={420} /></span>
        </div>
        <h1 className="h1" style={{ fontSize: 30, margin: 0 }}>Rakesh Gupta</h1>
        <div className="muted">Managing Director · Gupta Precision Forgings · Faridabad</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="chip">Applying for CII membership</span><span className="chip">Profile 86% complete</span><span className="chip">62 signals in your brain</span>
        </div>
      </motion.div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
        <div className="seg">
          {([['about', 'About me'], ['bots', 'My advisors'], ['settings', 'Settings']] as const).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {tab === k && <motion.span layoutId="prof-tab" className="seg-pill" transition={spring} />}{l}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'about' && (
          <motion.div key="about" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card" style={{ padding: '6px 22px' }}>
              {FACTS.map(([k, v], i) => (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 14, padding: '13px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                  <span className="muted" style={{ fontSize: 13 }}>{k}</span><span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn ghost sm" onClick={() => go('welcome')}><RotateCcw size={13} /> Update with CII AI</button>
              <button className="btn ghost sm"><Download size={13} /> Export my data</button>
              <button className="btn ghost sm"><Trash2 size={13} /> Delete my data</button>
            </div>
          </motion.div>
        )}
        {tab === 'bots' && (
          <motion.div key="bots" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {ADVISORS.map(b => (
              <motion.button key={b.id} whileHover={{ y: -3 }} onClick={() => go('ask')} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', boxShadow: 'none' }}>
                <AdvisorIcon id={b.id} size={56} /><span style={{ fontWeight: 500 }}>{b.name}</span><span className="muted" style={{ fontSize: 12.5 }}>{b.role}</span>
              </motion.button>
            ))}
            <motion.button whileHover={{ y: -3 }} onClick={() => go('advisors')} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, borderStyle: 'dashed', boxShadow: 'none', background: 'transparent' }}>
              <span style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><Plus size={20} /></span>
              <span style={{ fontWeight: 500 }}>Add or build an advisor</span><span className="muted" style={{ fontSize: 12.5 }}>From the CII marketplace</span>
            </motion.button>
          </motion.div>
        )}
        {tab === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={{ fontWeight: 500 }}>Where CII AI reaches you</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {Object.entries(ch).map(([k, on]) => (
                  <button key={k} className={'chip' + (on ? ' green' : ' line')} style={{ height: 34, padding: '0 14px' }} onClick={() => setCh(c => ({ ...c, [k]: !on }))}>{on && <Check size={12} />} {k}</button>
                ))}
              </div>
            </div>
            {[
              { I: Gem, t: 'Membership and plan', d: 'Connect plan · 62% of this month left · see tiers', r: 'plans' as Route },
              { I: MessageCircle, t: 'CII AI everywhere', d: 'WhatsApp, voice, email, widgets and the browser', r: 'whatsapp' as Route },
              { I: ShieldCheck, t: 'Privacy and consent', d: 'What CII AI stores, who sees it, export or delete', r: null },
            ].map(x => (
              <button key={x.t} className="card" onClick={() => x.r && go(x.r)} style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', boxShadow: 'none' }}>
                <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><x.I size={17} /></span>
                <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500 }}>{x.t}</span><span className="muted" style={{ fontSize: 13 }}>{x.d}</span></span>
                <ArrowRight size={15} color="var(--mute)" />
              </button>
            ))}
            <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => { sessionStorage.removeItem('cii-auth'); go('login') }}><LogOut size={13} /> Sign out</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* admin portal lives under profile */}
      <motion.button whileHover={{ y: -2 }} onClick={() => go('control')} className="card"
        style={{ marginTop: 26, width: '100%', padding: 20, display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left', background: '#1f1f1f', color: '#fff', border: 'none' }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#2d2f31', display: 'grid', placeItems: 'center' }}><SlidersHorizontal size={18} /></span>
        <span style={{ flex: 1 }}>
          <span style={{ display: 'block', fontWeight: 500, fontSize: 16 }}>Admin portal</span>
          <span style={{ fontSize: 13, color: '#c4c7c5' }}>For CII teams: models, sources, quality, members and usage</span>
        </span>
        <span className="chip" style={{ background: '#2d2f31', color: '#c4c7c5', border: 'none' }}>CII staff</span>
        <ArrowRight size={16} />
      </motion.button>
    </div>
  )
}
