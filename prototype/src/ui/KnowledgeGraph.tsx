import { motion } from 'motion/react'
import { useMemo } from 'react'
import { spring } from './kit'

/** The member's "brain": a quiet network graph of what CII AI knows, clustered by topic.
 *  Deterministic layout (no physics), so it never jumps; new nodes pop in where they belong. */
export type KNode = { id: string; label: string; group: string }

export const GROUP_TINT: Record<string, string> = {
  Company: '#0a0a0a', Products: '#3b6cf6', Markets: '#8b5cf6', Challenges: '#e5312f',
  Goals: '#d97706', Interests: '#15803d', Activity: '#15803d', 'Working style': '#71717a',
}
const ORDER = ['Company', 'Products', 'Markets', 'Challenges', 'Goals', 'Interests', 'Activity', 'Working style']

export default function KnowledgeGraph({ nodes, width = 640, height = 420, labels = 'all', center = 'You', newest, thinking, nodeScale }: {
  nodes: KNode[]; width?: number; height?: number; labels?: 'all' | 'hubs' | 'none'; center?: string; newest?: string; thinking?: boolean; nodeScale?: number
}) {
  const cx = width / 2, cy = height / 2
  const placed = useMemo(() => {
    const groups = ORDER.filter(g => nodes.some(n => n.group === g))
    const out: (KNode & { x: number; y: number; hub: boolean; gx: number; gy: number })[] = []
    groups.forEach(g => {
      const gi = ORDER.indexOf(g)
      const a = (gi / ORDER.length) * Math.PI * 2 - Math.PI / 2 + 0.3
      const gx = cx + Math.cos(a) * width * 0.34, gy = cy + Math.sin(a) * height * 0.33
      nodes.filter(n => n.group === g).forEach((n, k) => {
        const r = k === 0 ? 0 : (Math.min(width, height) * 0.045) + Math.sqrt(k) * Math.min(width, height) * 0.055
        const t = k * 2.39996 + gi
        out.push({ ...n, x: gx + Math.cos(t) * r * 1.25, y: gy + Math.sin(t) * r, hub: k === 0, gx, gy })
      })
    })
    return out
  }, [nodes, width, height, cx, cy])

  const links = useMemo(() => {
    const ls: { a: { x: number; y: number }; b: { x: number; y: number }; g: string; id: string; w: number }[] = []
    placed.forEach((n, i) => {
      const hub = placed.find(m => m.group === n.group && m.hub)!
      if (n.hub) ls.push({ a: { x: cx, y: cy }, b: n, g: n.group, id: 'c' + n.id, w: 1.2 })
      else ls.push({ a: hub, b: n, g: n.group, id: 'h' + n.id, w: 0.8 })
      // a few cross-links, so it reads as one mind and not separate lists
      const j = (i * 7 + 3) % placed.length
      const m = placed[j]
      if (i % 2 === 0 && m && m.group !== n.group) ls.push({ a: n, b: m, g: n.group, id: 'x' + n.id + m.id, w: 0.6 })
    })
    return ls
  }, [placed, cx, cy])

  const scale = nodeScale ?? Math.min(width, height) / 420
  const fsScale = Math.max(0.85, Math.min(width, height) / 420)
  // keep labels readable: place below the dot, else above, else hide (the dot keeps a tooltip)
  const labelAt = useMemo(() => {
    const boxes: { x1: number; y1: number; x2: number; y2: number }[] = [{ x1: cx - 40, y1: cy + 10, x2: cx + 40, y2: cy + 30 }]
    const hit = (b: typeof boxes[0]) => boxes.some(o => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1)
    const res: Record<string, number | null> = {}
    ;[...placed].sort((a, b) => Number(b.hub) - Number(a.hub)).forEach(n => {
      const fs = (n.hub ? 11.5 : 10) * fsScale, w = n.label.length * fs * 0.56, r = (n.hub ? 7 : 4) * Math.max(0.6, scale)
      for (const dy of [r + fs + 1, -r - 4]) {
        const b = { x1: n.x - w / 2, y1: n.y + dy - fs, x2: n.x + w / 2, y2: n.y + dy + 2 }
        if (!hit(b)) { boxes.push(b); res[n.id] = dy; return }
      }
      res[n.id] = null
    })
    return res
  }, [placed, cx, cy, scale, fsScale])
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label={`Knowledge graph with ${nodes.length} things CII AI knows`}>
      {links.map(l => {
        const mx = (l.a.x + l.b.x) / 2 + (l.b.y - l.a.y) * 0.15, my = (l.a.y + l.b.y) / 2 - (l.b.x - l.a.x) * 0.15
        return (
          <motion.path key={l.id} d={`M ${l.a.x} ${l.a.y} Q ${mx} ${my} ${l.b.x} ${l.b.y}`} fill="none" stroke={GROUP_TINT[l.g] || '#71717a'}
            strokeOpacity={l.id.startsWith('x') ? 0.12 : 0.22} strokeWidth={l.w * Math.max(0.7, scale)}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
        )
      })}
      {/* centre: the member */}
      <motion.circle cx={cx} cy={cy} r={11 * scale} fill="#0a0a0a"
        animate={{ scale: thinking ? [1, 1.12, 1] : [1, 1.04, 1] }} transition={{ duration: thinking ? 1 : 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      {labels !== 'none' && <text x={cx} y={cy + 24 * fsScale} textAnchor="middle" style={{ font: `600 ${12 * fsScale}px var(--text)`, fill: '#0a0a0a' }}>{center}</text>}
      {placed.map(n => {
        const tint = GROUP_TINT[n.group] || '#71717a'
        const r = (n.hub ? 7 : 4) * Math.max(0.6, scale)
        const dy = labelAt[n.id]
        const showLabel = dy != null && (labels === 'all' || (labels === 'hubs' && n.hub))
        return (
          <g key={n.id}>
            {newest === n.id && (
              <motion.circle cx={n.x} cy={n.y} r={r} fill="none" stroke={tint} initial={{ r, opacity: 0.8 }} animate={{ r: r * 4, opacity: 0 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
            )}
            <motion.circle cx={n.x} cy={n.y} r={r} fill={tint} fillOpacity={n.hub ? 0.95 : 0.75}
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><title>{n.label}</title></motion.circle>
            {showLabel && (
              <motion.text x={n.x} y={n.y + (dy as number)} textAnchor="middle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                style={{ font: `${n.hub ? 600 : 500} ${(n.hub ? 11.5 : 10) * fsScale}px var(--text)`, fill: n.hub ? tint : '#52525b', pointerEvents: 'none' }}>
                {n.label}
              </motion.text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
