import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Settings, SlidersHorizontal, LogOut, Copy, Check, ChevronRight, Gem, Receipt } from 'lucide-react'
import { usePlan, lakh } from './plan'
import { SURFACES, INSIDE, CII_EMAIL } from './ecosystem'
import type { Route } from '../App'

export default function MeMenu({ go, photo, active }: { go: (r: Route) => void; photo?: string; active: boolean }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!open) return; const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }; addEventListener('mousedown', on); return () => removeEventListener('mousedown', on) }, [open])
  const nav = (r: Route) => { setOpen(false); go(r) }
  const pl = usePlan()
  const low = pl.pct > 0.85
  return (
    <div ref={ref} style={{ marginTop: 'auto', position: 'sticky', bottom: -12, zIndex: 5 }}>
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }}
          style={{ position: 'fixed', bottom: 84, left: 10, width: 360, maxHeight: 'calc(100vh - 110px)', zIndex: 60, overflowY: 'auto', background: '#fff', border: '1px solid var(--line)', borderRadius: 18, boxShadow: '0 -8px 40px rgba(0,0,0,.14)', padding: 8 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '8px 10px 12px' }}>
            {photo ? <img src={photo} alt="" width={40} height={40} style={{ borderRadius: '50%', objectFit: 'cover' }} /> : <div className="avatar">RG</div>}
            <div style={{ lineHeight: 1.3 }}><div style={{ fontWeight: 500 }}>Rakesh Gupta</div><div className="muted" style={{ fontSize: 12.5 }}>Gupta Precision Forgings · CII member</div></div>
          </div>
          <button className="menu-row" onClick={() => nav('plans')} style={{ display: 'block', width: 'calc(100% - 8px)', margin: '0 4px 8px', padding: 12, borderRadius: 14, border: '1px solid var(--line)', textAlign: 'left' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
              <Gem size={14} color="var(--cii)" /><b style={{ fontWeight: 500, flex: 1 }}>{pl.info.name}</b>
              <span className="meta" style={{ fontSize: 10.5 }}>{pl.info.m === 0 ? 'Free' : 'Renews 20 Nov 2027'}</span>
            </span>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 10 }}>
              <span className="muted">Tokens this month</span><span><b style={{ fontWeight: 500 }}>{lakh(Math.min(pl.used, pl.info.tokens))}</b> <span className="muted">of {lakh(pl.info.tokens)}</span></span>
            </span>
            <span style={{ display: 'block', height: 6, borderRadius: 3, background: 'var(--sunk)', overflow: 'hidden', marginTop: 6 }}>
              <motion.i initial={{ width: 0 }} animate={{ width: pl.pct * 100 + '%' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={{ display: 'block', height: '100%', borderRadius: 3, background: low ? 'var(--cii-red)' : 'var(--cii)' }} />
            </span>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginTop: 6 }} className="muted">
              <span>{lakh(pl.left)} left · resets 20 Dec</span><span style={{ color: 'var(--cii)', fontWeight: 500 }}>{low ? 'Top up' : 'See plans'}</span>
            </span>
          </button>
          {([[Settings, 'Profile and settings', 'profile'], [Receipt, 'Billing and invoices', 'billing'], [SlidersHorizontal, 'Admin portal', 'control']] as const).map(([I, t, r]) => (
            <button key={t} className="menu-row" onClick={() => nav(r)} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', padding: '9px 10px', borderRadius: 10, fontSize: 14 }}><I size={16} /> <span style={{ flex: 1, textAlign: 'left' }}>{t}</span>{r === 'control' && <span className="chip line" style={{ height: 22, fontSize: 11 }}>CII staff</span>}</button>
          ))}
          <div className="s-label" style={{ margin: '12px 0 4px', display: 'flex', alignItems: 'center' }}><span style={{ flex: 1 }}>CII AI everywhere</span><a href="../showcase/" target="_blank" rel="noopener" style={{ color: 'var(--cii)', textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>See all surfaces ↗</a></div>
          {SURFACES.filter(s => s.id !== 'web').map(s => (
            <button key={s.id} className="menu-row" onClick={() => s.route && nav(s.route)} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--cii)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><s.I size={15} /></span>
              <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{s.t}</span><span className="muted" style={{ fontSize: 12, lineHeight: 1.4, display: 'block' }}>{s.d}</span></span>
              <span className="meta" style={{ fontSize: 10.5, whiteSpace: 'nowrap', paddingTop: 2, color: s.on ? 'var(--green)' : 'var(--cii)' }}>{s.a}</span>
            </button>
          ))}
          <div style={{ margin: '4px 10px 8px', padding: '10px 12px', borderRadius: 12, background: 'var(--sunk)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1, fontSize: 12.5 }}><span className="muted">Email CII AI at </span><b style={{ fontWeight: 500 }}>{CII_EMAIL}</b> <span className="chip line" style={{ height: 18, fontSize: 10, padding: '0 6px' }}>placeholder</span></span>
            <button className="icon-btn" style={{ width: 28, height: 28 }} aria-label="Copy address" onClick={() => { navigator.clipboard?.writeText(CII_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? <Check size={13} /> : <Copy size={13} />}</button>
          </div>
          <div className="s-label" style={{ margin: '8px 0 4px' }}>Built into CII apps</div>
          {INSIDE.map(x => (
            <div key={x.t} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '7px 10px' }}>
              <span style={{ width: 32, height: 32, borderRadius: 9, border: '1px solid var(--line)', display: 'grid', placeItems: 'center', flex: 'none', fontSize: 10, fontWeight: 600, color: 'var(--cii)' }}>CII</span>
              <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{x.t}</span><span className="muted" style={{ fontSize: 12 }}>{x.d}</span></span>
              <ChevronRight size={14} color="var(--mute)" />
            </div>
          ))}
          <button className="menu-row" onClick={() => { sessionStorage.removeItem('cii-auth'); nav('login') }} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', padding: '9px 10px', borderRadius: 10, fontSize: 14, borderTop: '1px solid var(--line-2)', marginTop: 6 }}><LogOut size={16} /> Sign out</button>
        </motion.div>
      )}</AnimatePresence>
      <button data-tour="profile" className={'s-foot' + (active ? ' on' : '')} onClick={() => setOpen(v => !v)} style={{ width: '100%', background: active || open ? '#fff' : undefined, position: 'relative', bottom: 0, marginTop: 0 }}>
        {photo ? <img src={photo} alt="" className="avatar" style={{ objectFit: 'cover', width: 34, height: 34 }} /> : <div className="avatar">RG</div>}
        <span style={{ flex: 1, textAlign: 'left' }}><span className="me-name" style={{ display: 'block' }}>Rakesh Gupta</span><span className="me-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{pl.info.short}<span style={{ width: 34, height: 4, borderRadius: 2, background: '#e4e2dd', overflow: 'hidden', display: 'inline-block' }}><i style={{ display: 'block', height: '100%', width: pl.pct * 100 + '%', background: low ? 'var(--cii-red)' : 'var(--cii)' }} /></span>{Math.round(pl.pct * 100)}% used</span></span>
        <span className="icon-btn" style={{ width: 30, height: 30 }}><Settings size={16} /></span>
      </button>
    </div>
  )
}
