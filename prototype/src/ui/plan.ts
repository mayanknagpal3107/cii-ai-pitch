/* Plans and entitlements, shared by the member app and the admin portal.
   Plus and Connect prices and token allowances are the ones on the live ciiai.cii.in admin (Subscriptions page, 8 Dec briefing).
   Intelligence is the third tier CII said it is planning; its price is for CII to set. Guest is our proposal. */
import { useEffect, useState } from 'react'

export type PlanId = 'guest' | 'plus' | 'connect' | 'intel'

export const PLANS: {
  id: PlanId; name: string; short: string; who: string; m: number | null; y: number | null
  tokens: number; history: string; upload: string; status: 'live' | 'planned' | 'proposed'; features: string[]
}[] = [
  { id: 'guest', name: 'Guest', short: 'Guest', who: 'Anyone, before they subscribe', m: 0, y: 0, tokens: 50_000, history: 'This session', upload: 'No uploads', status: 'proposed',
    features: ['5 questions a day', 'Insights videos and public CII reports', 'Answers with sources'] },
  { id: 'plus', name: 'CII AI Plus', short: 'Plus', who: 'Individuals and teams who want answers', m: 750, y: 7500, tokens: 10_00_000, history: 'Limited chat history', upload: 'Document uploads', status: 'live',
    features: ['Ask CII AI with internal CII sources', 'Policy and Tenders advisors', 'Insights, policy, compliance and scheme widgets', 'Upload PDF and Word'] },
  { id: 'connect', name: 'CII AI Connect', short: 'Connect', who: 'MSMEs looking for buyers and partners', m: 2200, y: 22000, tokens: 20_00_000, history: '30-day chat history', upload: 'Larger uploads', status: 'live',
    features: ['Everything in Plus', 'Network: verified B2B contacts, intros sent through CII AI', 'Mentor check-ins', 'Community bots and making your own'] },
  { id: 'intel', name: 'CII AI Intelligence', short: 'Intelligence', who: 'Exporters and growing manufacturers', m: null, y: null, tokens: 50_00_000, history: 'Full history and memory', upload: 'Largest uploads', status: 'planned',
    features: ['Everything in Connect', 'Business advisor: market discovery and reports', 'Partner widgets: GST, cash flow, CBAM, shipments', 'Team seats with an admin'] },
]

export const RANK: Record<PlanId, number> = { guest: 0, plus: 1, connect: 2, intel: 3 }
export const plan = (id: PlanId) => PLANS.find(p => p.id === id)!
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const lakh = (n: number) => (n >= 1_00_00_000 ? (n / 1_00_00_000).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + ' Cr' : (n / 1_00_000).toLocaleString('en-IN', { maximumFractionDigits: 1 }) + ' lakh')

/** Tokens the member has used this billing month (sample start + what their chats spend in this browser). */
export const readUsed = (): number => +(localStorage.getItem('cii-used') || 7_62_400)
export const addUsed = (n: number) => { localStorage.setItem('cii-used', String(Math.round(readUsed() + n))); dispatchEvent(new Event('cii-plan')) }
export const fmtTok = (n: number) => (n >= 1_00_000 ? lakh(n) : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n)))

/** Minimum plan for every bot and widget. CII edits this in Admin > Plans and the app follows. */
export const DEFAULT_ENT: Record<string, PlanId> = {
  // bots
  'bot:cii': 'guest', 'bot:niti': 'plus', 'bot:nivida': 'plus', 'bot:setu': 'connect', 'bot:saathi': 'connect', 'bot:vyapar': 'intel',
  'bot:community': 'connect', 'bot:make': 'connect',
  // widgets
  'w:insights': 'guest', 'w:policy': 'plus', 'w:compliance': 'plus', 'w:events': 'plus', 'w:schemes': 'plus', 'w:tenders': 'plus', 'w:people': 'connect',
  'w:zed': 'connect', 'w:cbam': 'intel', 'w:exportdocs': 'intel', 'w:gst': 'intel', 'w:steel': 'intel', 'w:cash': 'intel', 'w:shipments': 'intel', 'w:credit': 'intel',
}

export const readEnt = (): Record<string, PlanId> => { try { return { ...DEFAULT_ENT, ...JSON.parse(localStorage.getItem('cii-ent') || '{}') } } catch { return DEFAULT_ENT } }
export const saveEnt = (e: Record<string, PlanId>) => { localStorage.setItem('cii-ent', JSON.stringify(e)); dispatchEvent(new Event('cii-plan')) }

export const readPlan = (): PlanId => { const v = localStorage.getItem('cii-plan') as PlanId | null; return v && v in RANK ? v : 'connect' }
export const savePlan = (p: PlanId) => { localStorage.setItem('cii-plan', p); dispatchEvent(new Event('cii-plan')) }

/** Lowest plan that unlocks an item. */
export const needs = (key: string): PlanId => readEnt()[key] ?? 'guest'

/** The member's plan, and whether they can use an item. Re-renders when the plan or the admin's rules change. */
export function usePlan() {
  const [p, setP] = useState<PlanId>(readPlan)
  const [ent, setEnt] = useState(readEnt)
  const [used, setUsed] = useState(readUsed)
  useEffect(() => {
    const on = () => { setP(readPlan()); setEnt(readEnt()); setUsed(readUsed()) }
    addEventListener('cii-plan', on); addEventListener('storage', on)
    return () => { removeEventListener('cii-plan', on); removeEventListener('storage', on) }
  }, [])
  const can = (key: string) => RANK[p] >= RANK[ent[key] ?? 'guest']
  const need = (key: string) => plan(ent[key] ?? 'guest')
  // Weekly limit = a quarter of the monthly tokens, so one heavy week can't use up the month. Resets every Monday.
  const weekCap = plan(p).tokens / 4, weekUsed = Math.max(0, used - 5_67_400)
  return { plan: p, info: plan(p), can, need, set: savePlan, used, left: Math.max(0, plan(p).tokens - used), pct: Math.min(1, used / plan(p).tokens), weekPct: Math.min(1, weekUsed / weekCap), weekReset: 'Mon 21 Dec' }
}
