import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, AudioLines, Globe2, Landmark, Users, FileSearch, Sparkles } from 'lucide-react'
import Orb from './Orb'
import type { Route } from '../App'

/** The question Ask answers in full (tariffs + CBAM), so the first prompt shows the best answer. */
export const MAIN_Q = 'I export auto components to the US and EU. What tariffs do I pay in the US today, and what do I need to do for CBAM?'

export const HOME_PROMPTS: { l: string; q: string; I: typeof Globe2 }[] = [
  { l: 'US tariffs and CBAM on my auto parts', q: MAIN_Q, I: Globe2 },
  { l: 'What changed for me this week?', q: 'What changed for me this week?', I: Sparkles },
  { l: 'Haryana schemes for my forging unit', q: 'Which Haryana schemes am I eligible for as a forging unit in Faridabad?', I: Landmark },
  { l: 'Buyers for forged flanges in NCR', q: 'Find buyers for forged flanges in Delhi NCR', I: Users },
  { l: 'Summarise the NHAI tender', q: 'Summarise the NHAI forged bridge bearings tender and what I still need', I: FileSearch },
]

/** Hand a question to the Ask screen, which sends it on arrival. */
export const askCII = (go: (r: Route) => void, q: string) => { if (q.trim()) sessionStorage.setItem('cii-ask', q.trim()); go('ask') }

/** "Ask CII": a search bar that stays at the top of Home while the feed scrolls, with suggested prompts. */
export default function AskDock({ go }: { go: (r: Route) => void }) {
  const [q, setQ] = useState('')
  const [stuck, setStuck] = useState(false)
  const [focus, setFocus] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = ref.current?.closest('.view') as HTMLElement | null
    const target: HTMLElement | Window = el || window
    const on = () => setStuck((el ? el.scrollTop : scrollY) > 60)
    target.addEventListener('scroll', on, { passive: true }); on()
    return () => target.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !t.closest('input,textarea')) { e.preventDefault(); input.current?.focus() }
    }
    addEventListener('keydown', on); return () => removeEventListener('keydown', on)
  }, [])
  return (
    <div ref={ref} className={'ask-dock' + (stuck ? ' stuck' : '')} data-tour="askbar">
      <form className="ask-bar" onSubmit={e => { e.preventDefault(); askCII(go, q) }}>
        <span style={{ flex: 'none', display: 'flex' }}><Orb size={30} mood={focus || q ? 'listening' : 'idle'} particles={420} /></span>
        <input ref={input} value={q} onChange={e => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          placeholder="Ask CII anything, in English or Hindi…" aria-label="Ask CII" />
        {!q && !focus && <span className="kbd ask-kbd" aria-hidden>/</span>}
        <button type="button" className="icon-btn" aria-label="Talk to CII AI" onClick={() => { sessionStorage.setItem('cii-voice', '1'); go('ask') }}><AudioLines size={17} /></button>
        <AnimatePresence>{q && (
          <motion.button type="submit" aria-label="Ask" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
            className="ask-send"><ArrowUp size={16} /></motion.button>
        )}</AnimatePresence>
      </form>
      <div className="ask-prompts" role="list" aria-label="Suggested questions">
        {HOME_PROMPTS.map(p => (
          <button key={p.l} role="listitem" className="ask-chip" onClick={() => askCII(go, p.q)}><p.I size={12} />{p.l}</button>
        ))}
      </div>
    </div>
  )
}
