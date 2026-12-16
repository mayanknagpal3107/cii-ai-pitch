import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Keyboard, X, Mic, MicOff, Check, FileText, Image as ImageIcon, MonitorPlay as Youtube, FileType2, Paperclip, Link2, Loader2 } from 'lucide-react'
import Orb from './Orb'
import { spring, ease, useNarrow } from './kit'

/* ---------- Voice: talk in real time, see the transcript, watch CII AI act ---------- */
export type VoiceLine = { who: 'ai' | 'me'; t: string; act?: string }

export function VoiceSheet({ title, script, onClose, onDone }: { title: string; script: VoiceLine[]; onClose: () => void; onDone?: () => void }) {
  const [i, setI] = useState(0)          // current line
  const [chars, setChars] = useState(0)  // typed so far in current line
  const [muted, setMuted] = useState(false)
  const [acts, setActs] = useState<string[]>([])
  const end = useRef<HTMLDivElement>(null)
  const narrow = useNarrow()
  const line = script[i]
  const finished = i >= script.length
  useEffect(() => {
    if (finished || muted) return
    if (chars < line.t.length) { const id = setTimeout(() => setChars(c => Math.min(line.t.length, c + (line.who === 'ai' ? 2 : 1))), line.who === 'ai' ? 28 : 45); return () => clearTimeout(id) }
    const id = setTimeout(() => { if (line.act) setActs(a => [...a, line.act!]); setI(v => v + 1); setChars(0) }, line.who === 'ai' ? 650 : 450)
    return () => clearTimeout(id)
  }, [i, chars, muted, finished, line])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [i, acts.length])
  const mood = finished ? 'happy' : muted ? 'idle' : line.who === 'ai' ? 'responding' : 'listening'
  const shown = script.slice(0, i + 1)
  return createPortal(
    <motion.div className="voice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      style={{ position: 'fixed', inset: 0, zIndex: 70, background: '#f7f6f3', backdropFilter: 'blur(10px)', display: 'grid', gridTemplateRows: 'auto 1fr auto', padding: '22px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="chip" style={{ height: 30 }}><span className="rec-dot" /> {title}</span>
        <span className="meta d-only">Hindi and English · live transcript saved to this chat</span>
        <button className="icon-btn" style={{ marginLeft: 'auto' }} aria-label="End voice" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="stack-m voice-mid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 32, minHeight: 0, maxWidth: 1100, width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0 18px' }}>
            <Orb size={narrow ? 120 : 200} mood={mood} particles={narrow ? 900 : 1500} />
            <div className="meta" style={{ marginTop: 6 }}>{finished ? 'Done' : muted ? 'Paused' : line.who === 'ai' ? 'CII AI is speaking' : 'Listening…'}</div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, maskImage: 'linear-gradient(to bottom, transparent, #000 18%)', paddingTop: 30 }}>
            {shown.map((l, k) => {
              const cur = k === i && !finished
              const text = cur ? l.t.slice(0, chars) : l.t
              return (
                <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: cur ? 1 : 0.5, y: 0 }} transition={{ duration: 0.3, ease }}
                  style={{ fontFamily: 'var(--display)', fontSize: narrow ? 17 : 21, lineHeight: 1.35, fontWeight: l.who === 'ai' ? 400 : 300, color: l.who === 'ai' ? 'var(--ink)' : 'var(--ink-2)', alignSelf: l.who === 'me' ? 'flex-end' : 'flex-start', maxWidth: '85%', textAlign: l.who === 'me' ? 'right' : 'left' }}>
                  <span className="meta" style={{ display: 'block', fontSize: 10.5 }}>{l.who === 'ai' ? 'CII AI' : 'You'}</span>
                  {text}{cur && <span className="caret" />}
                </motion.div>
              )
            })}
            <div ref={end} />
          </div>
        </div>
        <div className="card voice-acts" style={{ alignSelf: 'center', padding: 18, boxShadow: 'none' }}>
          <div style={{ fontWeight: 500, marginBottom: 2 }}>Doing as we talk</div>
          <div className="muted d-only" style={{ fontSize: 12.5, marginBottom: 12 }}>CII AI fills in details and takes actions while you speak.</div>
          {acts.length === 0 && <div className="sk" style={{ height: 14, borderRadius: 6, width: '70%' }} />}
          <AnimatePresence initial={false}>
            {acts.map(a => (
              <motion.div key={a} initial={{ opacity: 0, x: 10, filter: 'blur(3px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} transition={spring}
                style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, padding: '6px 0' }}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--cii)', display: 'grid', placeItems: 'center', flex: 'none', marginTop: 1 }}><Check size={11} color="#fff" /></span>{a}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <div className="voice-ctl" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, paddingTop: 12, flexWrap: 'wrap' }}>
        <button className="btn ghost" onClick={onClose}><Keyboard size={14} /> Switch to text</button>
        <motion.button whileTap={{ scale: 0.92 }} className="btn" onClick={() => setMuted(m => !m)} aria-label={muted ? 'Unmute' : 'Mute'}
          style={{ width: 56, height: 56, borderRadius: 28, justifyContent: 'center', background: muted ? 'var(--cii-red)' : 'var(--ink)', color: '#fff', border: 'none' }}>{muted ? <MicOff size={20} /> : <Mic size={20} />}</motion.button>
        {finished && onDone && <button className="btn primary" onClick={onDone}><Check size={14} /> Save and continue</button>}
      </div>
    </motion.div>,
    document.body
  )
}

/* ---------- Attach: PDF, Word, image or a YouTube link ---------- */
export type Attachment = { id: number; kind: 'pdf' | 'word' | 'image' | 'youtube'; name: string; meta: string; ready: boolean }
const KINDS = [
  { k: 'pdf', I: FileText, t: 'PDF', d: 'Public notices, tenders, CII reports', name: 'BIS_QCO_steel_flanges.pdf', meta: '12 pages' },
  { k: 'word', I: FileType2, t: 'Word document', d: '.doc or .docx', name: 'CII_CBAM_briefing.docx', meta: '4 pages' },
  { k: 'image', I: ImageIcon, t: 'Image or photo', d: 'CII circulars, product photos, screenshots', name: 'Flange_drawing.jpg', meta: 'Drawing · 2 tables' },
  { k: 'youtube', I: Youtube, t: 'YouTube link', d: 'Talks, explainers, webinars', name: '', meta: 'Transcript · 18 min' },
] as const
let aid = 0
export function AttachButton({ onAdd, label }: { onAdd: (a: Attachment) => void; label?: boolean }) {
  const [open, setOpen] = useState(false)
  const [yt, setYt] = useState(false)
  const [url, setUrl] = useState('https://youtube.com/watch?v=cbam-explained')
  const add = (k: typeof KINDS[number], name?: string) => { onAdd({ id: ++aid, kind: k.k, name: name || k.name, meta: k.meta, ready: false }); setOpen(false); setYt(false) }
  return (
    <span style={{ position: 'relative' }}>
      <button className="btn ghost sm" aria-label="Attach" onClick={() => setOpen(o => !o)}><Paperclip size={14} />{label && ' Attach'}</button>
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }}
          style={{ position: 'absolute', bottom: 'calc(100% + 8px)', left: 0, width: 290, background: '#fff', borderRadius: 16, boxShadow: '0 16px 40px rgba(0,0,0,.16)', border: '1px solid var(--line)', padding: 6, zIndex: 20 }}>
          {!yt ? KINDS.map(k => (
            <button key={k.k} onClick={() => (k.k === 'youtube' ? setYt(true) : add(k))} style={{ display: 'flex', gap: 12, alignItems: 'center', width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: 10 }} className="menu-row">
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--sunk)', display: 'grid', placeItems: 'center', color: k.k === 'youtube' ? '#d71f26' : 'var(--ink)' }}><k.I size={15} /></span>
              <span><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{k.t}</span><span className="muted" style={{ fontSize: 12 }}>{k.d}</span></span>
            </button>
          )) : (
            <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 500, fontSize: 13.5, display: 'flex', gap: 6, alignItems: 'center' }}><Link2 size={14} /> Paste a YouTube link</div>
              <input value={url} onChange={e => setUrl(e.target.value)} autoFocus style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '8px 10px', font: 'inherit', fontSize: 13 }} />
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}><button className="btn ghost sm" onClick={() => setYt(false)}>Back</button><button className="btn primary sm" onClick={() => add(KINDS[3], 'CII webinar: CBAM explained')}>Add</button></div>
            </div>
          )}
        </motion.div>
      )}</AnimatePresence>
    </span>
  )
}
export function useAttachments() {
  const [items, setItems] = useState<Attachment[]>([])
  const add = (a: Attachment) => { setItems(x => [...x, a]); setTimeout(() => setItems(x => x.map(y => (y.id === a.id ? { ...y, ready: true } : y))), 1600) }
  const remove = (id: number) => setItems(x => x.filter(y => y.id !== id))
  return { items, add, remove, clear: () => setItems([]) }
}
const ICON = { pdf: FileText, word: FileType2, image: ImageIcon, youtube: Youtube }
export function AttachmentChips({ items, remove }: { items: Attachment[]; remove: (id: number) => void }) {
  if (!items.length) return null
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <AnimatePresence>{items.map(a => { const I = ICON[a.kind]; return (
        <motion.span key={a.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--sunk)', borderRadius: 12, padding: '6px 8px 6px 6px', fontSize: 12.5 }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: '#fff', display: 'grid', placeItems: 'center', color: a.kind === 'youtube' ? '#d71f26' : 'var(--ink)' }}><I size={14} /></span>
          <span style={{ lineHeight: 1.2 }}><span style={{ display: 'block', fontWeight: 500 }}>{a.name}</span><span className="muted" style={{ fontSize: 11 }}>{a.ready ? 'Read · ' + a.meta : <><Loader2 size={10} className="spin" style={{ verticalAlign: -1 }} /> Reading…</>}</span></span>
          <button onClick={() => remove(a.id)} aria-label="Remove" style={{ display: 'flex', color: 'var(--mute)' }}><X size={13} /></button>
        </motion.span>
      ) })}</AnimatePresence>
    </div>
  )
}
