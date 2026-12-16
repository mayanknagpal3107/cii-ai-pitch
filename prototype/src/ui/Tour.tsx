import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import Orb, { type OrbMood } from './Orb'
import { spring } from './kit'

/* First visit after onboarding: CII AI walks you round your new home. */
const STEPS: { sel: string; t: string; d: string; mood: OrbMood }[] = [
  { sel: '[data-tour="feed"]', t: 'This is your Home', d: 'A feed made for you: policy changes, tenders, people to meet and insights, ranked by what matters to your business today.', mood: 'happy' },
  { sel: '[data-tour="askbar"]', t: 'Ask CII', d: 'Type, talk, or tap a suggested question. Press / from anywhere on Home to jump here.', mood: 'curious' },
  { sel: '[data-tour="bot-cii"]', t: 'Meet CII AI, your main assistant', d: 'Ask anything, by text or voice, in English or Hindi. It knows your profile and uses only trusted CII sources.', mood: 'excited' },
  { sel: '[data-tour="bots"]', t: 'Your advisors', d: 'CII AI plus two specialists picked for you. Each one does one job, in its own continuous chat. Find more, or make your own, in the Library.', mood: 'curious' },
  { sel: '[data-tour="nav-library"]', t: 'Library of widgets and plugins', d: 'Add a compliance calendar, policy tracker, scheme finder or events map to your Home in one tap.', mood: 'curious' },
  { sel: '[data-tour="nav-chats"]', t: 'All your chats', d: 'Every conversation with CII AI and the advisors, searchable. Pin the ones you come back to.', mood: 'happy' },
  { sel: '[data-tour="profile"]', t: 'Your profile', d: 'What CII AI knows about you and your company. Check it, edit it, or export it any time.', mood: 'happy' },
  { sel: '[data-tour="newchat"]', t: "You're all set", d: 'Start a new chat whenever you like. You can replay this tour from your profile.', mood: 'excited' },
]
export const KEY = 'cii-tour-done'

export default function Tour() {
  const [i, setI] = useState<number | null>(null)
  const [r, setR] = useState<DOMRect | null>(null)
  useEffect(() => { if (!localStorage.getItem(KEY) && !new URLSearchParams(location.search).has('embed')) { const id = setTimeout(() => setI(0), 1400); return () => clearTimeout(id) } }, [])
  useLayoutEffect(() => {
    if (i === null) return
    const measure = () => { const el = document.querySelector(STEPS[i].sel); if (el) { el.scrollIntoView({ block: 'nearest' }); setR(el.getBoundingClientRect()) } }
    measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure)
  }, [i])
  const done = () => { localStorage.setItem(KEY, '1'); setI(null) }
  if (i === null || !r) return null
  const s = STEPS[i], pad = 8
  const box = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: Math.min(r.height + pad * 2, window.innerHeight - 40) }
  const right = box.x + box.w + 360 < window.innerWidth
  const tip = right ? { left: box.x + box.w + 16, top: Math.min(Math.max(16, box.y), window.innerHeight - 260) } : { left: Math.max(16, box.x + box.w / 2 - 170), top: Math.min(box.y + 80, window.innerHeight - 260) }
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 80 }}>
      <motion.div onClick={done} animate={{ left: box.x, top: box.y, width: box.w, height: box.h }} transition={spring}
        style={{ position: 'fixed', borderRadius: 18, boxShadow: '0 0 0 9999px rgba(15,18,28,.55)', outline: '2px solid #8ab4f8' }} />
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
          style={{ position: 'fixed', ...tip, width: 340, background: '#fff', borderRadius: 22, padding: 20, boxShadow: '0 24px 60px rgba(0,0,0,.25)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Orb size={40} mood={s.mood} particles={520} />
            <span className="meta">CII AI · {i + 1} of {STEPS.length}</span>
          </div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 19, fontWeight: 500, marginBottom: 6 }}>{s.t}</div>
          <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>{s.d}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16 }}>
            {STEPS.map((_, k) => <span key={k} style={{ width: k === i ? 18 : 6, height: 6, borderRadius: 6, background: k === i ? '#0b3d91' : 'var(--line)', transition: 'all .3s' }} />)}
            <span style={{ flex: 1 }} />
            {i < STEPS.length - 1 && <button className="btn ghost sm" onClick={done}>Skip</button>}
            {i > 0 && <button className="btn ghost sm" onClick={() => setI(i - 1)}>Back</button>}
            <button className="btn primary sm" onClick={() => (i < STEPS.length - 1 ? setI(i + 1) : done())}>{i < STEPS.length - 1 ? 'Next' : 'Start exploring'}</button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
