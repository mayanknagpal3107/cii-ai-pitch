import Orb from './Orb'
import { motion } from 'motion/react'

export type AdvisorId = 'cii' | 'setu' | 'saathi' | 'niti' | 'nivida' | 'vyapar'

export const ADVISORS: { id: AdvisorId; name: string; role: string; line: string; tint: string; bg: string; skills: string[]; sources: string[] }[] = [
  { id: 'cii', name: 'CII AI', role: 'Your business assistant', line: 'Ask anything. I pull from 7 CII sources and the open web, and hand you to a specialist when it helps.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Answer with sources', 'Summarise a document', 'Translate to Hindi'], sources: ['All CII sources', 'Verified web'] },
  { id: 'setu', name: 'Network', role: 'Find the right people', line: 'I find the right people in the CII network, explain why they matter, and draft the intro for you to approve.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Find buyers', 'Find suppliers', 'Draft intro', 'Track replies'], sources: ['CII Business Network', 'Events', 'MyCII directory'] },
  { id: 'saathi', name: 'Mentor', role: 'Goals and check-ins', line: 'I check in every week, help you set goals, and connect you with founders who have solved the same problem.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Weekly check-in', 'Goal tracking', 'Find a mentor'], sources: ['CII Mentors', 'Intelscribe sessions', 'Best practices'] },
  { id: 'niti', name: 'Policy', role: 'Rules, schemes, compliance', line: 'I watch notifications, schemes and QCOs for your HS codes, and turn each change into a plan with deadlines.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Policy watch', 'Scheme eligibility', 'Compliance plan'], sources: ['Govt notifications', 'CII Policy Advocacy', 'Gazette'] },
  { id: 'nivida', name: 'Tenders', role: 'Find, fit, pre-fill', line: 'I scan tenders every morning, score your fit, and pre-fill documents so you only review and sign.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Tender match', 'Pre-fill bid', 'Deadline alerts'], sources: ['CII Tenders', 'GeM', 'CPPP'] },
  { id: 'vyapar', name: 'Business', role: 'Markets, exports, reports', line: 'I size markets, compare countries and build a report you can take to your bank or board.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Market report', 'Export readiness', 'Pricing check'], sources: ['CII Knowledge Mgmt', 'Trade data', 'Intelscribe'] },
]

export const advisor = (id: AdvisorId) => ADVISORS.find(a => a.id === id)!

/** Dot-built glyphs, one per advisor. Each is drawn from a field of dots so the family reads as one system. */
const GLYPH: Record<AdvisorId, [number, number][]> = (() => {
  const g: Record<string, [number, number][]> = {}
  const N = 9, c = 4
  const all: [number, number][] = []
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) all.push([x, y])
  const d = (x: number, y: number) => Math.hypot(x - c, y - c)
  // CII AI: a dotted sphere
  g.cii = all.filter(([x, y]) => d(x, y) <= 4.1)
  // Setu: a bridge — deck + arch
  g.setu = all.filter(([x, y]) => y === 5 || (y < 5 && Math.abs(Math.hypot(x - 4, (y - 6.2) * 1.4) - 4.6) < 0.7) || ((x === 1 || x === 7) && y > 5))
  // Saathi: two overlapping rings
  g.saathi = all.filter(([x, y]) => Math.abs(Math.hypot(x - 2.8, y - 4) - 2.6) < 0.62 || Math.abs(Math.hypot(x - 5.2, y - 4) - 2.6) < 0.62)
  // Niti: pillars under a pediment
  g.niti = all.filter(([x, y]) => (y === 8) || (y >= 3 && y <= 7 && (x === 1 || x === 4 || x === 7)) || (y < 3 && Math.abs(x - 4) <= y * 1.6 + 0.4 && y >= 0))
  // Nivida: a document with lines
  g.nivida = all.filter(([x, y]) => (x >= 1 && x <= 7 && (y === 0 || y === 8 || x === 1 || x === 7)) || (y % 2 === 0 && y > 1 && y < 8 && x > 2 && x < 6 + (y === 6 ? -1 : 0)))
  // Vyapar: rising bars
  g.vyapar = all.filter(([x, y]) => (x % 2 === 0) && y >= 8 - (x + 1) * 0.95)
  for (const k of ['setu','saathi','niti','nivida','vyapar']) g[k] = g.cii
  return g as Record<AdvisorId, [number, number][]>
})()

export function AdvisorIcon({ id, size = 40, live = false, ring = true }: { id: AdvisorId; size?: number; live?: boolean; ring?: boolean }) {
  if (id === 'cii') return <Orb size={size} mood={live ? 'thinking' : 'idle'} particles={Math.round(Math.min(900, Math.max(260, size * 9)))} label="CII AI" />
  const a = advisor(id)
  const pts = GLYPH[id]
  const s = 100 / 9
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.32, background: ring ? a.bg : 'transparent', display: 'grid', placeItems: 'center', flex: 'none', position: 'relative' }}>
      <svg viewBox="-6 -6 112 112" width={size * 0.72} height={size * 0.72} aria-label={a.name + ' icon'}>
        {pts.map(([x, y], i) => (
          <motion.circle
            key={i}
            cx={x * s + s / 2}
            cy={y * s + s / 2}
            r={s * 0.4}
            fill={a.tint}
            initial={false}
            animate={live ? { opacity: [0.35, 1, 0.35], scale: [0.8, 1.1, 0.8] } : { opacity: 1, scale: 1 }}
            transition={live ? { duration: 1.6, repeat: Infinity, delay: ((x + y) % 9) * 0.08, ease: 'easeInOut' } : { duration: 0.3 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        ))}
      </svg>
    </div>
  )
}
