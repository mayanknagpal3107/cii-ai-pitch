import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X, Check, Search, Upload, FileText, BarChart3 } from 'lucide-react'
import { NumberRoll, ease, spring } from '../../ui/kit'

export type Health = 'ok' | 'warn' | 'down' | 'paused' | 'new'
export const HEALTH: Record<Health, { c: string; bg: string; l: string }> = {
  ok: { c: '#15803d', bg: '#ecfdf3', l: 'Healthy' },
  warn: { c: '#b45309', bg: '#fff7e6', l: 'Delayed' },
  down: { c: '#d71f26', bg: '#fdecec', l: 'Failing' },
  paused: { c: '#71717a', bg: '#f3f2ef', l: 'Paused' },
  new: { c: '#0b3d91', bg: '#eef3fc', l: 'First run' },
}

export function Dot({ h, pulse }: { h: Health; pulse?: boolean }) {
  return (
    <span style={{ position: 'relative', width: 8, height: 8, flex: 'none', display: 'inline-block' }}>
      {pulse && h !== 'paused' && <motion.span animate={{ scale: [1, 2.4], opacity: [0.5, 0] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ position: 'absolute', inset: 0, borderRadius: 4, background: HEALTH[h].c }} />}
      <span style={{ position: 'absolute', inset: 0, borderRadius: 4, background: HEALTH[h].c }} />
    </span>
  )
}

export function Pill({ h, label }: { h: Health; label?: string }) {
  return <span className="chip" style={{ height: 24, background: HEALTH[h].bg, color: HEALTH[h].c, gap: 6, fontSize: 12 }}><Dot h={h} pulse={h === 'new' || h === 'down'} />{label ?? HEALTH[h].l}</span>
}

export function Head({ k, t, d, right }: { k: string; t: string; d: string; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 22, flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <div className="meta" style={{ marginBottom: 6 }}>{k}</div>
        <h1 className="h1" style={{ fontSize: 32 }}>{t}</h1>
        <p className="sub" style={{ fontSize: 14 }}>{d}</p>
      </div>
      {right}
    </div>
  )
}

export function Kpi({ l, v, s = '', p = '', d, dec = 0, tone = 'var(--green)', spark }: { l: string; v: number; s?: string; p?: string; d?: string; dec?: number; tone?: string; spark?: number[] }) {
  return (
    <div className="card" style={{ padding: 16, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      <div className="meta" style={{ fontSize: 10.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l}</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <div className="big-num" style={{ fontSize: 28, flex: 1 }}><NumberRoll to={v} decimals={dec} prefix={p} />{s}</div>
        {spark && <Spark data={spark} w={64} h={24} />}
      </div>
      {d && <div style={{ fontSize: 11.5, color: tone }}>{d}</div>}
    </div>
  )
}

export function Spark({ data, w = 120, h = 32, color = 'var(--cii)', fill = true }: { data: number[]; w?: number; h?: number; color?: string; fill?: boolean }) {
  const max = Math.max(...data), min = Math.min(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - min) / (max - min || 1)) * (h - 4)])
  const d = 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L')
  return (
    <svg width={w} height={h} style={{ flex: 'none', overflow: 'visible' }}>
      {fill && <path d={d + ` L${w},${h} L0,${h} Z`} fill={color} opacity={0.08} />}
      <motion.path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease }} />
    </svg>
  )
}

/** 90 days of uptime as thin bars (statuspage style). */
export function Uptime({ bad = [], warn = [], n = 60 }: { bad?: number[]; warn?: number[]; n?: number }) {
  return (
    <div style={{ display: 'flex', gap: 2, height: 22, alignItems: 'stretch' }}>
      {Array.from({ length: n }, (_, i) => (
        <motion.span key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.006, duration: 0.3 }}
          title={bad.includes(i) ? 'Outage' : warn.includes(i) ? 'Degraded' : 'Operational'}
          style={{ flex: 1, borderRadius: 2, transformOrigin: 'bottom', background: bad.includes(i) ? '#d71f26' : warn.includes(i) ? '#f59e0b' : '#22a05b', opacity: bad.includes(i) || warn.includes(i) ? 1 : 0.75 }} />
      ))}
    </div>
  )
}

export function Bars({ data, labels, h = 140, color = 'var(--cii)', fmt = (v: number) => String(v), stack }: { data: number[]; labels: string[]; h?: number; color?: string; fmt?: (v: number) => string; stack?: number[] }) {
  const max = Math.max(...data.map((v, i) => v + (stack?.[i] ?? 0)))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: h }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
          <span className="meta" style={{ fontSize: 9.5 }}>{fmt(v + (stack?.[i] ?? 0))}</span>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: ((v + (stack?.[i] ?? 0)) / max) * (h - 36) }}>
            {stack && <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.04, duration: 0.6, ease }} style={{ transformOrigin: 'bottom', flex: stack[i], background: '#9db4e0', borderRadius: '5px 5px 0 0' }} />}
            <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.04, duration: 0.6, ease }} style={{ transformOrigin: 'bottom', flex: v, background: i === data.length - 1 ? color : color, opacity: i === data.length - 1 ? 1 : 0.82, borderRadius: stack ? '0 0 5px 5px' : 5 }} />
          </div>
          <span className="meta" style={{ fontSize: 9.5 }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={e => { e.stopPropagation(); onChange(!on) }}
      style={{ width: 34, height: 20, borderRadius: 10, background: on ? 'var(--cii)' : '#d4d4d8', position: 'relative', flex: 'none', transition: 'background .2s' }}>
      <motion.span layout transition={spring} style={{ position: 'absolute', top: 2, left: on ? 16 : 2, width: 16, height: 16, borderRadius: 8, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.25)' }} />
    </button>
  )
}

function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => { if (!open) return; const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', on); return () => removeEventListener('keydown', on) }, [open, onClose])
}

/* Portalled to <body> so a transformed parent never becomes its containing block. */
export function Drawer({ open, onClose, children, w = 520 }: { open: boolean; onClose: () => void; children: ReactNode; w?: number }) {
  useEsc(open, onClose)
  return createPortal(
    <AnimatePresence>{open && (
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(10,20,40,.22)', zIndex: 70 }} />
        <motion.aside initial={{ x: w + 40 }} animate={{ x: 0 }} exit={{ x: w + 40 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          style={{ position: 'fixed', top: 10, right: 10, bottom: 10, width: w, maxWidth: 'calc(100vw - 20px)', background: '#fff', borderRadius: 22, boxShadow: '0 24px 80px rgba(0,0,0,.2)', zIndex: 71, overflowY: 'auto', padding: 24 }}>
          <button className="icon-btn" aria-label="Close" onClick={onClose} style={{ position: 'absolute', top: 14, right: 14 }}><X size={18} /></button>
          {children}
        </motion.aside>
      </>
    )}</AnimatePresence>, document.body)
}

export function Modal({ open, onClose, children, w = 620 }: { open: boolean; onClose: () => void; children: ReactNode; w?: number }) {
  useEsc(open, onClose)
  return createPortal(
    <AnimatePresence>{open && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(10,20,40,.28)', zIndex: 80, display: 'grid', placeItems: 'center', padding: 20 }}>
        <motion.div onClick={e => e.stopPropagation()} initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} transition={spring}
          style={{ width: w, maxWidth: '100%', maxHeight: 'calc(100vh - 40px)', overflowY: 'auto', background: '#fff', borderRadius: 22, boxShadow: '0 24px 80px rgba(0,0,0,.22)', padding: 24, position: 'relative' }}>
          <button className="icon-btn" aria-label="Close" onClick={onClose} style={{ position: 'absolute', top: 14, right: 14 }}><X size={18} /></button>
          {children}
        </motion.div>
      </motion.div>
    )}</AnimatePresence>, document.body)
}

/** Simple data table. cols: [header, width] */
export function Table({ cols, children }: { cols: [string, string][]; children: ReactNode }) {
  return (
    <div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
      <div className="adm-row adm-th" style={{ gridTemplateColumns: cols.map(c => c[1]).join(' ') }}>{cols.map(c => <span key={c[0]}>{c[0]}</span>)}</div>
      {children}
    </div>
  )
}
export const Row = ({ cols, children, onClick, hi }: { cols: string; children: ReactNode; onClick?: () => void; hi?: boolean }) => (
  <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1, background: hi ? '#f3f7ff' : 'rgba(255,255,255,0)' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
    className={'adm-row' + (onClick ? ' click' : '')} style={{ gridTemplateColumns: cols }} onClick={onClick}>{children}</motion.div>
)

export const Field = ({ l, children, hint }: { l: ReactNode; children: ReactNode; hint?: string }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, fontWeight: 500 }}>
    {l}{children}{hint && <span className="muted" style={{ fontWeight: 400, fontSize: 11.5 }}>{hint}</span>}
  </label>
)

/** Small toast for admin actions. Returns [say, node]; render node once. */
export function useToast(): [(t: string) => void, ReactNode] {
  const [t, setT] = useState<string | null>(null)
  const say = (m: string) => { setT(m); setTimeout(() => setT(x => (x === m ? null : x)), 2600) }
  const node = createPortal(<AnimatePresence>{t && (
    <motion.div key={t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={spring}
      style={{ position: 'fixed', bottom: 24, left: '50%', translate: '-50% 0', background: '#141414', color: '#fff', padding: '11px 16px', borderRadius: 12, fontSize: 13.5, zIndex: 90, display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 16px 40px rgba(0,0,0,.25)', maxWidth: 'calc(100vw - 32px)' }}>
      <Check size={14} /> {t}
    </motion.div>
  )}</AnimatePresence>, document.body)
  return [say, node]
}

export function SearchBox({ v, set, ph }: { v: string; set: (s: string) => void; ph: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 34, flex: '1 1 220px', minWidth: 0 }}>
      <Search size={14} color="var(--mute)" /><input value={v} onChange={e => set(e.target.value)} placeholder={ph} aria-label={ph} style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, minWidth: 0, background: 'transparent' }} />
      {v && <button aria-label="Clear search" onClick={() => set('')}><X size={13} color="var(--mute)" /></button>}
    </div>
  )
}

/** A fake file picker: shows the chosen name, nothing is uploaded. */
export function FilePick({ label, files, set, multi }: { label: string; files: string[]; set: (f: string[]) => void; multi?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', border: '1px dashed var(--line)', borderRadius: 10, padding: 8, background: '#fafaf9' }}>
      <label className="btn ghost sm" style={{ cursor: 'pointer' }}>
        <Upload size={13} /> {label}
        <input type="file" multiple={multi} style={{ display: 'none' }} onChange={e => { const n = Array.from(e.target.files ?? []).map(f => f.name); if (n.length) set(multi ? [...files, ...n].slice(0, 10) : n.slice(0, 1)) }} />
      </label>
      {files.length === 0 && <span className="muted" style={{ fontSize: 12.5 }}>No file chosen</span>}
      {files.map(f => <span key={f} className="chip" style={{ height: 24, fontSize: 12 }}><FileText size={11} /> {f}<button aria-label={'Remove ' + f} onClick={() => set(files.filter(x => x !== f))}><X size={11} /></button></span>)}
    </div>
  )
}

/** Note on Insights screens: the numbers come from a dedicated analytics tool, not built by hand. */
export function AnalyticsNote() {
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ boxShadow: 'none', padding: '10px 14px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10, background: '#f3f7ff', borderColor: '#cfdcf5', fontSize: 13 }}>
      <BarChart3 size={15} color="var(--cii)" style={{ flex: 'none' }} />
      <span><b style={{ fontWeight: 500 }}>We will use an analytics tool for Insights.</b> <span className="muted">These charts and numbers will come from a dedicated product analytics tool connected to CII AI. What you see here shows the views it will give you.</span></span>
    </motion.div>
  )
}
