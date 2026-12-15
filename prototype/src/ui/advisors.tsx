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


export const HUE: Record<AdvisorId, string> = { cii: '#1f1f1f', setu: '#4285f4', saathi: '#34a853', niti: '#ea4335', nivida: '#f29900', vyapar: '#a142f4' }
const BLOB: Record<AdvisorId, string> = {
  cii: '50%', setu: '46% 54% 50% 50% / 52% 48% 52% 48%', saathi: '58% 42% 48% 52% / 50% 56% 44% 50%',
  niti: '42% 58% 52% 48% / 48% 46% 54% 52%', nivida: '50% 50% 40% 60% / 56% 50% 50% 44%', vyapar: '54% 46% 58% 42% / 44% 54% 46% 56%',
}

/** CII AI is the orb. Every specialist is a soft coloured blob with two eyes: one family, told apart by colour. */
export function AdvisorIcon({ id, size = 40, live = false }: { id: AdvisorId; size?: number; live?: boolean; ring?: boolean }) {
  if (id === 'cii') return <Orb size={size} mood={live ? 'thinking' : 'idle'} particles={Math.round(Math.min(900, Math.max(260, size * 9)))} label="CII AI" />
  const a = advisor(id)
  const e = Math.max(2.5, size * 0.1)
  return (
    <motion.div aria-label={a.name} role="img"
      animate={live ? { y: [0, -size * 0.08, 0], scale: [1, 1.04, 1] } : { y: 0, scale: 1 }}
      transition={live ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
      style={{ width: size, height: size, borderRadius: BLOB[id], background: `radial-gradient(120% 120% at 30% 25%, ${HUE[id]}cc, ${HUE[id]})`, flex: 'none', position: 'relative', boxShadow: `inset 0 -${size * 0.06}px ${size * 0.12}px rgba(0,0,0,.12)` }}>
      {[0.36, 0.6].map((x, i) => (
        <motion.span key={i} animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4.2, times: [0, 0.92, 0.96, 1], repeat: Infinity, delay: (id.length % 3) * 0.7 }}
          style={{ position: 'absolute', left: `${x * 100}%`, top: '36%', width: e, height: e * 1.6, borderRadius: e, background: '#fff', transform: `rotate(${i ? 12 : -12}deg)` }} />
      ))}
    </motion.div>
  )
}
