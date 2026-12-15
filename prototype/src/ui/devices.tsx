import type { CSSProperties, ReactNode } from 'react'

export type OS = 'ios' | 'android'
export const PHONE_W = 300
export const PHONE_H = 624

/** Generic status icons: signal, wifi, battery. Drawn, not taken from any OS. */
function StatusIcons({ color, os }: { color: string; os: OS }) {
  return (
    <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
      <svg width="16" height="10" viewBox="0 0 16 10" fill={color} aria-hidden>
        {[0, 1, 2, 3].map(i => <rect key={i} x={i * 4.2} y={8 - i * 2.4} width="3" height={2 + i * 2.4} rx="0.8" />)}
      </svg>
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M1.5 3.6a8 8 0 0 1 11 0M3.8 6a4.6 4.6 0 0 1 6.4 0" /><circle cx="7" cy="8.4" r="0.9" fill={color} stroke="none" />
      </svg>
      {os === 'ios' ? (
        <svg width="24" height="11" viewBox="0 0 24 11" aria-hidden>
          <rect x="0.5" y="0.5" width="20" height="10" rx="3" fill="none" stroke={color} opacity="0.45" />
          <rect x="2" y="2" width="14" height="7" rx="1.6" fill={color} /><rect x="21.5" y="3.5" width="1.6" height="4" rx="0.8" fill={color} opacity="0.5" />
        </svg>
      ) : (
        <svg width="9" height="13" viewBox="0 0 9 13" aria-hidden><rect x="0.5" y="1.5" width="8" height="11" rx="1.6" fill="none" stroke={color} opacity="0.5" /><rect x="1.8" y="4" width="5.4" height="7.4" rx="0.8" fill={color} /><rect x="3" y="0" width="3" height="1.6" rx="0.6" fill={color} opacity="0.5" /></svg>
      )}
    </span>
  )
}

/** A phone frame. iOS: rounded slab, pill island, home indicator. Android: punch-hole camera, gesture bar. Both are generic, no brand marks. */
export function Phone({ os, children, light = false, bg = '#fafaf9', time = '9:41', style, hideBars }: {
  os: OS; children: ReactNode; light?: boolean; bg?: string; time?: string; style?: CSSProperties; hideBars?: boolean
}) {
  const ink = light ? '#ffffff' : '#0a0a0a'
  const ios = os === 'ios'
  return (
    <div style={{
      width: PHONE_W, height: PHONE_H, flex: 'none', borderRadius: ios ? 52 : 40, padding: ios ? 9 : 8,
      background: ios ? 'linear-gradient(145deg,#2a2a2c,#111113 60%,#2a2a2c)' : 'linear-gradient(145deg,#1e2024,#0d0e10)',
      boxShadow: '0 0 0 1.5px #3a3a3c inset, 0 30px 70px -20px rgba(10,20,40,.35), 0 12px 24px -12px rgba(10,20,40,.25)',
      position: 'relative', ...style,
    }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: ios ? 44 : 33, overflow: 'hidden', background: bg, isolation: 'isolate' }}>
        {children}
        {!hideBars && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ios ? 46 : 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: ios ? '4px 24px 0 30px' : '2px 16px 0 20px', pointerEvents: 'none', zIndex: 30, color: ink }}>
            <span style={{ fontWeight: 600, fontSize: ios ? 14 : 12.5, letterSpacing: '-0.01em', fontFamily: 'var(--text)' }}>{time}</span>
            <StatusIcons color={ink} os={os} />
          </div>
        )}
        {ios
          ? <div style={{ position: 'absolute', top: 10, left: '50%', translate: '-50% 0', width: 96, height: 28, borderRadius: 20, background: '#000', zIndex: 31 }} />
          : <div style={{ position: 'absolute', top: 9, left: '50%', translate: '-50% 0', width: 12, height: 12, borderRadius: 6, background: '#000', zIndex: 31 }} />}
        <div style={{ position: 'absolute', bottom: ios ? 7 : 6, left: '50%', translate: '-50% 0', width: ios ? 112 : 92, height: ios ? 5 : 4, borderRadius: 4, background: ink, opacity: light ? 0.9 : 0.85, zIndex: 31, pointerEvents: 'none' }} />
      </div>
      {/* side buttons */}
      {ios ? <>
        <span style={{ position: 'absolute', left: -2.5, top: 110, width: 3, height: 26, borderRadius: 2, background: '#2a2a2c' }} />
        <span style={{ position: 'absolute', left: -2.5, top: 158, width: 3, height: 48, borderRadius: 2, background: '#2a2a2c' }} />
        <span style={{ position: 'absolute', right: -2.5, top: 170, width: 3, height: 72, borderRadius: 2, background: '#2a2a2c' }} />
      </> : <>
        <span style={{ position: 'absolute', right: -2.5, top: 130, width: 3, height: 40, borderRadius: 2, background: '#25272b' }} />
        <span style={{ position: 'absolute', right: -2.5, top: 190, width: 3, height: 70, borderRadius: 2, background: '#25272b' }} />
      </>}
    </div>
  )
}

/** The CII AI app icon: boxed italic CII over a navy-to-red field. */
export function AppIcon({ size = 52, radius }: { size?: number; radius?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: radius ?? size * 0.24, background: 'radial-gradient(120% 120% at 20% 10%, #2856c9 0, #0b3d91 45%, #5a1530 85%, #d71f26 120%)', display: 'grid', placeItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.18)', flex: 'none' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: size * 0.04, color: '#fff' }}>
        <span style={{ fontFamily: 'var(--display)', fontStyle: 'italic', fontWeight: 600, fontSize: size * 0.22, border: `${Math.max(1, size * 0.028)}px solid #fff`, borderRadius: size * 0.08, padding: `0 ${size * 0.06}px`, lineHeight: 1.25 }}>CII</span>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 500, fontSize: size * 0.24 }}>AI</span>
      </span>
    </div>
  )
}
