import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Minus, Smartphone, MessageCircle, Send, Mail, Bell, Mic, FileText, Pencil, Reply, Paperclip, Star, Inbox, Puzzle } from 'lucide-react'
import { Phone, AppIcon, type OS } from '../ui/devices'
import MobileApp, { CII_EMAIL, type Tab } from './mobile/MobileApp'
import { IOSLock, IOSHome, AndroidHome } from './mobile/HomeScreens'
import { ChatPhone, WA_SCRIPT, TG_SCRIPT, type Msg } from './mobile/ChatBots'
import { spring, ease, rise, stagger, Planned } from '../ui/kit'
import type { Route } from '../App'

const SECTIONS = [['app', 'The app'], ['widgets', 'Widgets'], ['chat', 'WhatsApp and Telegram'], ['digest', 'Digest']] as const

const STEPS: { tab: Tab; t: string; d: string }[] = [
  { tab: 'home', t: 'Home: the morning brief', d: 'An Ask CII bar that stays on top, three things that need you, a 2-minute audio brief in Hindi or English, and a feed from CII. The grid button switches to MyCII, Events, Knowledge and other CII apps, with CII AI inside each.' },
  { tab: 'ask', t: 'Ask: talk, don’t type', d: 'Hold the mic and speak. CII AI shows what it is checking, answers with sources, and turns the answer into a next step.' },
  { tab: 'advisors', t: 'Advisors: six specialists, one memory', d: 'Policy, Tenders, Network, Mentor and Business. Each knows your company, and they hand work to each other.' },
  { tab: 'you', t: 'You: your channels, your rules', d: 'Choose where CII AI reaches you, how often the digest comes, and which CII apps it works inside.' },
]

function Seg<T extends string>({ value, set, options, id }: { value: T; set: (v: T) => void; options: [T, string][]; id: string }) {
  return (
    <div className="seg" role="tablist">
      {options.map(([v, l]) => (
        <button key={v} role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => set(v)}>
          {value === v && <motion.span layoutId={id} className="seg-pill" transition={spring} />}{l}
        </button>
      ))}
    </div>
  )
}

function Head({ k, t, d, tag }: { k: string; t: string; d: string; tag?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease }} style={{ maxWidth: 680, marginBottom: 34 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}><span className="meta" style={{ color: 'var(--cii)' }}>{k}</span>{tag}</div>
      <h2 className="h1" style={{ fontSize: 36 }}>{t}</h2>
      <p className="sub" style={{ fontSize: 16, lineHeight: 1.5 }}>{d}</p>
    </motion.div>
  )
}

/* ---------- 1. the app ---------- */
function AppSection({ os, setOs, tab, setTab }: { os: OS; setOs: (o: OS) => void; tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <section id="app" className="mb-sec">
      <div className="mb-wrap">
        <Head k="01 · The app" t="Everything from the web, in one hand" d="Home, Ask, Advisors and You. The same brain as the web app, built for a factory floor, a car, or five minutes between meetings. Tap the phone, it works." />
        <div className="mb-app">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ marginBottom: 14, width: 'fit-content' }}><Seg id="os1" value={os} set={setOs} options={[['ios', 'iPhone'], ['android', 'Android']]} /></div>
            {STEPS.map((s, i) => {
              const on = tab === s.tab
              return (
                <button key={s.tab} onClick={() => setTab(s.tab)} className={'mb-step' + (on ? ' on' : '')}>
                  <span className="mb-num">{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: 'block', fontWeight: 500, fontSize: 15.5, fontFamily: 'var(--display)' }}>{s.t}</span>
                    <AnimatePresence initial={false}>
                      {on && <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} style={{ display: 'block', overflow: 'hidden', color: 'var(--mute)', fontSize: 13.5, lineHeight: 1.5 }}><span style={{ display: 'block', paddingTop: 4 }}>{s.d}</span></motion.span>}
                    </AnimatePresence>
                  </span>
                </button>
              )
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <AnimatePresence mode="wait">
              <motion.div key={os} initial={{ opacity: 0, rotateY: -14, scale: 0.96 }} animate={{ opacity: 1, rotateY: 0, scale: 1 }} exit={{ opacity: 0, rotateY: 14, scale: 0.96 }} transition={{ duration: 0.45, ease }} style={{ perspective: 1200 }}>
                <Phone os={os} bg={os === 'ios' ? '#f6f5f2' : '#f8f9fc'}><MobileApp os={os} tab={tab} setTab={setTab} /></Phone>
              </motion.div>
            </AnimatePresence>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              [Mic, 'Voice first', 'Hindi, English and Hinglish. Speak a question, hear the brief.'],
              [Bell, 'Few, useful alerts', 'Only deadlines, matches and changes to your HS codes.'],
              [FileText, 'Camera and files', 'Photograph a CII circular or a public notice and ask about it.'],
              [Smartphone, 'Works offline', 'Today’s brief and saved items are kept on the phone.'],
            ].map(([I, t, d], i) => {
              const Ic = I as typeof Mic
              return (
                <motion.div key={t as string} initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5, ease }} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none' }}><Ic size={16} /></span>
                  <span><span style={{ display: 'block', fontWeight: 500 }}>{t as string}</span><span className="muted" style={{ fontSize: 13 }}>{d as string}</span></span>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. widgets ---------- */
function WidgetsSection({ onAsk }: { onAsk: (os: OS) => void }) {
  const items = [
    { el: <IOSLock onAsk={() => onAsk('ios')} />, t: 'iPhone Lock Screen', d: 'Tender match ring, one-tap voice, BIS countdown, and the morning brief as a notification.' },
    { el: <IOSHome onAsk={() => onAsk('ios')} />, t: 'iPhone Home Screen', d: 'Today’s three things, a live tender countdown, and Ask by voice. The CII AI app sits in the dock.' },
    { el: <AndroidHome onAsk={() => onAsk('android')} />, t: 'Android Home Screen', d: 'At-a-glance line, a brief widget in Material shapes, a match ring and an Ask bar on every home screen.' },
  ]
  return (
    <section id="widgets" className="mb-sec alt">
      <div className="mb-wrap">
        <Head k="02 · Widgets" t="The answer is on the home screen before they ask" d="Members don't need to open anything. Widgets show what changed, how long is left, and one button to talk. Tap the orb on any of them to jump into Ask." />
        <div className="mb-row">
          {items.map((x, i) => (
            <motion.div key={x.t} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ delay: i * 0.12, duration: 0.7, ease }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              {x.el}
              <div style={{ maxWidth: 290, textAlign: 'center' }}>
                <div className="h3">{x.t}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{x.d}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 3. chat apps ---------- */
const MATRIX: [string, boolean | string, boolean | string, boolean | string, boolean | string][] = [
  ['Ask anything, with sources', true, true, true, true],
  ['Voice notes in Hindi and English', true, true, true, false],
  ['Send a PDF or photo and ask about it', true, true, true, true],
  ['Tender alerts matched to your HS codes', true, true, true, 'Link'],
  ['Approve an intro to a buyer', true, 'Buttons', 'Buttons', 'Reply'],
  ['Weekly or monthly digest', 'In app', true, true, true],
  ['Hand over to a CII person', true, true, true, true],
]
function ChatSection() {
  return (
    <section id="chat" className="mb-sec">
      <div className="mb-wrap">
        <Head tag={<Planned q="Q2" />} k="03 · WhatsApp and Telegram" t="They don't have to come to us. CII AI goes to them." d="The same assistant, memory and permissions, inside the chat apps members already open fifty times a day. Voice notes, documents, buttons for quick decisions, and a real CII person when it matters." />
        <div className="mb-row" style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <ChatPhone skin="wa" os="android" script={WA_SCRIPT} title="CII AI" subtitle="Official business account" />
            <div style={{ textAlign: 'center', maxWidth: 290 }}><div className="h3">On WhatsApp</div><span className="chip line" style={{ height: 22, fontSize: 11, marginTop: 6, color: 'var(--cii)' }}>CII AI Intelligence plan only</span><div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Voice note in Hindi, reply buttons, a CII tender explained in plain text.</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <ChatPhone skin="tg" os="ios" script={TG_SCRIPT} title="CII AI" subtitle="bot" startDelay={1800} />
            <div style={{ textAlign: 'center', maxWidth: 290 }}><div className="h3">On Telegram</div><div className="muted" style={{ fontSize: 13, marginTop: 4 }}>Slash commands, inline buttons, tender lists and quick explainers.</div></div>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }} className="card" style={{ padding: 0, overflow: 'hidden', alignSelf: 'center', minWidth: 300, flex: '1 1 340px', maxWidth: 440 }}>
            <div style={{ padding: '16px 18px 10px' }}><div className="h3">One assistant, every channel</div><div className="meta" style={{ marginTop: 4 }}>What works where</div></div>
            <table className="mb-tbl">
              <thead><tr><th />{[[Smartphone, 'App'], [MessageCircle, 'WhatsApp'], [Send, 'Telegram'], [Mail, 'Email']].map(([I, l]) => { const Ic = I as typeof Mail; return <th key={l as string}><Ic size={14} /><span>{l as string}</span></th> })}</tr></thead>
              <tbody>{MATRIX.map(([f, ...v], r) => (
                <motion.tr key={f} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + r * 0.05 }}>
                  <td>{f}</td>{v.map((x, i) => <td key={i} className="c">{x === true ? <Check size={14} color="var(--green)" /> : x === false ? <Minus size={14} color="var(--faint)" /> : <span className="meta" style={{ fontSize: 10 }}>{x}</span>}</td>)}
                </motion.tr>
              ))}</tbody>
            </table>
            <div style={{ padding: '12px 18px 16px', fontSize: 12.5, borderTop: '1px solid var(--line-2)', display: 'flex', gap: 8, alignItems: 'center' }}>
              <Mail size={14} /><span>Or just email <b style={{ fontWeight: 500 }}>{CII_EMAIL}</b> and attach anything.</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 4. digest ---------- */
type Freq = 'weekly' | 'monthly'
const TOPICS = ['CBAM', 'BIS QCO', 'Tenders', 'EU buyers', 'Haryana schemes', 'US tariffs'] as const
type Topic = typeof TOPICS[number]
const NEWS: Record<Topic, { e: string; w: string; m: string; stat?: string }> = {
  'CBAM': { e: '🌍', w: 'EU published default carbon values for steel. Yours is 14% under the default, so verified data saves money.', m: 'December: two EU buyers asked for emissions data. Your CBAM checklist is 60% done.', stat: '−14%' },
  'BIS QCO': { e: '🛡️', w: 'BIS QCO for flanges (HS 7307.91) is confirmed for 1 March. Your plan: 3 of 7 steps done.', m: 'You finished 3 of 7 steps this month. Next: factory audit booking by 10 Jan.', stat: '76 days' },
  'Tenders': { e: '📑', w: '5 new tenders match you. NHAI bearings (91%) closes Thursday, 14 of 17 fields ready.', m: '18 tenders matched, you bid on 3. One is shortlisted: Railways forgings, ₹1.2 Cr.', stat: '5 new' },
  'EU buyers': { e: '🤝', w: '2 German Tier-1 buyers viewed your profile. One intro is waiting for your OK.', m: '6 intros sent, 4 replied, 1 sample order requested from Stuttgart.', stat: '2 views' },
  'Haryana schemes': { e: '🏛️', w: 'Haryana raised the MSME interest subsidy to 7% for exporters. You likely qualify.', m: 'Your capital subsidy claim moved to “under review”. Expected in 4 to 6 weeks.', stat: '7%' },
  'US tariffs': { e: '🇺🇸', w: 'No change for HS 7307 this week. Auto parts duty review is due on 20 Jan.', m: 'US tariff on your codes held steady. The 20 Jan review is the one to watch.', stat: 'No change' },
}

function DigestWA({ freq, topics }: { freq: Freq; topics: Topic[] }) {
  const range = freq === 'weekly' ? '8 to 14 Dec' : 'December'
  const script: Msg[] = [{
    me: false, kind: 'buttons', time: freq === 'weekly' ? 'Mon 8:00' : '1 Jan 8:00',
    t: <>
      <b>📬 Your {freq} CII AI digest · {range}</b><br /><br />
      {topics.length === 0 ? <i>Pick at least one interest.</i> : topics.map((k, i) => <span key={k} style={{ display: 'block', marginBottom: 6 }}>{NEWS[k].e} <b>{k}</b>: {freq === 'weekly' ? NEWS[k].w : NEWS[k].m}{i === topics.length - 1 ? '' : ''}</span>)}
      <span style={{ color: '#667781' }}>Reply with a topic name for details, or send a voice note.</span>
    </>,
    buttons: ['↗ Read the full digest', 'Change topics', freq === 'weekly' ? 'Switch to monthly' : 'Switch to weekly'],
  }]
  return (
    <div style={{ position: 'relative' }}>
      <Phone os="android" bg="#efeae2">
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ paddingTop: 30, background: '#fff', borderBottom: '0.5px solid rgba(0,0,0,.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 8px' }}><AppIcon size={32} radius={16} /><div><div style={{ fontWeight: 600, fontSize: 14 }}>CII AI</div><div style={{ fontSize: 11, color: '#667781' }}>Official business account</div></div></div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px 9px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,.05) 1px, transparent 0) 0 0/14px 14px, #efeae2', scrollbarWidth: 'none' }}>
            <AnimatePresence mode="popLayout">
              <motion.div key={freq + topics.join()} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }} style={{ display: 'flex', flexDirection: 'column' }}>
                <ChatInline m={script[0]} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div style={{ height: 44, background: '#f0f2f5' }} />
        </div>
      </Phone>
    </div>
  )
}
/** One static WhatsApp-style bubble with reply buttons (no playback). */
function ChatInline({ m }: { m: Msg }) {
  if (m.kind !== 'buttons') return null
  return (
    <div style={{ maxWidth: '92%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={{ background: '#fff', borderRadius: '8px 8px 2px 2px', padding: '7px 9px 4px', fontSize: 12, lineHeight: 1.42, boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>{m.t}<span style={{ display: 'block', textAlign: 'right', fontSize: 9.5, color: '#8696a0' }}>{m.time}</span></div>
      {m.buttons.map((b, i) => <span key={b} style={{ background: '#fff', color: '#027eb5', borderRadius: i === m.buttons.length - 1 ? '2px 2px 8px 8px' : 2, padding: '7px', fontSize: 12, fontWeight: 500, textAlign: 'center', boxShadow: '0 1px 0.5px rgba(0,0,0,.13)' }}>{b.replace(/^↗ /, '')}</span>)}
    </div>
  )
}

function DigestEmail({ freq, topics }: { freq: Freq; topics: Topic[] }) {
  const subj = topics.length ? `Your ${freq === 'weekly' ? 'week' : 'month'}: ${topics.slice(0, 3).join(', ')}${topics.length > 3 ? ' and more' : ''}` : 'Your digest'
  return (
    <div className="card mb-mail">
      <div className="mb-mail-side">
        <span className="btn primary sm" style={{ width: '100%', justifyContent: 'center', gap: 6 }}><Pencil size={12} /> Compose</span>
        {[[Inbox, 'Inbox', '12'], [Star, 'Starred', ''], [Send, 'Sent', '']].map(([I, l, n], i) => { const Ic = I as typeof Inbox; return <div key={l as string} className={'mb-mail-f' + (i === 0 ? ' on' : '')}><Ic size={14} /><span style={{ flex: 1 }}>{l as string}</span><span className="meta" style={{ fontSize: 10.5 }}>{n as string}</span></div> })}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)' }}>
          <AnimatePresence mode="wait"><motion.div key={subj} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ fontFamily: 'var(--display)', fontSize: 18 }}>{subj}</motion.div></AnimatePresence>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8, fontSize: 12.5 }}>
            <AppIcon size={30} radius={15} />
            <div style={{ flex: 1 }}><b style={{ fontWeight: 500 }}>CII AI</b> <span className="muted">&lt;{CII_EMAIL}&gt;</span><div className="muted" style={{ fontSize: 11.5 }}>to rakesh@guptaprecision.in</div></div>
            <span className="meta">{freq === 'weekly' ? 'Mon 8:00 AM' : '1 Jan, 8:00 AM'}</span>
          </div>
        </div>
        <div style={{ padding: 20, background: 'var(--side)', flex: 1 }}>
          <div style={{ maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--line-2)' }}>
            <div style={{ background: 'linear-gradient(120deg,#0b3d91,#1a1440 60%,#5a1530)', color: '#fff', padding: '18px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontStyle: 'italic', fontWeight: 600, fontSize: 12, border: '1.5px solid #fff', borderRadius: 5, padding: '0 5px' }}>CII</span><span style={{ fontWeight: 500 }}>AI</span><span style={{ flex: 1 }} /><span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, opacity: 0.75 }}>{freq === 'weekly' ? 'WEEKLY · 8–14 DEC' : 'MONTHLY · DECEMBER'}</span></div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 22, marginTop: 12, lineHeight: 1.2 }}>Good morning, Rakesh. {topics.length ? `${topics.length} things moved for you.` : ''}</div>
            </div>
            {freq === 'monthly' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderBottom: '1px solid var(--line-2)' }}>
                {[['18', 'tenders matched'], ['6', 'intros sent'], ['₹4.2 L', 'scheme benefit found']].map(([v, l], i) => (
                  <div key={l} style={{ padding: '12px 14px', borderLeft: i ? '1px solid var(--line-2)' : 0 }}><div style={{ fontFamily: 'var(--display)', fontSize: 20 }}>{v}</div><div className="meta" style={{ fontSize: 10 }}>{l}</div></div>
                ))}
              </div>
            )}
            <div style={{ padding: '6px 22px 8px' }}>
              <AnimatePresence initial={false}>
                {topics.map(k => (
                  <motion.div key={k + freq} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }} style={{ overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line-2)' }}>
                      <span style={{ fontSize: 18 }}>{NEWS[k].e}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><b style={{ fontWeight: 500, flex: 1 }}>{k}</b>{NEWS[k].stat && <span className="meta" style={{ color: 'var(--cii)' }}>{NEWS[k].stat}</span>}</div>
                        <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5 }}>{freq === 'weekly' ? NEWS[k].w : NEWS[k].m}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div style={{ padding: '6px 22px 18px' }}>
              <div style={{ background: 'var(--sunk)', borderRadius: 12, padding: 12, display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 12.5 }}>
                <Reply size={15} style={{ marginTop: 2 }} />
                <span><b style={{ fontWeight: 500 }}>Reply to this email to ask a follow-up.</b> Or continue the same chat in CII AI from the link in every reply <Paperclip size={11} style={{ verticalAlign: -1 }} /> and CII AI answers in this thread with sources.</span>
              </div>
              <div className="meta" style={{ fontSize: 10.5, marginTop: 12, textAlign: 'center' }}>Change topics · Switch to {freq === 'weekly' ? 'monthly' : 'weekly'} · Also on WhatsApp · Unsubscribe</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DigestSection() {
  const [freq, setFreq] = useState<Freq>('weekly')
  const [topics, setTopics] = useState<Topic[]>(['Tenders', 'CBAM', 'BIS QCO', 'EU buyers'])
  const flip = (t: Topic) => setTopics(v => v.includes(t) ? v.filter(x => x !== t) : TOPICS.filter(x => x === t || v.includes(x)))
  return (
    <section id="digest" className="mb-sec alt">
      <div className="mb-wrap">
        <Head k="04 · Digest" t="A digest written for one company" d="Every Monday (or the 1st of the month) each member gets what moved in their own interests: their HS codes, their tenders, their buyers. On WhatsApp and email. Change the interests below and watch both update." />
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 26 }}>
          <Seg id="freq" value={freq} set={setFreq} options={[['weekly', 'Weekly'], ['monthly', 'Monthly']]} />
          <span style={{ width: 1, height: 22, background: 'var(--line)' }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {TOPICS.map(t => {
              const on = topics.includes(t)
              return (
                <motion.button key={t} onClick={() => flip(t)} whileTap={{ scale: 0.95 }} className={'mb-chip' + (on ? ' on' : '')}>
                  <AnimatePresence initial={false}>{on && <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 14, opacity: 1 }} exit={{ width: 0, opacity: 0 }} style={{ display: 'inline-flex', overflow: 'hidden' }}><Check size={12} /></motion.span>}</AnimatePresence>{t}
                </motion.button>
              )
            })}
          </div>
        </div>
        <div className="mb-digest">
          <DigestWA freq={freq} topics={topics} />
          <DigestEmail freq={freq} topics={topics} />
        </div>
      </div>
    </section>
  )
}

/** Separate screen: CII AI on mobile (iOS, Android, widgets), on WhatsApp and Telegram, and as a personal digest. */
export default function Mobile({ go }: { go: (r: Route) => void }) {
  const [os, setOs] = useState<OS>('ios')
  const [tab, setTab] = useState<Tab>('home')
  const [cur, setCur] = useState<string>('app')
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setCur(e.target.id)), { root, rootMargin: '-45% 0px -50% 0px' })
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const askFrom = (o: OS) => { setOs(o); setTab('ask'); jump('app') }
  return (
    <div ref={scroller} className="mb-page">
      <header className="mb-top">
        <button className="btn ghost sm" onClick={() => go('today')} style={{ gap: 6 }}><ArrowLeft size={14} /> Back to app</button>
        <span className="brand" style={{ marginLeft: 6 }}><span className="brand-mark">CII</span><span className="brand-name">AI</span></span>
        <span className="meta" style={{ marginLeft: 4 }}>· Mobile and chat</span>
        <button className="btn ghost sm" style={{ marginLeft: 'auto', gap: 6 }} onClick={() => go('extension')}><Puzzle size={14} /> Chrome extension (experimental)</button>
        <nav className="mb-nav" style={{ marginLeft: 8 }}>
          {SECTIONS.map(([id, l]) => (
            <button key={id} onClick={() => jump(id)} className={cur === id ? 'on' : ''}>
              {cur === id && <motion.span layoutId="mbnav" className="mb-nav-pill" transition={spring} />}<span style={{ position: 'relative' }}>{l}</span>
            </button>
          ))}
        </nav>
      </header>

      <motion.section className="mb-hero" variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} className="meta" style={{ color: 'var(--cii)' }}>CII AI · everywhere members already are</motion.div>
        <motion.h1 variants={rise} className="h1" style={{ fontSize: 60, marginTop: 14, maxWidth: 860 }}>Members don't have to come to CII AI. <span className="gtext">It comes to them.</span></motion.h1>
        <motion.p variants={rise} className="sub" style={{ fontSize: 18, maxWidth: 640, lineHeight: 1.5 }}>An app for iPhone and Android with widgets on the home and lock screen. The same assistant on WhatsApp and Telegram. A digest every week, written for one company. One memory across all of them.</motion.p>
        <motion.div variants={rise} style={{ display: 'flex', gap: 10, marginTop: 26, flexWrap: 'wrap' }}>
          {[[Smartphone, 'iOS and Android app'], [Bell, 'Home and Lock Screen widgets'], [MessageCircle, 'WhatsApp'], [Send, 'Telegram'], [Mail, CII_EMAIL]].map(([I, l]) => { const Ic = I as typeof Mail; return <span key={l as string} className="mb-chip on" style={{ cursor: 'default' }}><Ic size={13} /> {l as string}</span> })}
        </motion.div>
      </motion.section>

      <AppSection os={os} setOs={setOs} tab={tab} setTab={setTab} />
      <WidgetsSection onAsk={askFrom} />
      <ChatSection />
      <DigestSection />

      <footer style={{ padding: '40px 32px 60px', textAlign: 'center' }} className="meta">One CII AI · app, widgets, WhatsApp, Telegram, email, browser extension and every CII app · Sample data for Gupta Precision Forgings (fictional)</footer>
    </div>
  )
}
