import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ChevronDown, Smartphone, Sparkles, Sun, Users, LayoutGrid, MessageCircle, SlidersHorizontal, Search, Fingerprint, Gem, Plus, Home, Pin, Blocks, MessageSquarePlus, Bot, Mail, Hourglass, Lock, Menu, X, Puzzle, Plug } from 'lucide-react'
import { advisor, readMine, AdvisorIcon, type AdvisorId } from './ui/advisors'
import { CHATS, STATUS_LABEL } from './ui/chats'
import Chats from './screens/Chats'
import Profile from './screens/Profile'
import Library from './screens/Library'
import { HorizonCtx, ease, type Horizon } from './ui/kit'
import Today from './screens/Today'
import Ask from './screens/Ask'
import Connect from './screens/Connect'
import Onboarding from './screens/Onboarding'
import Plans from './screens/Plans'
import Billing from './screens/Billing'
import Status from './screens/Status'
import External from './screens/External'
import WhatsApp from './screens/WhatsApp'
import Admin from './screens/admin/Admin'
import { usePlan } from './ui/plan'
import Tour from './ui/Tour'
import MeMenu from './ui/MeMenu'
import Inbox from './screens/Inbox'
import BotBuilder from './ui/BotBuilder'
import CommandMenu from './ui/CommandMenu'
import Auth, { readAuth } from './screens/Auth'
import Mobile from './screens/Mobile'
import Extension from './screens/Extension'
import Connector from './screens/Connector'
import Everywhere from './screens/Everywhere'

export type Route = 'login' | 'signup' | 'welcome' | 'today' | 'ask' | 'advisors' | 'connect' | 'whatsapp' | 'plans' | 'control' | 'chats' | 'profile' | 'library' | 'inbox' | 'mobile' | 'extension' | 'connector' | 'everywhere' | 'billing' | 'status' | 'integrations'

export const NAV: { id: Route; label: string; icon: typeof Sun; key: string; group: 'member' | 'surface' | 'cii'; h?: Horizon }[] = [
  { id: 'welcome', label: 'Onboarding', icon: Fingerprint, key: '0', group: 'member' },
  { id: 'today', label: 'Home', icon: Sun, key: '1', group: 'member' },
  { id: 'ask', label: 'Ask CII AI', icon: Sparkles, key: '2', group: 'member' },
  { id: 'advisors', label: 'Library · Bots', icon: LayoutGrid, key: '3', group: 'member' },
  { id: 'library', label: 'Library', icon: Gem, key: 'l', group: 'member' },
  { id: 'chats', label: 'Recent chats', icon: MessageCircle, key: '8', group: 'member' },
  { id: 'inbox', label: 'Email inbox', icon: Mail, key: 'e', group: 'member' },
  { id: 'connector', label: 'CII MCP Connector', icon: Plug, key: 'c', group: 'member' },
  { id: 'profile', label: 'Profile', icon: Fingerprint, key: '9', group: 'member' },
  { id: 'everywhere', label: 'CII AI everywhere', icon: Smartphone, key: 'w', group: 'member' },
  { id: 'connect', label: 'Connect', icon: Users, key: '4', group: 'member' },
  { id: 'whatsapp', label: 'Everywhere', icon: MessageCircle, key: '5', group: 'surface', h: 1 },
  { id: 'mobile', label: 'Mobile and chat apps', icon: Smartphone, key: 'm', group: 'surface' },
  { id: 'extension', label: 'Chrome extension (experimental)', icon: Puzzle, key: 'x', group: 'surface' },
  { id: 'plans', label: 'Plans and pricing', icon: Gem, key: '6', group: 'surface' },
  { id: 'control', label: 'Admin portal', icon: SlidersHorizontal, key: '7', group: 'cii' },
]

const readHash = (): Route => {
  const h = location.hash.replace('#', '').split('/')[0] as Route
  return h === 'login' || h === 'signup' || h === 'billing' || h === 'status' || h === 'integrations' || NAV.some(n => n.id === h) ? h : 'today'
}

export default function App() {
  const [route, setRoute] = useState<Route>(readHash)
  const [h, setH] = useState<Horizon>(0)
  const [cmd, setCmd] = useState(false)
  const [bot, setBot] = useState<AdvisorId>('cii')
  const [mine, setMine] = useState<AdvisorId[]>(readMine)
  const [newMenu, setNewMenu] = useState(false)
  const [builder, setBuilder] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [recentsOpen, setRecentsOpen] = useState(true)
  const pl = usePlan()
  useEffect(() => { const on = () => setMine(readMine()); addEventListener('cii-mine', on); return () => removeEventListener('cii-mine', on) }, [])
  useEffect(() => { const on = () => setBuilder(true); addEventListener('cii-new-bot', on); return () => removeEventListener('cii-new-bot', on) }, [])
  const openBot = (id: AdvisorId) => { setBot(id); go('ask') }
  const [live, setLive] = useState<AdvisorId | null>(null)
  useEffect(() => { const on = (e: Event) => { const d = (e as CustomEvent).detail; setLive(d.busy ? d.who : null) }; addEventListener('cii-chat', on); return () => removeEventListener('cii-chat', on) }, [])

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

  const go = (r: Route) => { location.hash = r; setRoute(r); setDrawer(false) }
  const cur = NAV.find(n => n.id === route)
  const auth = readAuth()

  if (route === 'login' || route === 'signup') return <Auth key={route} mode={route} go={go} />

  if (route === 'mobile') return <Mobile go={go} />
  if (route === 'status') return <Status go={go} />
  if (route === 'integrations') return <External go={go} />

  if (route === 'extension') return <Extension go={go} />

  if (route === 'control') return <Admin go={go} />

  if (route === 'welcome') return (
    <HorizonCtx.Provider value={{ h, setH }}>
      <div style={{ height: '100%', overflowY: 'auto' }}><Onboarding go={go} /></div>
    </HorizonCtx.Provider>
  )

  return (
    <HorizonCtx.Provider value={{ h, setH }}>
      <div className="shell">
        <aside className={'side' + (drawer ? ' open' : '')}>
          <div className="side-top">
            <span className="brand" style={{ padding: '0 6px', flex: 1 }}><span className="brand-mark">CII</span><span className="brand-name">AI</span></span>
            <button className="icon-btn" aria-label="Search chats" onClick={() => setCmd(true)}><Search size={18} /></button>
            <button className="icon-btn m-only" aria-label="Close menu" onClick={() => setDrawer(false)}><X size={18} /></button>
          </div>
          <span style={{ position: 'relative' }}>
            <button data-tour="newchat" className="newchat" onClick={() => setNewMenu(v => !v)}><Plus size={18} color="#fff" /> New</button>
            <AnimatePresence>{newMenu && (
              <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}
                style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: 250, background: '#fff', border: '1px solid var(--line)', borderRadius: 14, boxShadow: '0 16px 40px rgba(0,0,0,.14)', padding: 6, zIndex: 30 }}>
                {([[MessageSquarePlus, 'New chat', 'Ask CII AI anything', () => openBot('cii')], [Bot, 'New bot', 'Make an advisor for one job', () => setBuilder(true)]] as const).map(([I, t, d, f]) => (
                  <button key={t} className="menu-row" onClick={() => { setNewMenu(false); f() }} style={{ display: 'flex', gap: 12, alignItems: 'center', width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: 10 }}>
                    <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--sunk)', display: 'grid', placeItems: 'center', color: 'var(--cii)' }}><I size={16} /></span>
                    <span><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{t}</span><span className="muted" style={{ fontSize: 12 }}>{d}</span></span>
                  </button>
                ))}
              </motion.div>
            )}</AnimatePresence>
          </span>

          <div className="nav">
            {([['today', Home, 'Home'], ['library', Blocks, 'Library'], ['inbox', Mail, 'Email inbox']] as const).map(([id, I, l]) => (
              <button key={id} data-tour={'nav-' + id} className={'s-item' + (route === id ? ' on' : '')} onClick={() => go(id)}><I size={18} strokeWidth={1.8} /><span className="t">{l}</span></button>
            ))}
          </div>

          <div className="nav">
            <div className="s-label" data-tour="bots">Your advisors<button onClick={() => go('advisors')}>Explore</button></div>
            {(['cii', ...mine] as AdvisorId[]).map(id => advisor(id)).map(a => (
              !pl.can('bot:' + a.id) ? (
                <button key={a.id} className="s-item" title={'Available on ' + pl.need('bot:' + a.id).name} onClick={() => go('plans')} style={{ color: 'var(--mute)', height: 46 }}>
                  <span style={{ opacity: 0.45, display: 'flex' }}><AdvisorIcon id={a.id} size={24} /></span><span className="t">{a.name}<span className="s-sub">On {pl.need('bot:' + a.id).short}</span></span><span className="s-status"><Lock size={12} /></span>
                </button>
              ) :
              <button key={a.id} data-tour={'bot-' + a.id} className={'s-item' + (route === 'ask' && bot === a.id ? ' on' : '')} onClick={() => openBot(a.id)}>
                <AdvisorIcon id={a.id} size={24} live={live === a.id} /><span className="t">{a.name}{live === a.id && <span className="s-sub shimmer">Answering…</span>}</span>{live === a.id ? <span className="s-status"><span className="spin-arc" /></span> : a.id === 'niti' && <span className="u" />}
              </button>
            ))}
          </div>

          <div className="nav">
            <div className="s-label"><Pin size={12} style={{ marginRight: 6 }} />Pinned</div>
            {CHATS.filter(c => c.pinned).map(c => (
              <button key={c.id} className="s-item" title={c.status ? STATUS_LABEL[c.status] + ': ' + c.sub : c.title} onClick={() => openBot(c.who)} style={{ height: c.status ? 46 : undefined }}>
                <AdvisorIcon id={c.who} size={18} live={c.status === 'running'} />
                <span className="t">{c.title}{c.sub && <span className={'s-sub' + (c.status === 'running' ? ' shimmer' : '')}>{c.sub}</span>}</span>
                <span className="s-status">{c.status === 'running' ? <span className="spin-arc" /> : c.status === 'needs-you' ? <span className="pulse-dot" /> : c.status === 'waiting' ? <Hourglass size={12} color="var(--mute)" /> : c.unread ? <span className="u" /> : null}</span>
              </button>
            ))}
          </div>

          <div className="nav">
            <button className="s-label" onClick={() => setRecentsOpen(o => !o)} style={{ width: '100%', cursor: 'pointer' }}>Recents <ChevronDown size={12} style={{ marginLeft: 4, transform: recentsOpen ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} /></button>
            <AnimatePresence initial={false}>{recentsOpen && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} style={{ overflow: 'hidden' }}>
                {CHATS.filter(c => !c.pinned).map(c => (
                  <button key={c.id} className="s-item" title={c.status ? STATUS_LABEL[c.status] + ': ' + c.sub : c.title} onClick={() => openBot(c.who)} style={{ height: 32, fontSize: 13.5 }}>
                    <span className="t">{c.title}</span>
                    <span className="s-status">{c.status === 'running' ? <span className="spin-arc" /> : c.status === 'needs-you' ? <span className="pulse-dot" /> : c.status === 'waiting' ? <Hourglass size={12} color="var(--mute)" /> : c.unread ? <span className="u" /> : null}</span>
                  </button>
                ))}
                <button className="s-item" onClick={() => go('chats')} style={{ height: 32, fontSize: 13.5, color: 'var(--mute)' }}><span className="t">View all</span></button>
              </motion.div>
            )}</AnimatePresence>
          </div>

          <MeMenu go={go} photo={auth?.photo} active={route === 'profile'} />
        </aside>

        <AnimatePresence>{drawer && <motion.div className="side-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />}</AnimatePresence>

        <main className="main">
          <header className="top">
            <button className="icon-btn m-only" aria-label="Open menu" onClick={() => setDrawer(true)} style={{ marginLeft: -8 }}><Menu size={20} /></button>
            <div className="crumb" style={{ fontSize: 18, color: "var(--ink)", fontFamily: "var(--display)" }}>CII AI <span style={{ color: "var(--mute)", fontSize: 14 }}>&nbsp;· {cur?.label}</span></div>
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
                {route === 'ask' && <Ask key={bot} who={bot} go={go} />}
                {route === 'connect' && <Connect />}
                {route === 'advisors' && <Library go={go} openBot={openBot} start="Bots" />}
                {route === 'plans' && <Plans go={go} />}
                {route === 'billing' && <Billing go={go} />}
                {route === 'whatsapp' && <WhatsApp />}
                {route === 'chats' && <Chats go={go} />}
                {route === 'inbox' && <Inbox go={go} />}
                {route === 'connector' && <Connector go={go} />}
                {route === 'library' && <Library go={go} openBot={openBot} />}
                {route === 'profile' && <Profile go={go} />}
                {route === 'everywhere' && <Everywhere go={go} />}
              </motion.div>
            </AnimatePresence>
          </div>

          <nav className="tabbar m-only" aria-label="Main">
            {([['today', Home, 'Home'], ['library', Blocks, 'Library'], ['ask', Sparkles, 'Ask'], ['inbox', Mail, 'Inbox']] as const).map(([id, I, l]) => {
              const on = route === id || (id === 'library' && route === 'advisors')
              return (
                <button key={id} className={'tab' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined} onClick={() => (id === 'ask' ? openBot('cii') : go(id))}>
                  {on && <motion.span layoutId="tab-on" className="tab-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <I size={20} strokeWidth={on ? 2.1 : 1.7} /><span>{l}</span>
                </button>
              )
            })}
          </nav>
        </main>
      </div>
      {route === 'today' && <Tour />}
      <AnimatePresence>{builder && <BotBuilder onClose={() => setBuilder(false)} />}</AnimatePresence>
      <CommandMenu open={cmd} onClose={() => setCmd(false)} go={go} />
    </HorizonCtx.Provider>
  )
}
