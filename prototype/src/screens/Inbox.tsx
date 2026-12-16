import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Mail, Copy, Check, Forward, Reply, Puzzle, Smartphone, ArrowUpRight } from 'lucide-react'
import Orb from '../ui/Orb'
import { CII_EMAIL } from '../ui/ecosystem'
import { ease } from '../ui/kit'
import type { Route } from '../App'

type Msg = { from: 'me' | 'ai'; at: string; body: string[]; src?: string[]; chat?: string }
const THREADS: { id: string; subj: string; prev: string; when: string; unread?: boolean; via: string; msgs: Msg[] }[] = [
  { id: 't1', subj: 'CBAM for our flanges to Germany?', prev: 'Only your 7326 forgings are in CBAM scope today. Here is what to prepare…', when: '9:41 AM', unread: true, via: 'Sent from Gmail', msgs: [
    { from: 'me', at: '9:32 AM', body: ['A German buyer asked about CBAM for our flanges. Does it apply to us, and what do we need to send them?'] },
    { from: 'ai', at: '9:41 AM', body: ['From your CII profile, you make flanges (HS 7307.91) and forgings (HS 7326.19). Under the EU CBAM rules, iron and steel articles in chapter 73 are in scope, so your buyer will ask for embedded emissions data per shipment from 2026.', 'What to prepare: plant-level emissions for your forging line, the steel supplier\'s emissions per tonne, and a named contact for verification. The CII Centre of Excellence for Sustainable Development runs a CBAM help desk for members.', 'The full answer, with sources and a checklist, is in your chat.'], src: ['CII CBAM note', 'EU CBAM implementing rules', 'Your CII profile'], chat: 'Continue this chat in CII AI' },
  ] },
  { id: 't2', subj: 'BIS QCO for flanges: when do we need it?', prev: 'From 1 March 2027 for flanges sold in India. Start this week…', when: 'Yesterday', via: 'Sent from iPhone', msgs: [
    { from: 'me', at: 'Yesterday, 6:10 PM', body: ['Heard there is a new BIS order for flanges. When does it start for us?'] },
    { from: 'ai', at: 'Yesterday, 6:14 PM', body: ['The BIS Quality Control Order for steel flanges takes effect on 1 March 2027 and covers flanges sold in India, including your HS 7307.91 products.', 'Certification usually takes 10 to 14 weeks, so the safe start date is this week. CII Policy Advocacy has a 2-page summary and runs a members\' clinic on 8 January.'], src: ['CII Policy Advocacy note', 'BIS notification', 'Your CII profile'], chat: 'Continue this chat in CII AI' },
  ] },
  { id: 't3', subj: 'Your weekly digest · Forgings, Trade, Policy', prev: '2 policy changes, 3 tenders, 1 buyer looking at you…', when: 'Mon', via: 'From CII AI', msgs: [
    { from: 'ai', at: 'Mon, 8:00 AM', body: ['Your week, Rakesh: 2 policy changes for your HS codes (BIS QCO for flanges, an RoDTEP rate update), 3 tenders above 80% fit, and a Stuttgart buyer viewed your profile twice.', 'Reply to this email with any question, or open CII AI.'], chat: 'Open my Home in CII AI' },
  ] },
]

export default function Inbox({ go }: { go: (r: Route) => void }) {
  const [sel, setSel] = useState('t1')
  const [copied, setCopied] = useState(false)
  const t = THREADS.find(x => x.id === sel)!
  return (
    <div className="page" style={{ maxWidth: 1180 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 320 }}>
          <h1 className="h1"><span className="gtext">Email CII AI</span></h1>
          <p className="sub">Email a question about CII, policy, trade or tenders. CII AI answers in plain text from CII knowledge and your CII profile, and links you to continue the same chat in CII AI.</p>
        </div>
        <div className="card" style={{ padding: '10px 12px 10px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: 'none' }}>
          <Mail size={16} color="var(--cii)" />
          <span style={{ fontWeight: 500, fontSize: 16 }}>{CII_EMAIL}</span>
          <span className="chip line" style={{ height: 20, fontSize: 10.5 }}>placeholder</span>
          <button className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(CII_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}</button>
        </div>
      </div>

      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, marginBottom: 18 }}>
        {[[Mail, 'Ask in plain words', 'A question about a policy, a scheme, a tender or a CII event.'], [Reply, 'A short text answer', 'Built from CII knowledge and your CII profile only. No documents or accounts are read.'], [Forward, 'Continue in CII AI', 'Every reply links to the same chat in CII AI, with sources and follow-ups.']].map(([I, h, d]) => { const Icon = I as typeof Mail; return (
          <div key={h as string} className="card" style={{ padding: 14, boxShadow: 'none', display: 'flex', gap: 12 }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none', color: 'var(--cii)' }}><Icon size={16} /></span>
            <span><span style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>{h as string}</span><span className="muted" style={{ fontSize: 12.5 }}>{d as string}</span></span>
          </div>
        ) })}
      </div>

      <div className="card stack-m" style={{ display: 'grid', gridTemplateColumns: '320px minmax(0,1fr)', minHeight: 520, overflow: 'hidden', boxShadow: 'none' }}>
        <div style={{ borderRight: '1px solid var(--line-2)' }}>
          {THREADS.map(x => (
            <button key={x.id} onClick={() => setSel(x.id)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '14px 16px', borderBottom: '1px solid var(--line-2)', background: sel === x.id ? '#f4f7fc' : 'transparent', position: 'relative' }}>
              {sel === x.id && <span style={{ position: 'absolute', left: 0, top: 12, bottom: 12, width: 3, borderRadius: 3, background: 'var(--cii-red)' }} />}
              <div style={{ display: 'flex', gap: 8 }}><span style={{ flex: 1, fontWeight: x.unread ? 600 : 500, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.subj}</span><span className="meta" style={{ fontSize: 10.5 }}>{x.when}</span></div>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.prev}</div>
              <div className="meta" style={{ fontSize: 10, marginTop: 4 }}>{x.via}</div>
            </button>
          ))}
          <div style={{ padding: 16, fontSize: 12.5, color: 'var(--mute)', lineHeight: 1.5 }}>
            Replies never include personal or company documents. The same chat continues in the <b style={{ fontWeight: 500, color: 'var(--ink)' }}><Puzzle size={12} style={{ verticalAlign: -2 }} /> Chrome extension</b> and the <b style={{ fontWeight: 500, color: 'var(--ink)' }}><Smartphone size={12} style={{ verticalAlign: -2 }} /> app</b>.
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
            <div className="h2" style={{ fontSize: 20 }}>{t.subj}</div>
            {t.msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 12 }}>
                {m.from === 'ai' ? <Orb size={34} mood="happy" particles={460} /> : <img src="img/rakesh.jpg" alt="" width={34} height={34} style={{ borderRadius: '50%', objectFit: 'cover', flex: 'none' }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13 }}><b style={{ fontWeight: 500 }}>{m.from === 'ai' ? 'CII AI' : 'Rakesh Gupta'}</b> <span className="muted">&lt;{m.from === 'ai' ? CII_EMAIL : 'rakesh@guptaforgings.in'}&gt; · {m.at}</span></div>
                  {m.from === 'me' && <div className="muted" style={{ fontSize: 12 }}>to {CII_EMAIL}</div>}
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14.5, lineHeight: 1.55 }}>{m.body.map(b => <p key={b} style={{ margin: 0 }}>{b}</p>)}</div>
                  {m.chat && <button className="btn primary sm" style={{ marginTop: 12 }} onClick={() => go(m.chat!.startsWith('Open my Home') ? 'today' : 'ask')}>{m.chat} <ArrowUpRight size={12} /></button>}
                  {m.src && <div className="meta" style={{ fontSize: 10.5, marginTop: 10 }}>Used: {m.src.join(' · ')}</div>}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="meta" style={{ marginTop: 12, textAlign: 'center' }}>{CII_EMAIL} is a placeholder address for this prototype.</div>
    </div>
  )
}
