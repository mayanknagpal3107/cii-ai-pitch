import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Sparkles, Sun, Users, LayoutGrid, MessageCircle, SlidersHorizontal, Search, Fingerprint, Gem, Plus, Home, History, Pin, Settings, Blocks } from 'lucide-react'
import { ADVISORS, AdvisorIcon } from './ui/advisors'
import { CHATS } from './ui/chats'
import Chats from './screens/Chats'
import Profile from './screens/Profile'
import Library from './screens/Library'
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

export type Route = 'login' | 'signup' | 'welcome' | 'today' | 'ask' | 'advisors' | 'connect' | 'whatsapp' | 'plans' | 'control' | 'chats' | 'profile' | 'library'

export const NAV: { id: Route; label: string; icon: typeof Sun; key: string; group: 'member' | 'surface' | 'cii'; h?: Horizon }[] = [
  { id: 'welcome', label: 'Onboarding', icon: Fingerprint, key: '0', group: 'member' },
  { id: 'today', label: 'Home', icon: Sun, key: '1', group: 'member' },
  { id: 'ask', label: 'Ask CII AI', icon: Sparkles, key: '2', group: 'member' },
  { id: 'advisors', label: 'Advisors', icon: LayoutGrid, key: '3', group: 'member' },
  { id: 'library', label: 'Library', icon: Gem, key: 'l', group: 'member' },
  { id: 'chats', label: 'Recent chats', icon: MessageCircle, key: '8', group: 'member' },
  { id: 'profile', label: 'Profile', icon: Fingerprint, key: '9', group: 'member' },
  { id: 'connect', label: 'Connect', icon: Users, key: '4', group: 'member' },
  { id: 'whatsapp', label: 'Everywhere', icon: MessageCircle, key: '5', group: 'surface', h: 1 },
  { id: 'plans', label: 'Membership', icon: Gem, key: '6', group: 'surface' },
  { id: 'control', label: 'Admin portal', icon: SlidersHorizontal, key: '7', group: 'cii' },
]

const readHash = (): Route => {
  const h = location.hash.replace('#', '') as Route
  return h === 'login' || h === 'signup' || NAV.some(n => n.id === h) ? h : 'today'
}

export default function App() {
  const [route, setRoute] = useState<Route>(readHash)
  const [h, setH] = useState<Horizon>(0)
  const [cmd, setCmd] = useState(false)
  const [showBots, setShowBots] = useState(false)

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
          <div className="side-top">
            <span className="brand" style={{ padding: '0 6px', flex: 1 }}><span className="brand-mark">CII</span><span className="brand-name">AI</span></span>
            <button className="icon-btn" aria-label="Search chats" onClick={() => setCmd(true)}><Search size={18} /></button>
          </div>
          <button className="newchat" onClick={() => go('ask')}><Plus size={18} color="#1a73e8" /> New chat</button>

          <div className="nav">
            {([['today', Home, 'Home'], ['advisors', LayoutGrid, 'Advisors'], ['library', Blocks, 'Library'], ['chats', History, 'Recent chats']] as const).map(([id, I, l]) => (
              <button key={id} className={'s-item' + (route === id ? ' on' : '')} onClick={() => go(id)}><I size={18} strokeWidth={1.8} /><span className="t">{l}</span></button>
            ))}
          </div>

          <div className="nav">
            <div className="s-label">Advisors<button onClick={() => go('advisors')}>See all</button></div>
            {ADVISORS.slice(0, showBots ? 6 : 4).map(a => (
              <button key={a.id} className="s-item" onClick={() => go(a.id === 'setu' ? 'connect' : 'ask')}>
                <AdvisorIcon id={a.id} size={24} /><span className="t">{a.name}</span>{(a.id === 'nivida' || a.id === 'niti') && <span className="u" />}
              </button>
            ))}
            <button className="s-more" onClick={() => setShowBots(v => !v)}>{showBots ? 'Show less' : 'Show more'}</button>
          </div>

          <div className="nav">
            <div className="s-label"><Pin size={12} style={{ marginRight: 6 }} />Pinned</div>
            {CHATS.filter(c => c.pinned).map(c => (
              <button key={c.id} className="s-item" onClick={() => go('ask')}><AdvisorIcon id={c.who} size={18} /><span className="t">{c.title}</span>{c.unread && <span className="u" />}</button>
            ))}
          </div>

          <div className="nav">
            <div className="s-label">Recent<button onClick={() => go('chats')}>All</button></div>
            {CHATS.filter(c => !c.pinned).slice(0, 5).map(c => (
              <button key={c.id} className="s-item" onClick={() => go('ask')}><span className="t">{c.title}</span>{c.unread && <span className="u" />}</button>
            ))}
          </div>

          <button className={'s-foot' + (route === 'profile' ? ' on' : '')} onClick={() => go('profile')} style={{ background: route === 'profile' ? '#d3e3fd' : undefined }}>
            {auth ? <img src={auth.photo} alt="" className="avatar" style={{ objectFit: 'cover', width: 34, height: 34 }} /> : <div className="avatar">RG</div>}
            <span style={{ flex: 1, textAlign: 'left' }}><span className="me-name" style={{ display: 'block' }}>Rakesh Gupta</span><span className="me-sub">Profile, settings and admin</span></span>
            <span className="icon-btn" style={{ width: 30, height: 30 }}><Settings size={16} /></span>
          </button>
        </aside>

        <main className="main">
          <header className="top">
            <div className="crumb" style={{ fontSize: 18, color: "var(--ink)", fontFamily: "var(--display)" }}>CII AI <span style={{ color: "var(--mute)", fontSize: 14 }}>&nbsp;· {cur?.label}</span></div>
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
                {route === 'chats' && <Chats go={go} />}
                {route === 'library' && <Library go={go} />}
                {route === 'profile' && <Profile go={go} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <CommandMenu open={cmd} onClose={() => setCmd(false)} go={go} />
    </HorizonCtx.Provider>
  )
}
