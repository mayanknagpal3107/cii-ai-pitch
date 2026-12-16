import { motion } from 'motion/react'
import { Check, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { spring } from './kit'

/** One bar for the whole first-run journey (details → meet CII AI → questions), so it reads as one app. */
const STEPS = ['Your details', 'Meet CII AI', 'Your business']

export function signOut() { sessionStorage.removeItem('cii-auth'); localStorage.removeItem('cii-tour-done'); location.hash = '#login' }

export default function FlowBar({ step, left, right }: { step: 0 | 1 | 2; left?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flowbar" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 16, height: 64, padding: '0 28px', borderBottom: '1px solid var(--line-2)', background: 'var(--bg)', flex: 'none' }}>
      <div className="fb-left" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <a href="../" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'inherit', textDecoration: 'none' }} aria-label="CII AI home">
          <span className="brand-mark">CII</span><span className="brand-name">AI</span>
        </a>
        {left}
      </div>
      <ol className="fb-steps" aria-label="Setup progress" style={{ display: 'flex', alignItems: 'center', gap: 10, listStyle: 'none', margin: 0, padding: 0 }}>
        {STEPS.map((s, i) => {
          const done = i < step, on = i === step
          return (
            <li key={s} className={on ? 'on' : done ? 'done' : ''} aria-current={on ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {i > 0 && <span className="fb-line" style={{ width: 28, height: 1, background: done || on ? 'var(--ink)' : 'var(--line)' }} />}
              <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 11px', borderRadius: 999, fontSize: 12.5, fontWeight: 500, color: on ? '#fff' : done ? 'var(--ink)' : 'var(--faint)' }}>
                {on && <motion.span layoutId="flowbar-pill" transition={spring} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'var(--cii)' }} />}
                <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {done ? <Check size={12} /> : <span className="meta" style={{ fontSize: 10.5, color: 'inherit', opacity: 0.8 }}>{i + 1}</span>}
                  <span className="fb-label">{s}</span>
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="fb-right" style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>{right}<button className="btn ghost sm" onClick={signOut} title="Sign out" aria-label="Sign out" style={{ whiteSpace: 'nowrap' }}><LogOut size={13} /> <span className="d-only">Sign out</span></button></div>
    </div>
  )
}
