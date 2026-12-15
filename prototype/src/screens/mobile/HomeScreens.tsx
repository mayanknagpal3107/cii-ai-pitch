import { motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { Flashlight, Camera, Mic, Phone as PhoneI, MessageSquare, Compass, Image, Calendar, Cloud, Clock, Mail, StickyNote, Map } from 'lucide-react'
import Orb from '../../ui/Orb'
import { AppIcon, Phone } from '../../ui/devices'
import { AdvisorIcon } from '../../ui/advisors'

const WALL_IOS = 'radial-gradient(120% 70% at 20% 0%, #3b6cf6 0, transparent 60%), radial-gradient(90% 60% at 100% 100%, #d71f26 0, transparent 60%), linear-gradient(170deg, #0b3d91 0%, #1a1440 55%, #3a0f22 100%)'
const WALL_AND = 'radial-gradient(110% 70% at 0% 100%, #b9cdfa 0, transparent 60%), radial-gradient(80% 50% at 100% 0%, #f6d3cf 0, transparent 60%), linear-gradient(180deg, #e9eefb, #dde5f7)'
const glass = { background: 'rgba(255,255,255,.16)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '0.5px solid rgba(255,255,255,.22)' } as const

function useCountdown(start: number) {
  const [s, setS] = useState(start)
  useEffect(() => { const id = setInterval(() => setS(v => v - 1), 1000); return () => clearInterval(id) }, [])
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

function Ring({ pct, size, stroke, color, track, children }: { pct: number; size: number; stroke: number; color: string; track: string; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ rotate: '-90deg' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - pct) }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  )
}

/* ---------------- iOS Lock Screen ---------------- */
export function IOSLock({ onAsk }: { onAsk: () => void }) {
  const [shown, setShown] = useState(false)
  useEffect(() => { const t = setTimeout(() => setShown(true), 1400); return () => clearTimeout(t) }, [])
  return (
    <Phone os="ios" light bg={WALL_IOS} time="">
      <div style={{ position: 'absolute', inset: 0, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 58 }}>
        <div style={{ fontSize: 15, fontWeight: 600, opacity: 0.9 }}>Tuesday 15 December</div>
        {/* inline widget */}
        <div style={{ fontSize: 12.5, fontWeight: 500, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}><span style={{ width: 7, height: 7, borderRadius: 4, background: '#fff' }} /> NHAI tender closes Thu</div>
        <div style={{ fontFamily: 'var(--display)', fontSize: 92, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 2, textShadow: '0 2px 20px rgba(0,0,0,.15)' }}>9:41</div>
        {/* accessory widgets */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <div style={{ width: 58, height: 58, borderRadius: 29, ...glass, display: 'grid', placeItems: 'center' }}>
            <Ring pct={0.91} size={50} stroke={4.5} color="#fff" track="rgba(255,255,255,.25)"><span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1 }}>91<span style={{ fontSize: 8 }}>%</span><span style={{ display: 'block', fontSize: 7.5, fontWeight: 500, opacity: 0.8, textAlign: 'center' }}>match</span></span></Ring>
          </div>
          <motion.button onClick={onAsk} whileTap={{ scale: 0.92 }} aria-label="Ask CII AI" style={{ width: 58, height: 58, borderRadius: 29, ...glass, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
            <span style={{ filter: 'invert(1)', display: 'grid' }}><Orb size={50} mood="listening" particles={240} /></span>
          </motion.button>
          <div style={{ height: 58, width: 136, borderRadius: 18, ...glass, padding: '7px 10px', textAlign: 'left' }}>
            <div style={{ fontSize: 11, fontWeight: 600 }}>BIS QCO · flanges</div>
            <div style={{ fontSize: 10.5, opacity: 0.85 }}>76 days · plan 3 of 7 done</div>
            <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.25)', marginTop: 6 }}><motion.div initial={{ width: 0 }} whileInView={{ width: '43%' }} viewport={{ once: true }} transition={{ duration: 1.2 }} style={{ height: '100%', borderRadius: 2, background: '#fff' }} /></div>
          </div>
        </div>
        {/* notification */}
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={shown ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          style={{ position: 'absolute', left: 10, right: 10, bottom: 92, borderRadius: 20, padding: 11, display: 'flex', gap: 10, background: 'rgba(245,245,245,.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', color: '#0a0a0a' }}>
          <AppIcon size={36} />
          <div style={{ flex: 1, fontSize: 12, lineHeight: 1.35 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontWeight: 600 }}>CII AI</b><span style={{ color: '#6b6b70', fontSize: 11 }}>now</span></div>
            Morning brief: 3 things need you. NHAI bid is 14 of 17 done, tap to finish.
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={shown ? { opacity: 0.85 } : {}} transition={{ delay: 0.4 }}
          style={{ position: 'absolute', left: 18, right: 18, bottom: 70, height: 14, borderRadius: '0 0 16px 16px', background: 'rgba(245,245,245,.4)' }} />
        <div style={{ position: 'absolute', bottom: 26, left: 40, right: 40, display: 'flex', justifyContent: 'space-between' }}>
          {[Flashlight, Camera].map((I, i) => <span key={i} style={{ width: 46, height: 46, borderRadius: 23, background: 'rgba(0,0,0,.3)', backdropFilter: 'blur(10px)', display: 'grid', placeItems: 'center' }}><I size={19} /></span>)}
        </div>
      </div>
    </Phone>
  )
}

/* ---------------- iOS Home Screen ---------------- */
const GENERIC: [typeof Mail, string, string][] = [
  [Mail, 'Mail', '#3b82f6'], [Calendar, 'Calendar', '#ffffff'], [Image, 'Photos', '#f5f5f4'], [Camera, 'Camera', '#71717a'],
  [Cloud, 'Weather', '#60a5fa'], [Clock, 'Clock', '#111111'], [StickyNote, 'Notes', '#fbbf24'], [Map, 'Maps', '#34d399'],
]
function GIcon({ I, bg, size = 52, round }: { I: typeof Mail; bg: string; size?: number; round?: boolean }) {
  const light = bg === '#ffffff' || bg === '#f5f5f4' || bg === '#fbbf24'
  return <span style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.24, background: bg, display: 'grid', placeItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.15)' }}><I size={size * 0.46} color={light ? '#27272a' : '#fff'} strokeWidth={1.8} /></span>
}

export function IOSHome({ onAsk }: { onAsk: () => void }) {
  const cd = useCountdown(3 * 86400 + 7 * 3600 + 19 * 60)
  return (
    <Phone os="ios" light bg={WALL_IOS}>
      <div style={{ position: 'absolute', inset: 0, padding: '58px 18px 0', color: '#fff' }}>
        {/* medium widget */}
        <motion.div whileHover={{ scale: 1.02 }} style={{ height: 150, borderRadius: 22, background: '#fafaf9', color: '#0a0a0a', padding: 12, display: 'flex', gap: 10, boxShadow: '0 6px 20px rgba(0,0,0,.2)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 76 }}>
            <Orb size={58} mood="happy" particles={300} />
            <div><div style={{ fontFamily: 'var(--display)', fontSize: 28, fontWeight: 500, lineHeight: 1 }}>3</div><div style={{ fontSize: 10, color: 'var(--mute)', lineHeight: 1.2 }}>things need<br />you today</div></div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
            {[['nivida', 'NHAI bid', 'Thu'], ['niti', 'BIS QCO plan', '3/7'], ['setu', '4 NCR buyers', 'new']].map(([id, t, m]) => (
              <div key={t} style={{ display: 'flex', gap: 7, alignItems: 'center', fontSize: 12 }}>
                <AdvisorIcon id={id as 'niti'} size={16} /><span style={{ flex: 1, fontWeight: 500 }}>{t}</span><span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--mute)' }}>{m}</span>
              </div>
            ))}
          </div>
        </motion.div>
        <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 500, marginTop: 5 }}>CII AI</div>
        {/* two small widgets */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 10 }}>
          <div>
            <motion.div whileHover={{ scale: 1.03 }} style={{ height: 118, borderRadius: 22, background: '#0a0a0a', padding: 11, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 9.5, color: '#a1a1aa' }}>NHAI TENDER</span>
              <span style={{ marginTop: 'auto', fontFamily: 'var(--mono)', fontSize: 21, fontWeight: 500, letterSpacing: '-0.03em' }}>{cd.d}d {String(cd.h).padStart(2, '0')}h</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#a1a1aa' }}>{String(cd.m).padStart(2, '0')}m {String(cd.s).padStart(2, '0')}s left</span>
              <span style={{ fontSize: 10, color: '#4ade80', marginTop: 4 }}>● 91% match</span>
            </motion.div>
            <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 500, marginTop: 5 }}>Tenders</div>
          </div>
          <div>
            <motion.button onClick={onAsk} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }} style={{ width: '100%', height: 118, borderRadius: 22, ...glass, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', gap: 2 }}>
              <span style={{ filter: 'invert(1)', display: 'grid' }}><Orb size={64} mood="listening" particles={280} /></span>
              <span style={{ fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}><Mic size={11} /> Ask by voice</span>
            </motion.button>
            <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 500, marginTop: 5 }}>Ask</div>
          </div>
        </div>
        {/* app grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', rowGap: 12, marginTop: 14, justifyItems: 'center' }}>
          {GENERIC.slice(0, 4).map(([I, l, bg]) => (
            <div key={l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><GIcon I={I} bg={bg} /><span style={{ fontSize: 10.5 }}>{l}</span></div>
          ))}
        </div>
        {/* page dots + dock */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 104, display: 'flex', justifyContent: 'center', gap: 6 }}>
          {[1, 0, 0].map((o, i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 3, background: '#fff', opacity: o ? 0.9 : 0.4 }} />)}
        </div>
        <div style={{ position: 'absolute', left: 10, right: 10, bottom: 18, height: 78, borderRadius: 30, ...glass, display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <GIcon I={PhoneI} bg="#22c55e" /><GIcon I={MessageSquare} bg="#22c55e" /><GIcon I={Compass} bg="#3b82f6" />
          <motion.span animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: 2, delay: 1.5 }}><AppIcon size={52} /></motion.span>
        </div>
      </div>
    </Phone>
  )
}

/* ---------------- Android Home Screen ---------------- */
export function AndroidHome({ onAsk }: { onAsk: () => void }) {
  const cd = useCountdown(3 * 86400 + 7 * 3600 + 19 * 60)
  return (
    <Phone os="android" bg={WALL_AND}>
      <div style={{ position: 'absolute', inset: 0, padding: '44px 14px 0', color: '#1b1b1f' }}>
        {/* at a glance */}
        <div style={{ padding: '4px 6px' }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 22 }}>Tue, Dec 15</div>
          <div style={{ fontSize: 12, color: '#44474f', display: 'flex', alignItems: 'center', gap: 5 }}><AppIcon size={14} radius={7} /> NHAI bid due Thu · 24°C Faridabad</div>
        </div>
        {/* 4x2 brief widget */}
        <motion.div whileHover={{ scale: 1.02 }} style={{ marginTop: 12, borderRadius: 28, background: '#fdfcff', padding: 14, boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Orb size={30} mood="happy" particles={220} />
            <div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 500 }}>Today with CII AI</div><div style={{ fontSize: 11, color: '#44474f' }}>Updated 8:00 AM</div></div>
            <span style={{ fontSize: 11, fontWeight: 500, background: '#d6e2fb', color: '#0a1a3a', borderRadius: 12, padding: '4px 10px' }}>Brief ▶</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
            {[['3d 7h', 'NHAI bid', '#fde7c7'], ['3/7', 'BIS plan', '#fbd9d6'], ['+4', 'NCR buyers', '#d6e2fb']].map(([v, l, bg]) => (
              <div key={l} style={{ background: bg, borderRadius: 16, padding: '8px 9px' }}>
                <div style={{ fontFamily: 'var(--display)', fontSize: 17, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10.5, color: '#44474f' }}>{l}</div>
              </div>
            ))}
          </div>
        </motion.div>
        {/* 2x2 + 2x2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
          <motion.div whileHover={{ scale: 1.03 }} style={{ height: 124, borderRadius: 28, background: '#0b3d91', color: '#fff', padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Ring pct={0.91} size={70} stroke={7} color="#fff" track="rgba(255,255,255,.22)"><span style={{ fontFamily: 'var(--display)', fontSize: 18 }}>91%</span></Ring>
            <span style={{ fontSize: 10.5, marginTop: 6, opacity: 0.85 }}>{cd.d}d {cd.h}h {cd.m}m · NHAI</span>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} style={{ height: 124, borderRadius: 28, background: '#fdfcff', padding: 12, display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 11, color: '#44474f' }}>Saved for later</div>
            {['CBAM explainer', 'EU demand 8708', 'PLI textiles FAQ'].map((t, i) => <div key={t} style={{ fontSize: 12, fontWeight: 500, padding: '4px 0', borderTop: i ? '1px solid #eceef4' : 0 }}>{t}</div>)}
          </motion.div>
        </div>
        {/* dock + search pill */}
        <div style={{ position: 'absolute', left: 14, right: 14, bottom: 82, display: 'flex', justifyContent: 'space-around' }}>
          <GIcon I={PhoneI} bg="#188038" size={48} round /><GIcon I={MessageSquare} bg="#0b57d0" size={48} round /><GIcon I={Camera} bg="#3c4043" size={48} round /><AppIcon size={48} radius={24} />
        </div>
        <motion.button onClick={onAsk} whileTap={{ scale: 0.97 }} style={{ position: 'absolute', left: 14, right: 14, bottom: 22, height: 50, borderRadius: 25, background: '#fdfcff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 0 10px', boxShadow: '0 1px 3px rgba(0,0,0,.08)' }}>
          <Orb size={32} mood="idle" particles={200} />
          <span style={{ flex: 1, textAlign: 'left', fontSize: 13.5, color: '#44474f' }}>Ask CII AI</span>
          <span style={{ width: 36, height: 36, borderRadius: 18, background: '#d6e2fb', display: 'grid', placeItems: 'center' }}><Mic size={17} color="#0a1a3a" /></span>
        </motion.button>
      </div>
    </Phone>
  )
}
