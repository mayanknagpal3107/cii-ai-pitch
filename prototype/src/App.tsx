import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Sparkles, Sun, Users, LayoutGrid, MessageCircle, SlidersHorizontal, Search, Bookmark, PlayCircle, Fingerprint, Gem } from 'lucide-react'
import { HorizonCtx, HORIZONS, spring, ease, type Horizon } from './ui/kit'
import Today from './screens/Today'
import Ask from './screens/Ask'
import Connect from './screens/Connect'
import Advisors from './screens/Advisors'
import Onboarding from './screens/Onboarding'
import Plans from './screens/Plans'
import WhatsApp from './screens/WhatsApp'
import Control from './screens/Control'
import CommandMenu from './ui/CommandMenu'
import Auth, { readAuth } from './screens/Auth'

export type Route = 'login' | 'signup' | 'welcome' | 'today' | 'ask' | 'advisors' | 'connect' | 'whatsapp' | 'plans' | 'control'

export const NAV: { id: Route; label: string; icon: typeof Sun; key: string; group: 'member' | 'surface' | 'cii'; h?: Horizon }[] = [
  { id: 'welcome', label: 'Onboarding', icon: Fingerprint, key: '0', group: 'member' },
  { id: 'today', label: 'Today', icon: Sun, key: '1', group: 'member' },
  { id: 'ask', label: 'Ask CII AI', icon: Sparkles, key: '2', group: 'member' },
  { id: 'advisors', label: 'Advisors and skills', icon: LayoutGrid, key: '3', group: 'member' },
  { id: 'connect', label: 'Connect', icon: Users, key: '4', group: 'member' },
  { id: 'whatsapp', label: 'Everywhere', icon: MessageCircle, key: '5', group: 'surface', h: 1 },
  { id: 'plans', label: 'Membership', icon: Gem, key: '6', group: 'surface' },
  { id: 'control', label: 'Control room', icon: SlidersHorizontal, key: '7', group: 'cii' },
]

const readHash = (): Route => {
  const h = location.hash.replace('#', '') as Route
  return h === 'login' || h === 'signup' || NAV.some(n => n.id === h) ? h : 'today'
}

export default function App() {
  const [route, setRoute] = useState<Route>(readHash)
  const [h, setH] = useState<Horizon>(0)
  const [cmd, setCmd] = useState(false)

  useEffect(() => {
    const on = () => setRoute(readHash())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd(v => !v) }
      const t = e.target as HTMLElement
      if (t.closest('input,textarea') || e.metaKey || e.ctrlKey || /login|signup/.test(location.hash)) return
      const n = NAV.find(n => n.key === e.key)
      if (n) go(n.id)
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  const go = (r: Route) => { location.hash = r; setRoute(r) }
  const cur = NAV.find(n => n.id === route)
  const auth = readAuth()

  if (route === 'login' || route === 'signup') return <Auth key={route} mode={route} go={go} />

  if (route === 'welcome') return (
    <HorizonCtx.Provider value={{ h, setH }}>
      <div style={{ height: '100%', overflowY: 'auto' }}><Onboarding go={go} /></div>
    </HorizonCtx.Provider>
  )

  return (
    <HorizonCtx.Provider value={{ h, setH }}>
      <div className="shell">
        <aside className="side">
          <div className="brand">
            <span className="brand-mark">CII</span>
            <span className="brand-name">AI <span className="dot live" /></span>
          </div>

          <nav className="nav">
            {(['member', 'surface', 'cii'] as const).map(g => (
              <div key={g} className="nav">
                <div className="nav-label">{g === 'member' ? 'Workspace' : g === 'surface' ? 'Reach' : 'For CII'}</div>
                {NAV.filter(n => n.group === g).map(n => (
                  <button key={n.id} className={'nav-item' + (route === n.id ? ' on' : '')} onClick={() => go(n.id)}>
                    {route === n.id && <motion.span layoutId="nav-pill" className="nav-pill" transition={spring} />}
                    <n.icon size={16} strokeWidth={1.75} />
                    <span>{n.label}</span>
                    {n.h && h < n.h ? <span className="tag-new">{HORIZONS[n.h]}</span> : <span className="kbd">{n.key}</span>}
                  </button>
                ))}
              </div>
            ))}
            <div className="nav-label">Library</div>
            <button className="nav-item"><PlayCircle size={16} strokeWidth={1.75} /><span>Insights</span></button>
            <button className="nav-item"><Bookmark size={16} strokeWidth={1.75} /><span>Saved</span></button>
          </nav>

          <div className="side-foot">
            <div className="credits">
              <div className="credits-row"><span>Connect plan</span><span>62% left</span></div>
              <div className="bar"><i style={{ width: '38%' }} /></div>
            </div>
            <div className="me">
              {auth ? <img src={auth.photo} alt="" className="avatar" style={{ objectFit: 'cover' }} /> : <div className="avatar">RG</div>}
              <div>
                <div className="me-name">Rakesh Gupta</div>
                <div className="me-sub">Gupta Precision Forgings</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="main">
          <header className="top">
            <div className="crumb">Gupta Precision Forgings &nbsp;/&nbsp; <b>{cur?.label}</b></div>
            <div className="top-right">
              <button className="search-btn" onClick={() => setCmd(true)}>
                <Search size={14} /> Search or ask anything <span className="kbd">⌘K</span>
              </button>
              <div className="seg" role="tablist" aria-label="Roadmap horizon">
                {HORIZONS.map((label, i) => (
                  <button key={label} className={h === i ? 'on' : ''} onClick={() => setH(i as Horizon)}>
                    {h === i && <motion.span layoutId="seg-pill" className="seg-pill" transition={spring} />}
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <div className="view">
            <AnimatePresence mode="wait">
              <motion.div
                key={route}
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease }}
                style={{ minHeight: '100%' }}
              >
                {route === 'today' && <Today go={go} />}
                {route === 'ask' && <Ask go={go} />}
                {route === 'connect' && <Connect />}
                {route === 'advisors' && <Advisors />}
                {route === 'plans' && <Plans />}
                {route === 'whatsapp' && <WhatsApp />}
                {route === 'control' && <Control />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <CommandMenu open={cmd} onClose={() => setCmd(false)} go={go} />
    </HorizonCtx.Provider>
  )
}
