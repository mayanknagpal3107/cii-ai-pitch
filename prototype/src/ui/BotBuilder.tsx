import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Check, Lock, Building2, Globe2, FileText, FileType2, Image as ImageIcon, MonitorPlay, ShieldCheck } from 'lucide-react'
import { AttachButton, AttachmentChips, useAttachments } from './Voice'
import { spring, ease } from './kit'

export type CustomBot = { id: string; name: string; goal: string; style: string; inputs: string[]; share: 'me' | 'company' | 'community'; hue: string; status: 'private' | 'pending' | 'approved'; by: string }
export const readBots = (): CustomBot[] => { try { return JSON.parse(localStorage.getItem('cii-custom-bots') || '[]') } catch { return [] } }
export const saveBots = (b: CustomBot[]) => { localStorage.setItem('cii-custom-bots', JSON.stringify(b)); window.dispatchEvent(new Event('cii-bots')) }

const STYLES = [
  ['Quick answers', 'Short, sourced replies'],
  ['Step-by-step guide', 'Walks you through a process'],
  ['Coach that checks in', 'Weekly nudges and follow-ups'],
  ['Checklist and reminders', 'Turns rules into dated tasks'],
] as const
const INPUTS = [['PDF', FileText], ['Word', FileType2], ['Image', ImageIcon], ['YouTube link', MonitorPlay]] as const
const HUES = ['#0b3d91', '#d71f26', '#0f9d58', '#f29900', '#7b4bc4', '#00838f']
const SHARE = [
  ['me', Lock, 'Just me', 'Private to you'],
  ['company', Building2, 'My company', 'Colleagues at Gupta Precision Forgings'],
  ['community', Globe2, 'CII community', 'Any member, after CII reviews it'],
] as const

export default function BotBuilder({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('Export Docs Helper')
  const [goal, setGoal] = useState('Check my export documents (invoice, packing list, certificate of origin) before I ship, and tell me what is missing for EU buyers.')
  const [style, setStyle] = useState<string>('Checklist and reminders')
  const [inputs, setInputs] = useState<string[]>(['PDF', 'Image'])
  const [share, setShare] = useState<CustomBot['share']>('community')
  const [hue, setHue] = useState(HUES[0])
  const [done, setDone] = useState(false)
  const kb = useAttachments()
  const create = () => {
    saveBots([...readBots(), { id: 'b' + Date.now(), name, goal, style, inputs, share, hue, status: share === 'community' ? 'pending' : 'private', by: 'Rakesh Gupta' }])
    setDone(true)
  }
  const lab = (t: string) => <div className="meta" style={{ fontSize: 10.5, marginBottom: 8 }}>{t}</div>
  return createPortal(
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 75, background: 'rgba(15,18,28,.4)', display: 'grid', placeItems: 'center', padding: 20 }}>
      <motion.div onClick={e => e.stopPropagation()} initial={{ y: 16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.35, ease }}
        style={{ width: 'min(720px, 100%)', maxHeight: '92vh', overflowY: 'auto', background: '#fff', borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 22px', borderBottom: '1px solid var(--line-2)', position: 'sticky', top: 0, background: '#fff', zIndex: 2 }}>
          <motion.span animate={{ background: hue }} style={{ width: 34, height: 34, borderRadius: '46% 54% 50% 50% / 52% 48% 52% 48%', position: 'relative', flex: 'none' }}>
            {[0.34, 0.6].map((x, i) => <span key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: '36%', width: 3.4, height: 5.4, borderRadius: 3, background: '#fff' }} />)}
          </motion.span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 500, fontSize: 17 }}>{done ? name : 'New bot'}</div><div className="muted" style={{ fontSize: 12.5 }}>An advisor for one job. It shares your profile, so it starts out knowing your business.</div></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div key="form" exit={{ opacity: 0 }} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'end' }}>
                <div>{lab('Name')}<input value={name} onChange={e => setName(e.target.value)} className="bb-in" /></div>
                <div>{lab('Colour')}<div style={{ display: 'flex', gap: 6 }}>{HUES.map(h => <button key={h} aria-label={'Colour ' + h} onClick={() => setHue(h)} style={{ width: 26, height: 26, borderRadius: '50%', background: h, outline: hue === h ? '2px solid ' + h : 'none', outlineOffset: 2 }} />)}</div></div>
              </div>
              <div>{lab('Goal: what should it help people do?')}<textarea value={goal} onChange={e => setGoal(e.target.value)} rows={3} className="bb-in" style={{ resize: 'vertical' }} /></div>
              <div>{lab('Type of conversation')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
                  {STYLES.map(([t, d]) => (
                    <button key={t} onClick={() => setStyle(t)} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 12, border: '1px solid ' + (style === t ? 'var(--cii)' : 'var(--line)'), background: style === t ? '#f2f5fb' : '#fff', position: 'relative' }}>
                      <span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{t}</span><span className="muted" style={{ fontSize: 12 }}>{d}</span>
                      {style === t && <Check size={14} color="var(--cii)" style={{ position: 'absolute', right: 10, top: 10 }} />}
                    </button>
                  ))}
                </div>
              </div>
              <div>{lab('What people can upload to it')}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {INPUTS.map(([t, I]) => { const on = inputs.includes(t); return (
                    <button key={t} onClick={() => setInputs(v => (on ? v.filter(x => x !== t) : [...v, t]))} className={'chip' + (on ? '' : ' line')} style={{ height: 32, padding: '0 12px', background: on ? 'var(--cii)' : undefined, color: on ? '#fff' : undefined }}><I size={13} /> {t}</button>
                  ) })}
                </div>
              </div>
              <div>{lab('Teach it: your own documents (optional)')}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><AttachButton onAdd={kb.add} label /><AttachmentChips items={kb.items} remove={kb.remove} /></div>
              </div>
              <div>{lab('Who can use it')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8 }}>
                  {SHARE.map(([k, I, t, d]) => (
                    <button key={k} onClick={() => setShare(k)} style={{ textAlign: 'left', padding: 12, borderRadius: 12, border: '1px solid ' + (share === k ? 'var(--cii)' : 'var(--line)'), background: share === k ? '#f2f5fb' : '#fff' }}>
                      <I size={16} color={share === k ? 'var(--cii)' : 'var(--mute)'} /><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5, marginTop: 6 }}>{t}</span><span className="muted" style={{ fontSize: 12 }}>{d}</span>
                    </button>
                  ))}
                </div>
                <AnimatePresence>{share === 'community' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 10, fontSize: 12.5, color: 'var(--ink-2)', background: 'var(--sunk)', borderRadius: 12, padding: '10px 12px' }}>
                      <ShieldCheck size={15} style={{ flex: 'none', marginTop: 1 }} color="var(--cii)" /> CII reviews community bots for accuracy and safety before members can find them. Once approved, CII can also feature it beyond the member community.
                    </div>
                  </motion.div>
                )}</AnimatePresence>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
                <button className="btn ghost" onClick={onClose}>Cancel</button>
                <button className="btn primary" onClick={create} disabled={!name.trim() || !goal.trim()}>{share === 'community' ? 'Create and send for review' : 'Create bot'}</button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 30, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--cii)', display: 'grid', placeItems: 'center' }}><Check size={26} color="#fff" /></motion.span>
              <div style={{ fontFamily: 'var(--display)', fontSize: 24 }}>{name} is ready</div>
              <div className="muted" style={{ maxWidth: 440 }}>{share === 'community' ? 'You can use it now. It is also in the CII review queue, usually 2 working days, and then members can find it in the Library.' : 'You can find it in the Library under "Made by you".'}</div>
              {share === 'community' && <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6 }}>
                {['Created', 'CII review', 'In the Library', 'Featured'].map((s, i) => <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{i > 0 && <span style={{ width: 18, height: 1, background: 'var(--line)' }} />}<span className={'chip' + (i === 0 ? ' green' : i === 1 ? ' amber' : ' line')} style={{ height: 26 }}>{s}</span></span>)}
              </div>}
              <button className="btn primary" style={{ marginTop: 10 }} onClick={onClose}>Done</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>,
    document.body
  )
}
