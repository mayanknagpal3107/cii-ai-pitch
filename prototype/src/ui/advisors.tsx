import Orb from './Orb'
import { motion } from 'motion/react'

export type AdvisorId = 'cii' | 'setu' | 'saathi' | 'niti' | 'nivida' | 'vyapar'

export const ADVISORS: { id: AdvisorId; name: string; role: string; line: string; tint: string; bg: string; skills: string[]; sources: string[] }[] = [
  { id: 'cii', name: 'CII AI', role: 'Your generalist', line: 'I can do everything the advisors do. They each go deep on one job; I give you the general focus, and bring one in when it helps.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Answer with sources', 'Summarise a document', 'Translate to Hindi'], sources: ['All CII sources', 'Verified web'] },
  { id: 'setu', name: 'Network', role: 'Find the right people', line: 'I find the right people in the CII network, explain why they matter, and draft the intro for you to approve.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Find buyers', 'Find suppliers', 'Draft intro', 'Track replies'], sources: ['CII Business Network', 'Events', 'MyCII directory'] },
  { id: 'saathi', name: 'Mentor', role: 'Goals and check-ins', line: 'I check in every week, help you set goals, and connect you with founders who have solved the same problem.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Weekly check-in', 'Goal tracking', 'Find a mentor'], sources: ['CII Mentors', 'Intelscribe sessions', 'Best practices'] },
  { id: 'niti', name: 'Policy', role: 'Rules, schemes, compliance', line: 'I watch notifications, schemes and QCOs for your HS codes, and turn each change into a plan with deadlines.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Policy watch', 'Scheme eligibility', 'Compliance plan'], sources: ['Govt notifications', 'CII Policy Advocacy', 'Gazette'] },
  { id: 'nivida', name: 'Tenders', role: 'Find, fit, explain', line: 'I scan tenders every morning, score your fit against your CII profile, and explain eligibility, EMD and dates.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Tender match', 'Pre-fill bid', 'Deadline alerts'], sources: ['CII Tenders', 'GeM', 'CPPP'] },
  { id: 'vyapar', name: 'Business', role: 'Markets, exports, reports', line: 'I size markets, compare countries and build a report you can take to your bank or board.', tint: '#0a0a0a', bg: '#f1f1ef', skills: ['Market report', 'Export readiness', 'Pricing check'], sources: ['CII Knowledge Mgmt', 'Trade data', 'Intelscribe'] },
]

export const advisor = (id: AdvisorId) => ADVISORS.find(a => a.id === id)!

/** What each advisor is for: one dedicated job, one continuous chat. */
export const ABOUT: Record<AdvisorId, { goal: string; experience: string; starters: string[]; last?: { me: string; ai: string; when: string } }> = {
  cii: { goal: 'Answer anything about your business, with sources, in English or Hindi.', experience: 'One chat for everything. When a question needs depth, I hand it to the right advisor and bring the answer back here.', starters: ['How do US tariffs and CBAM affect my auto component exports?', 'Which CII events on manufacturing are in Delhi NCR this month?'] },
  setu: { goal: 'Get you two warm buyer or supplier conversations a month.', experience: 'Tell me who you need. I shortlist members, explain why each one fits, draft the intro, and wait for your approval before anything is sent.', starters: ['Find me EU buyers for forged flanges', 'Who in NCR does forging simulation?'], last: { me: 'Find me a die-steel supplier near Faridabad', ai: 'Shortlisted 3. Priya Sinha in Jamshedpur replied yes, call booked Thursday.', when: '3 days ago' } },
  saathi: { goal: 'Help you set three goals a quarter and actually hit them.', experience: 'A weekly 5-minute check-in on WhatsApp or here. I remember last week, nudge you, and find a founder who solved the same problem.', starters: ['Set my goals for Q1', 'I want to double exports in two years'], last: { me: 'Check in: Q4 goals', ai: '2 of 3 on track. CBAM report is the one at risk.', when: 'Last Monday' } },
  niti: { goal: 'Make sure no rule, scheme or QCO catches you by surprise.', experience: 'I watch every notification for your HS codes. Each change becomes a plan with dates, and I remind you before each one.', starters: ['Which schemes am I eligible for?', 'What does the new BIS QCO mean for me?'], last: { me: 'Does the steel QCO cover my flanges?', ai: 'Yes, from 1 March 2027. Start BIS testing this week to be safe.', when: '2 hours ago' } },
  nivida: { goal: 'Win more of the tenders that fit you, with less paperwork.', experience: 'Every morning I score new tenders against the products and HS codes in your CII profile, and explain what each one needs.', starters: ['Show tenders closing this week', 'What does the NHAI bearings bid need?'], last: { me: 'Any railway tenders for couplers?', ai: 'One at ₹2.4 Cr, 84% fit. EMD and eligibility are in the chat.', when: 'Yesterday' } },
  vyapar: { goal: 'Show you where to sell next, in numbers your bank will trust.', experience: 'Ask about a market or product. I compare countries, duties and demand, and build a report or deck you can take to your board.', starters: ['Compare Germany and Italy for my flanges', 'Build an export-readiness report'] },
}

/** The advisors a member chose (onboarding recommends two). CII AI is always there. */
export const readMine = (): AdvisorId[] => { try { const v = JSON.parse(localStorage.getItem('cii-my-advisors') || ''); return Array.isArray(v) ? v : ['niti', 'setu'] } catch { return ['niti', 'setu'] } }
export const saveMine = (v: AdvisorId[]) => { localStorage.setItem('cii-my-advisors', JSON.stringify(v)); window.dispatchEvent(new Event('cii-mine')) }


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
