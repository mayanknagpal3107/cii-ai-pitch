import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Search, Plus, Check, Users, ArrowRight } from 'lucide-react'
import { WIDGETS, readBoard, saveBoard, type WidgetDef } from '../ui/widgets'
import { ADVISORS, AdvisorIcon } from '../ui/advisors'
import { ease, spring } from '../ui/kit'
import type { Route } from '../App'

const CATS = ['All', 'Compliance', 'Finance', 'Trade', 'Growth', 'Network', 'Knowledge', 'Advisors']

export default function Library({ go }: { go: (r: Route) => void }) {
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [board, setBoard] = useState<string[]>(readBoard)
  const toggle = (id: string) => setBoard(b => { const n = b.includes(id) ? b.filter(x => x !== id) : [...b, id]; saveBoard(n); return n })
  const list = WIDGETS.filter(w => (cat === 'All' || w.cat === cat) && (!q || (w.name + w.d + w.by).toLowerCase().includes(q.toLowerCase())))
  const featured = [WIDGETS.find(w => w.id === 'compliance')!, WIDGETS.find(w => w.id === 'gst')!]

  const Card = ({ w, i }: { w: WidgetDef; i: number }) => {
    const on = board.includes(w.id)
    return (
      <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.025, duration: 0.35, ease }}
        whileHover={{ y: -3 }} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, background: w.hue + '1a', color: w.hue, display: 'grid', placeItems: 'center', flex: 'none' }}><w.icon size={20} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>{w.name}</span><span className="muted" style={{ fontSize: 12 }}>{w.by}</span></span>
        </div>
        <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, flex: 1 }}>{w.d}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="meta" style={{ fontSize: 10.5, display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}><Users size={11} /> {w.users} members · {w.cat}</span>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => toggle(w.id)} className={'chip' + (on ? ' green' : '')}
            style={{ height: 30, padding: '0 12px', background: on ? undefined : 'var(--ink)', color: on ? undefined : '#fff', border: 'none' }}>
            {on ? <><Check size={12} /> On your Home</> : <><Plus size={12} /> Add</>}
          </motion.button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h1 className="h1">Library</h1>
          <p className="sub">Widgets, plugins and advisors from CII councils and partners. Add one and it appears on your Home, already filled with your data.</p>
        </div>
      </div>

      {/* featured, like a marketplace hero */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14, marginBottom: 22 }}>
        {featured.map((w, i) => (
          <motion.div key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.5, ease }}
            style={{ borderRadius: 28, padding: 24, minHeight: 170, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#fff', position: 'relative', overflow: 'hidden',
              background: i ? 'linear-gradient(135deg, #0b8043, #34a853 60%, #81c995)' : 'linear-gradient(135deg, #0b3d91, #9b72cb 70%, #d96570)' }}>
            <span style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.12)' }} />
            <span style={{ fontSize: 11.5, letterSpacing: '.08em', opacity: 0.85 }}>FEATURED · {w.cat.toUpperCase()}</span>
            <span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, fontWeight: 500 }}><w.icon size={22} /> {w.name}</span>
              <span style={{ display: 'block', opacity: 0.9, fontSize: 14, margin: '6px 0 14px', maxWidth: 420 }}>{w.d}</span>
              <button onClick={() => toggle(w.id)} style={{ height: 36, padding: '0 16px', borderRadius: 999, background: '#fff', color: '#1f1f1f', fontWeight: 500, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {board.includes(w.id) ? <><Check size={14} /> On your Home</> : <><Plus size={14} /> Add to Home</>}
              </button>
            </span>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--sunk)', borderRadius: 999, padding: '0 14px', height: 40, width: 280 }}>
          <Search size={15} color="var(--mute)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search the library" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14 }} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{ position: 'relative', height: 34, padding: '0 14px', borderRadius: 999, fontSize: 13.5, fontWeight: 500, color: cat === c ? '#041e49' : 'var(--ink-2)', border: '1px solid ' + (cat === c ? 'transparent' : 'var(--line)') }}>
              {cat === c && <motion.span layoutId="lib-cat" transition={spring} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: '#ffffff' }} />}
              <span style={{ position: 'relative' }}>{c}</span>
            </button>
          ))}
        </div>
      </div>

      {cat === 'Advisors' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {ADVISORS.map(a => (
            <motion.button key={a.id} whileHover={{ y: -3 }} onClick={() => go('ask')} className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', boxShadow: 'none' }}>
              <AdvisorIcon id={a.id} size={60} /><span style={{ fontWeight: 500, fontSize: 16 }}>{a.name}</span><span className="muted" style={{ fontSize: 13 }}>{a.role}</span>
              <span style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{a.line}</span>
              <span className="meta" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>Chat <ArrowRight size={11} /></span>
            </motion.button>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          <AnimatePresence>{list.map((w, i) => <Card key={w.id} w={w} i={i} />)}</AnimatePresence>
        </div>
      )}
    </div>
  )
}
