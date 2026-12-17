import { motion } from 'motion/react'
import { useState } from 'react'
import { ArrowUpRight, Copy, Check, ChevronRight, Lock } from 'lucide-react'
import { usePlan } from '../ui/plan'
import { SURFACES, INSIDE, CII_EMAIL } from '../ui/ecosystem'
import { rise, stagger } from '../ui/kit'
import type { Route } from '../App'

const GROUPS = [
  { g: 'apps', t: 'Apps', d: 'Install once, signed in with the same CII account.' },
  { g: 'chat', t: 'Chat and email', d: 'Ask from the apps you already message in.' },
  { g: 'ai', t: 'Inside your AI tools', d: 'Take CII AI into Claude or ChatGPT with the CII MCP Connector.' },
] as const

/** Every way to use CII AI, on one page. */
export default function Everywhere({ go }: { go: (r: Route) => void }) {
  const [copied, setCopied] = useState(false)
  const pl = usePlan()
  const LOCK: Record<string, string> = { wa: 's:wa', mcp: 's:mcp' }
  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <motion.div variants={stagger} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <motion.div variants={rise}>
          <h1 className="h1" style={{ margin: 0 }}><span className="gtext">CII AI everywhere</span></h1>
          <p className="sub" style={{ margin: '6px 0 0', maxWidth: 640 }}>One account across the CII ecosystem. Your profile, advisors, chats and plan follow you to every surface below.</p>
        </motion.div>
        {GROUPS.map(G => (
          <motion.section variants={rise} key={G.g}>
            <div style={{ fontWeight: 500, fontSize: 16 }}>{G.t}</div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>{G.d}</div>
            <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
              {SURFACES.filter(s => s.g === G.g).map(x => (
                <motion.div key={x.id} whileHover={{ y: -2 }} className="card" style={{ padding: 18, boxShadow: 'none', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span style={{ width: 46, height: 46, borderRadius: 13, background: 'var(--cii)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><x.I size={20} /></span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontWeight: 500 }}>{x.t}{LOCK[x.id] && <span className="chip line" style={{ height: 20, fontSize: 10.5, gap: 4, color: 'var(--cii)', fontWeight: 500 }}><Lock size={10} /> {pl.need(LOCK[x.id]).short} plan</span>}</span>
                    {'x' in x && x.x && <span style={{ display: 'block', fontSize: 11.5, color: 'var(--amber)', fontWeight: 400 }}>{x.x}</span>}<span className="muted" style={{ fontSize: 13, display: 'block', marginTop: 2 }}>{x.d}</span>
                    <span style={{ display: 'block', marginTop: 12 }}>
                      {LOCK[x.id] && !pl.can(LOCK[x.id]) ? <button className="btn ghost sm" onClick={() => go('plans')}><Lock size={12} /> Upgrade to {pl.need(LOCK[x.id]).short}</button>
                        : 'href' in x && x.href ? <a className="btn ghost sm" href={x.href} target="_blank" rel="noreferrer">{x.a} <ArrowUpRight size={12} /></a>
                        : <button className={'btn sm ' + ('on' in x && x.on ? 'ghost' : 'primary')} onClick={() => x.route && go(x.route)}>{'on' in x && x.on && <Check size={12} />} {x.a}</button>}
                    </span>
                  </span>
                </motion.div>
              ))}
            </div>
            {G.g === 'chat' && (
              <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--sunk)', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
                <span style={{ flex: 1 }}><span className="muted">Email or forward anything to </span><b style={{ fontWeight: 500 }}>{CII_EMAIL}</b> <span className="chip line" style={{ height: 18, fontSize: 10, padding: '0 6px' }}>placeholder</span></span>
                <button className="icon-btn" style={{ width: 30, height: 30 }} aria-label="Copy address" onClick={() => { navigator.clipboard?.writeText(CII_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? <Check size={13} /> : <Copy size={13} />}</button>
              </div>)}
          </motion.section>
        ))}
        <motion.section variants={rise}>
          <div style={{ fontWeight: 500, fontSize: 16 }}>Built into other CII apps</div>
          <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>The same assistant appears inside the CII sites members already use.</div>
          <div className="card" style={{ padding: '4px 18px', boxShadow: 'none' }}>
            {[...INSIDE, { I: INSIDE[0].I, t: 'CII website', d: 'Ask about CII, events and publications before you sign in' }, { I: INSIDE[0].I, t: 'CII EAM portal', d: 'Answers about your programmes and documents, where you work' }].map((x, i) => (
              <div key={x.t} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0', borderTop: i ? '1px solid var(--line-2)' : 0 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid var(--line)', display: 'grid', placeItems: 'center', flex: 'none', fontSize: 10, fontWeight: 600, color: 'var(--cii)' }}>CII</span>
                <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>{x.t}</span><span className="muted" style={{ fontSize: 12.5 }}>{x.d}</span></span>
                <ChevronRight size={14} color="var(--mute)" />
              </div>
            ))}
          </div>
        </motion.section>
      </motion.div>
    </div>
  )
}
