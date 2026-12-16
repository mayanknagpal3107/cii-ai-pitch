import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Mail, Copy, Check, Paperclip, FileText, Image as ImageIcon, Forward, Reply, Puzzle, Smartphone } from 'lucide-react'
import Orb from '../ui/Orb'
import { CII_EMAIL } from '../ui/ecosystem'
import { ease } from '../ui/kit'
import type { Route } from '../App'

type Msg = { from: 'me' | 'ai'; at: string; body: string[]; files?: { n: string; k: 'pdf' | 'img' }[]; acts?: string[]; src?: string[] }
const THREADS: { id: string; subj: string; prev: string; when: string; unread?: boolean; via: string; msgs: Msg[] }[] = [
  { id: 't1', subj: 'Fwd: RFQ from Bremen Autoteile', prev: 'They need flanges to DIN 2633. You qualify, and here is a draft quote…', when: '9:41 AM', unread: true, via: 'Forwarded from Gmail', msgs: [
    { from: 'me', at: '9:32 AM', body: ['Can we do this? Check against our capacity and CBAM.'], files: [{ n: 'RFQ_BA-2291.pdf', k: 'pdf' }, { n: 'drawing_flange_DN150.jpg', k: 'img' }] },
    { from: 'ai', at: '9:41 AM', body: ['Yes. They want 4,000 DN150 flanges to DIN 2633 by April. Your press line can do that in 7 weeks alongside current orders.', 'Two things before you quote: they will ask for CBAM emissions data for these forgings, and the drawing calls for EN 10204 3.1 certificates. Both are doable. I have drafted a quote at your usual margin and a reply asking them to confirm the delivery port.'], acts: ['Draft quote attached', 'CBAM data checklist', 'Reply ready for your approval'], src: ['Your profile', 'CII CBAM note', 'RFQ_BA-2291.pdf'] },
  ] },
  { id: 't2', subj: 'GST notice: what do I do?', prev: 'This is a routine mismatch notice for October. Reply within 30 days…', when: 'Yesterday', via: 'Sent from iPhone', msgs: [
    { from: 'me', at: 'Yesterday, 6:10 PM', body: ['Got this today, please explain'], files: [{ n: 'notice_scan.jpg', k: 'img' }] },
    { from: 'ai', at: 'Yesterday, 6:14 PM', body: ['This is a routine ASMT-10 mismatch notice for October: ₹38,400 of input credit does not match your supplier\'s filing. Reply within 30 days. Most of these close once the supplier corrects their GSTR-1.', 'I have listed the 3 invoices involved and drafted a note to the supplier.'], acts: ['3 invoices found in your GST filer', 'Draft note to supplier'], src: ['notice_scan.jpg', 'Your GST filer'] },
  ] },
  { id: 't3', subj: 'Your weekly digest · Forgings, Trade, Policy', prev: '2 policy changes, 3 tenders, 1 buyer looking at you…', when: 'Mon', via: 'From CII AI', msgs: [
    { from: 'ai', at: 'Mon, 8:00 AM', body: ['Your week, Rakesh: 2 policy changes for your HS codes (BIS QCO for flanges, an RoDTEP rate update), 3 tenders above 80% fit, and a Stuttgart buyer viewed your profile twice.', 'Also on WhatsApp. Reply to this email with any question.'], acts: ['Open my Home'] },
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
          <p className="sub">Email or forward anything, with attachments. CII AI reads it with your profile in mind and replies when it has the context. Replies show up here, in your mailbox and in the app.</p>
        </div>
        <div className="card" style={{ padding: '10px 12px 10px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: 'none' }}>
          <Mail size={16} color="var(--cii)" />
          <span style={{ fontWeight: 500, fontSize: 16 }}>{CII_EMAIL}</span>
          <span className="chip line" style={{ height: 20, fontSize: 10.5 }}>placeholder</span>
          <button className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(CII_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}</button>
        </div>
      </div>

      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, marginBottom: 18 }}>
        {[[Forward, 'Forward anything', 'An RFQ, a notice, a buyer email. Add a line about what you need.'], [Paperclip, 'Attach files', 'PDF, Word, Excel, photos of documents, YouTube links.'], [Reply, 'Get a reply with context', 'Answers use your profile, CII sources and your chats. Actions wait for your approval.']].map(([I, h, d]) => { const Icon = I as typeof Mail; return (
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
            Also works from the <b style={{ fontWeight: 500, color: 'var(--ink)' }}><Puzzle size={12} style={{ verticalAlign: -2 }} /> Chrome extension</b> (send this page to CII AI) and the <b style={{ fontWeight: 500, color: 'var(--ink)' }}><Smartphone size={12} style={{ verticalAlign: -2 }} /> app</b> (share any file to CII AI).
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
                  {m.files && <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>{m.files.map(f => <span key={f.n} className="chip line" style={{ height: 30 }}>{f.k === 'pdf' ? <FileText size={13} /> : <ImageIcon size={13} />} {f.n}</span>)}</div>}
                  {m.acts && <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>{m.acts.map((a, k) => <button key={a} className={'btn sm ' + (k === m.acts!.length - 1 ? 'primary' : 'ghost')} onClick={() => a === 'Open my Home' && go('today')}>{a}</button>)}</div>}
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
