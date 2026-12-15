import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Search, CornerDownLeft } from 'lucide-react'
import { NAV, type Route } from '../App'
import { ADVISORS, AdvisorIcon } from './advisors'

export default function CommandMenu({ open, onClose, go }: { open: boolean; onClose: () => void; go: (r: Route) => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const items = [
    ...NAV.map(n => ({ k: 'Go to ' + n.label, run: () => go(n.id), icon: <n.icon size={15} /> })),
    ...ADVISORS.map(a => ({ k: 'Ask ' + a.name + ' · ' + a.role, run: () => go('ask'), icon: <AdvisorIcon id={a.id} size={20} ring={false} /> })),
  ].filter(x => x.k.toLowerCase().includes(q.toLowerCase()))
  useEffect(() => { setI(0) }, [q, open])
  useEffect(() => {
    if (!open) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') { e.preventDefault(); setI(v => Math.min(items.length - 1, v + 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setI(v => Math.max(0, v - 1)) }
      if (e.key === 'Enter' && items[i]) { items[i].run(); onClose() }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  })
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,.18)', backdropFilter: 'blur(2px)', zIndex: 80, display: 'grid', justifyItems: 'center', paddingTop: '14vh' }}>
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.18 }}
            onClick={e => e.stopPropagation()} className="card" style={{ width: 'min(560px, 92vw)', height: 'fit-content', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid var(--line-2)' }}>
              <Search size={16} color="var(--mute)" />
              <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search, jump, or ask an advisor…" style={{ border: 0, outline: 0, flex: 1, fontSize: 16, background: 'none' }} />
              <span className="kbd">esc</span>
            </div>
            <div style={{ maxHeight: 360, overflowY: 'auto', padding: 6 }}>
              {items.map((x, k) => (
                <button key={x.k} onMouseEnter={() => setI(k)} onClick={() => { x.run(); onClose() }}
                  style={{ position: 'relative', width: '100%', display: 'flex', gap: 10, alignItems: 'center', padding: '9px 10px', borderRadius: 10, textAlign: 'left' }}>
                  {i === k && <motion.span layoutId="cmd-hi" transition={{ type: 'spring', stiffness: 500, damping: 40 }} style={{ position: 'absolute', inset: 0, borderRadius: 10, background: 'var(--sunk)' }} />}
                  <span style={{ position: 'relative', display: 'flex' }}>{x.icon}</span>
                  <span style={{ position: 'relative', flex: 1 }}>{x.k}</span>
                  {i === k && <CornerDownLeft size={13} style={{ position: 'relative' }} color="var(--mute)" />}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
