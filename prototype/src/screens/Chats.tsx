import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Search, Pin, PinOff, Plus } from 'lucide-react'
import { AdvisorIcon, advisor } from '../ui/advisors'
import { CHATS, type Chat, STATUS_LABEL } from '../ui/chats'
import { ease } from '../ui/kit'
import type { Route } from '../App'

export default function Chats({ go }: { go: (r: Route) => void }) {
  const [q, setQ] = useState('')
  const [pins, setPins] = useState(CHATS.filter(c => c.pinned).map(c => c.id))
  const list = CHATS.filter(c => !q || (c.title + c.last).toLowerCase().includes(q.toLowerCase()))
  const pinned = list.filter(c => pins.includes(c.id))
  const groups = (['Today', 'Yesterday', 'This week', 'Earlier'] as const).map(g => [g, list.filter(c => c.group === g && !pins.includes(c.id))] as const).filter(([, l]) => l.length)
  const Row = ({ c, i }: { c: Chat; i: number }) => (
    <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03, duration: 0.35, ease }}
      onClick={() => go('ask')} className="chat-row"
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 16, cursor: 'pointer' }}>
      <AdvisorIcon id={c.who} size={40} live={c.status === 'running'} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
          <span style={{ fontWeight: 500, fontSize: 15, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
          {c.status && <span className={'chip ' + (c.status === 'needs-you' ? 'amber' : c.status === 'running' ? '' : 'line')} style={{ height: 22, fontSize: 11 }}>
            {c.status === 'running' ? <span className="spin-arc" style={{ width: 10, height: 10 }} /> : c.status === 'needs-you' ? <span className="pulse-dot" style={{ width: 6, height: 6 }} /> : null} {STATUS_LABEL[c.status]}
          </span>}
          <span className="meta" style={{ fontSize: 11 }}>{c.when}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><b style={{ fontWeight: 500, color: 'var(--ink-2)' }}>{advisor(c.who).name}:</b> {c.sub ? <span className={c.status === 'running' ? 'shimmer' : undefined}>{c.sub}</span> : c.last}</span>
          {c.unread && <span style={{ width: 8, height: 8, borderRadius: 4, background: '#0b3d91' }} />}
        </div>
      </div>
      <button aria-label={pins.includes(c.id) ? 'Unpin' : 'Pin'} className="icon-btn" onClick={e => { e.stopPropagation(); setPins(p => p.includes(c.id) ? p.filter(x => x !== c.id) : [...p, c.id]) }}>
        {pins.includes(c.id) ? <PinOff size={15} /> : <Pin size={15} />}
      </button>
    </motion.div>
  )
  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <style>{'.chat-row:hover{background:var(--sunk)}'}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <h1 className="h1" style={{ flex: 1 }}>Recent chats</h1>
        <button className="newchat" onClick={() => go('ask')}><Plus size={16} color="#0b3d91" /> New chat</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--sunk)', borderRadius: 999, padding: '0 18px', height: 48, marginBottom: 20 }}>
        <Search size={17} color="var(--mute)" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your chats" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }} />
      </div>
      <AnimatePresence>
        {pinned.length > 0 && (
          <motion.div layout key="pinned" style={{ marginBottom: 14 }}>
            <div className="meta" style={{ padding: '0 14px 6px', display: 'flex', alignItems: 'center', gap: 6 }}><Pin size={11} /> Pinned</div>
            {pinned.map((c, i) => <Row key={c.id} c={c} i={i} />)}
          </motion.div>
        )}
        {groups.map(([g, l]) => (
          <motion.div layout key={g} style={{ marginBottom: 14 }}>
            <div className="meta" style={{ padding: '0 14px 6px' }}>{g}</div>
            {l.map((c, i) => <Row key={c.id} c={c} i={i} />)}
          </motion.div>
        ))}
      </AnimatePresence>
      {!list.length && <div className="muted" style={{ padding: 14 }}>No chats match "{q}".</div>}
    </div>
  )
}
