import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Plug, Copy, Check, KeyRound, ShieldCheck, Landmark, FileSearch, Users, CalendarDays, Brain, Sparkles, Lock, RotateCcw, ChevronRight, History, Ban, Eye } from 'lucide-react'
import Orb from '../ui/Orb'
import { ease } from '../ui/kit'
import { usePlan } from '../ui/plan'
import type { Route } from '../App'

/** Placeholder address for the pitch. CII would host the MCP server on its own domain. */
export const MCP_URL = 'https://mcp.ciiai.in/mcp'

type Client = 'claude' | 'chatgpt' | 'other'
const CLIENTS: { id: Client; name: string; steps: string }[] = [
  { id: 'claude', name: 'Claude', steps: 'Settings › Connectors › Add custom connector. Paste the URL and press Connect.' },
  { id: 'chatgpt', name: 'ChatGPT', steps: 'Settings › Apps and connectors › Create. Paste the URL and choose OAuth.' },
  { id: 'other', name: 'Any MCP app', steps: 'Copilot, Cursor or your own agent: add a remote MCP server with this URL.' },
]

const TOOLS: { id: string; I: typeof Plug; t: string; d: string; mode: 'Read' | 'Read and write'; key?: string }[] = [
  { id: 'ask_cii', I: Sparkles, t: 'ask_cii', d: 'A full CII AI answer, grounded in CII sources, with citations.', mode: 'Read' },
  { id: 'search_policy', I: Landmark, t: 'search_policy', d: 'Policies, schemes and notifications CII tracks, filtered to your HS codes.', mode: 'Read' },
  { id: 'find_tenders', I: FileSearch, t: 'find_tenders', d: 'Open tenders matched to your products, capacity and states.', mode: 'Read', key: 'w:tenders' },
  { id: 'member_directory', I: Users, t: 'member_directory', d: 'Verified CII members. Intros go through CII AI and emails stay hidden.', mode: 'Read', key: 'w:people' },
  { id: 'cii_events', I: CalendarDays, t: 'cii_events', d: 'CII events near you and who you could meet there.', mode: 'Read', key: 'w:events' },
  { id: 'memory', I: Brain, t: 'memory', d: 'Your CII profile and saved notes, so answers stay personal. Saves only what you approve.', mode: 'Read and write' },
]

const ASK = 'Do the new BIS rules affect my DN150 flange exports to Germany? And are there tenders I should bid on this week?'
const CALLS = [
  { tool: 'memory', arg: 'read profile', out: 'Gupta Precision Forgings' },
  { tool: 'search_policy', arg: 'hs="7307.91" market="EU"', out: 'BIS QCO, CBAM' },
  { tool: 'find_tenders', arg: 'hs="7307.91" closing<7d', out: '3 tenders, 80%+ fit' },
]
const ROWS = [
  ['NTPC, forged flanges DN50–DN300', '₹1.8 Cr', 'Fri, 18 Dec', '92%'],
  ['BHEL Haridwar, ASME B16.5 flanges', '₹74 L', 'Mon, 21 Dec', '86%'],
  ['IOCL Panipat, pipe fittings rate contract', '₹2.4 Cr', 'Tue, 22 Dec', '81%'],
]

export default function Connector({ go }: { go: (r: Route) => void }) {
  const pl = usePlan()
  const [client, setClient] = useState<Client>('claude')
  const [copied, setCopied] = useState(false)
  const [consent, setConsent] = useState(false)
  const [linked, setLinked] = useState(() => sessionStorage.getItem('cii-mcp') === '1')
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(TOOLS.map(t => [t.id, true])))
  const [run, setRun] = useState(0)
  const c = CLIENTS.find(x => x.id === client)!

  const allow = () => { setConsent(false); setLinked(true); sessionStorage.setItem('cii-mcp', '1'); setRun(r => r + 1) }
  const revoke = () => { setLinked(false); sessionStorage.removeItem('cii-mcp') }
  const copy = () => { navigator.clipboard?.writeText(MCP_URL); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  return (
    <div className="page" style={{ maxWidth: 1180 }}>
      <button className="btn ghost sm" onClick={() => go('everywhere')} style={{ marginBottom: 14 }}>← CII AI everywhere</button>
      {!pl.can('s:mcp') && <div className="card" style={{ padding: '12px 16px', marginBottom: 18, boxShadow: 'none', background: '#f4f7fc', borderColor: '#d9e3f5', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><Lock size={15} color="var(--cii)" /><span style={{ flex: 1, fontSize: 13.5 }}>The connector is part of <b style={{ fontWeight: 500 }}>{pl.need('s:mcp').name}</b>, CII AI's highest plan. You're on {pl.info.short}, so this is a preview.</span><button className="btn primary sm" onClick={() => go('plans')}>See plans</button></div>}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 22, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 320 }}>
          <span style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}><span className="chip blue"><Plug size={12} /> CII MCP Connector</span><span className="chip line" style={{ color: 'var(--cii)', gap: 4 }}><Lock size={11} /> {pl.need('s:mcp').name} only</span></span>
          <h1 className="h1"><span className="gtext">CII AI, inside the assistant you already use</span></h1>
          <p className="sub" style={{ maxWidth: 640 }}>Add CII AI to Claude, ChatGPT or any app that supports MCP. Sign in once with your CII account and your assistant can search CII policy, tenders, the member network and your CII memory, with CII's sources and your plan's limits.</p>
        </div>
        <div className="card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: 'none' }}>
          <motion.span animate={{ background: linked ? 'var(--green)' : 'var(--line)' }} style={{ width: 8, height: 8, borderRadius: 8 }} />
          <span style={{ fontSize: 13.5, fontWeight: 500 }}>{linked ? 'Connected to ' + c.name : 'Not connected'}</span>
          {linked && <button className="btn ghost sm" onClick={revoke}><Ban size={12} /> Revoke</button>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.08fr)', gap: 18, alignItems: 'start' }} className="mcp-grid">
        {/* -------- setup -------- */}
        <div style={{ display: 'grid', gap: 12 }}>
          <div className="card" style={{ padding: 6, display: 'flex', gap: 4, boxShadow: 'none' }}>
            {CLIENTS.map(x => (
              <button key={x.id} onClick={() => setClient(x.id)} style={{ flex: 1, height: 36, borderRadius: 10, position: 'relative', fontSize: 13.5, fontWeight: 500, color: client === x.id ? 'var(--ink)' : 'var(--mute)' }}>
                {client === x.id && <motion.span layoutId="mcp-tab" transition={{ type: 'spring', stiffness: 420, damping: 34 }} style={{ position: 'absolute', inset: 0, borderRadius: 10, background: 'var(--sunk)' }} />}
                <span style={{ position: 'relative' }}>{x.name}</span>
              </button>
            ))}
          </div>

          <Step n={1} t="Copy the connector URL" done={copied || linked}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 8px 8px 12px', borderRadius: 10, background: 'var(--sunk)', marginTop: 8 }}>
              <code className="meta" style={{ flex: 1, fontSize: 12.5, color: 'var(--ink)' }}>{MCP_URL}</code>
              <span className="chip line" style={{ height: 20, fontSize: 10.5 }}>placeholder</span>
              <button className="btn ghost sm" onClick={copy}>{copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}</button>
            </div>
          </Step>

          <Step n={2} t={'Add it in ' + c.name} done={linked}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={client} initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.25, ease }} className="muted" style={{ fontSize: 13, margin: '6px 0 0' }}>{c.steps}</motion.p>
            </AnimatePresence>
          </Step>

          <Step n={3} t="Sign in with your CII account" done={linked}>
            <p className="muted" style={{ fontSize: 13, margin: '6px 0 10px' }}>{c.name} opens a CII sign-in window. You choose what it may use; CII never shares your password, and your plan decides what is unlocked.</p>
            {linked
              ? <span className="chip green"><ShieldCheck size={12} /> Signed in as Rakesh Gupta · CII AI {pl.info.short}</span>
              : <button className="btn primary sm" onClick={() => setConsent(true)}><KeyRound size={13} /> Sign in with CII</button>}
          </Step>

          <Step n={4} t="Choose the tools your assistant can use" done={linked}>
            <div style={{ display: 'grid', gap: 2, marginTop: 8 }}>
              {TOOLS.map(t => {
                const locked = t.key ? !pl.can(t.key) : false
                const active = on[t.id] && !locked
                return (
                  <div key={t.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '9px 4px', borderTop: '1px solid var(--line-2)', opacity: locked ? 0.55 : 1 }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none', color: 'var(--cii)' }}><t.I size={15} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><code style={{ fontFamily: 'var(--mono)', fontSize: 12.5, fontWeight: 500 }}>{t.t}</code><span className="meta" style={{ fontSize: 10 }}>{t.mode}</span></span>
                      <span className="muted" style={{ display: 'block', fontSize: 12.5 }}>{t.d}</span>
                    </span>
                    {locked
                      ? <button className="chip line" style={{ height: 24, fontSize: 11 }} onClick={() => go('plans')}><Lock size={11} /> On {pl.need(t.key!).short}</button>
                      : <Toggle on={active} set={v => setOn(o => ({ ...o, [t.id]: v }))} label={t.t} />}
                  </div>
                )
              })}
            </div>
          </Step>
        </div>

        {/* -------- sample chat -------- */}
        <div style={{ position: 'sticky', top: 12, display: 'grid', gap: 12 }}>
          <AssistantDemo key={run + client} client={c.name} linked={linked} on={on} replay={() => setRun(r => r + 1)} connect={() => setConsent(true)} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
            {[[Eye, 'Only what you allow', 'Answers and sources you can already see in CII AI. Nothing else leaves CII.'], [History, 'Every call logged', 'See what was asked from which app, in Profile and in the Admin portal.'], [RotateCcw, 'Revoke anytime', 'One click here. CII admins can also switch the connector off for everyone.']].map(([I, h, d]) => { const Icon = I as typeof Eye; return (
              <div key={h as string} className="card" style={{ padding: 12, boxShadow: 'none' }}>
                <Icon size={15} color="var(--cii)" />
                <div style={{ fontWeight: 500, fontSize: 13, marginTop: 6 }}>{h as string}</div>
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{d as string}</div>
              </div>
            ) })}
          </div>
        </div>
      </div>

      <AnimatePresence>{consent && <Consent client={c.name} tools={TOOLS.filter(t => on[t.id] && !(t.key && !pl.can(t.key)))} onClose={() => setConsent(false)} onAllow={allow} />}</AnimatePresence>

      <style>{`@media (max-width: 900px) { .mcp-grid { grid-template-columns: minmax(0,1fr) !important; } }`}</style>
    </div>
  )
}

function Step({ n, t, done, children }: { n: number; t: string; done?: boolean; children: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: '14px 16px', boxShadow: 'none', display: 'flex', gap: 12 }}>
      <motion.span animate={{ background: done ? 'var(--cii)' : 'var(--sunk)', color: done ? '#fff' : 'var(--ink)' }} transition={{ duration: 0.3 }}
        style={{ width: 24, height: 24, borderRadius: 24, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 600, flex: 'none', marginTop: 1 }}>
        {done ? <Check size={13} /> : n}
      </motion.span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 14.5 }}>{t}</div>
        {children}
      </div>
    </div>
  )
}

function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)}
      style={{ width: 36, height: 21, borderRadius: 21, background: on ? 'var(--cii)' : 'var(--line)', position: 'relative', flex: 'none', transition: 'background .2s' }}>
      <motion.span animate={{ x: on ? 17 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        style={{ position: 'absolute', top: 2, left: 0, width: 17, height: 17, borderRadius: 17, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.25)' }} />
    </button>
  )
}

function Consent({ client, tools, onClose, onAllow }: { client: string; tools: typeof TOOLS; onClose: () => void; onAllow: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,.32)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 20 }}>
      <motion.div initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.3, ease }}
        onClick={e => e.stopPropagation()} className="card" style={{ width: 420, maxWidth: '100%', padding: 22 }}>
        <div className="meta" style={{ fontSize: 10.5, marginBottom: 14 }}>ciiai.cii.in/authorize</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span className="brand"><span className="brand-mark">CII</span><span className="brand-name">AI</span></span>
          <ChevronRight size={14} color="var(--mute)" />
          <span className="chip line">{client}</span>
        </div>
        <h2 className="h2" style={{ fontSize: 19 }}>{client} wants to use your CII AI account</h2>
        <p className="muted" style={{ fontSize: 13, margin: '6px 0 14px' }}>Signed in as Rakesh Gupta, Gupta Precision Forgings. It will be able to:</p>
        <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
          {tools.map(t => (
            <div key={t.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13 }}>
              <Check size={14} color="var(--green)" style={{ marginTop: 2, flex: 'none' }} />
              <span><code style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{t.t}</code> <span className="muted">· {t.mode.toLowerCase()}</span></span>
            </div>
          ))}
        </div>
        <p className="muted" style={{ fontSize: 12, margin: '0 0 16px' }}>Your password and contacts' emails are never shared. Usage counts against your plan. Revoke any time in CII AI.</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn ghost sm" onClick={onClose}>Cancel</button>
          <button className="btn primary sm" onClick={onAllow}><ShieldCheck size={13} /> Allow</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/** A neutral, generic assistant window (not any vendor's UI) answering with CII AI tools. */
function AssistantDemo({ client, linked, on, replay, connect }: { client: string; linked: boolean; on: Record<string, boolean>; replay: () => void; connect: () => void }) {
  const calls = CALLS.filter(x => on[x.tool])
  const [step, setStep] = useState(0) // 0 asked, 1..n tool calls done, n+1 answer
  useEffect(() => {
    if (!linked) return
    const id = setInterval(() => setStep(s => (s > calls.length ? s : s + 1)), 1100)
    return () => clearInterval(id)
  }, [linked, calls.length])
  const answering = step > calls.length

  return (
    <div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderBottom: '1px solid var(--line-2)', background: 'var(--sunk)' }}>
        <span style={{ display: 'flex', gap: 5 }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 9, height: 9, borderRadius: 9, background: 'var(--line)' }} />)}</span>
        <span style={{ flex: 1, textAlign: 'center', fontSize: 12.5 }} className="muted">{client} · sample chat</span>
        <button className="icon-btn" style={{ width: 26, height: 26 }} aria-label="Replay" onClick={replay}><RotateCcw size={13} /></button>
      </div>

      <div style={{ padding: 18, minHeight: 470, display: 'grid', alignContent: 'start', gap: 14 }}>
        <div style={{ justifySelf: 'end', maxWidth: '82%', background: 'var(--sunk)', padding: '10px 14px', borderRadius: '16px 16px 4px 16px', fontSize: 14 }}>{ASK}</div>

        {!linked ? (
          <div style={{ display: 'grid', gap: 10 }}>
            <p style={{ fontSize: 14, margin: 0 }}>I can give general guidance, but I don't have CII's policy tracker, tender feed or your company profile, so I can't say what applies to you specifically.</p>
            <div className="card" style={{ padding: 12, boxShadow: 'none', display: 'flex', gap: 10, alignItems: 'center', borderStyle: 'dashed' }}>
              <Orb size={28} particles={500} />
              <span style={{ flex: 1, fontSize: 13 }}>Connect CII AI to answer with CII sources and your profile.</span>
              <button className="btn primary sm" onClick={connect}>Connect</button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: 6 }}>
              {calls.map((x, i) => i < step + 1 && (
                <motion.div key={x.tool} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px', border: '1px solid var(--line-2)', borderRadius: 10, fontSize: 12.5 }}>
                  <Orb size={18} particles={260} mood={i < step ? 'idle' : 'thinking'} />
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><span className="muted">CII AI ·</span> <code style={{ fontFamily: 'var(--mono)' }}>{x.tool}</code> <span className="meta" style={{ fontSize: 10.5 }}>{x.arg}</span></span>
                  {i < step ? <span className="meta" style={{ fontSize: 10.5, color: 'var(--green)', whiteSpace: 'nowrap', flex: 'none' }}>{x.out}</span> : <span className="spin-arc" />}
                </motion.div>
              ))}
            </div>

            <AnimatePresence>{answering && (
              <motion.div initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease }} style={{ fontSize: 14, display: 'grid', gap: 10 }}>
                <p style={{ margin: 0 }}><b>Yes, partly.</b> The BIS Quality Control Order for steel flanges covers flanges sold in India, so your German exports are exempt, but your domestic orders need BIS marking from the effective date. For Germany, the bigger item is CBAM: since January 2026 your German buyer has to report embedded emissions for each shipment, so expect them to ask you for that data.</p>
                <p style={{ margin: 0 }}>Three tenders fit your DN150 line and close within a week:</p>
                <div style={{ border: '1px solid var(--line-2)', borderRadius: 10, overflow: 'hidden', fontSize: 12.5 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 92px 44px', gap: 8, padding: '7px 10px', background: 'var(--sunk)', fontWeight: 500 }}><span>Tender</span><span>Value</span><span>Closes</span><span>Fit</span></div>
                  {ROWS.map(r => <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: '1fr 70px 92px 44px', gap: 8, padding: '7px 10px', borderTop: '1px solid var(--line-2)' }}>{r.map((v, i) => <span key={i} style={i ? { fontFamily: 'var(--mono)', fontSize: 11.5 } : undefined}>{v}</span>)}</div>)}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="meta" style={{ fontSize: 10.5 }}>Sources via CII AI</span>
                  {['CII Policy Advocacy', 'Info Tracker · BIS', 'CII CBAM note', 'Tender feed'].map((s, i) => <span key={s} className="chip line" style={{ height: 22, fontSize: 11 }}>[{i + 1}] {s}</span>)}
                </div>
                <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>Want me to save the CBAM checklist to your CII memory, or ask CII AI to introduce you to a member who has supplied NTPC?</p>
                <a href="#ask" style={{ fontSize: 12.5, color: 'var(--cii)', fontWeight: 500, textDecoration: 'none' }}>↗ Continue this chat in CII AI</a>
              </motion.div>
            )}</AnimatePresence>
          </>
        )}
      </div>
    </div>
  )
}
