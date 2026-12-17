import { ArrowLeft, Plug } from 'lucide-react'
import Integrations from './admin/Integrations'
import type { Route } from '../App'

/* Integrations, kept outside the admin portal (Mayank, 17 Dec). Every system CII AI connects to is an external source. Sample data. */
export default function External({ go }: { go: (r: Route) => void }) {
  return (
    <div className="solo" style={{ height: '100%', overflowY: 'auto', background: 'var(--bg, #fafaf9)' }}>
      <header className="solo-top" style={{ position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line)' }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: '#0b3d91', color: '#fff', display: 'grid', placeItems: 'center' }}><Plug size={15} /></span>
        <div className="solo-title" style={{ flex: 1, lineHeight: 1.2 }}><div style={{ fontWeight: 500 }}>CII AI external sources</div><div className="meta" style={{ fontSize: 10.5 }}>Integrations outside the admin portal</div></div>
        <button className="btn ghost sm" onClick={() => go('status')}>Status page</button>
        <button className="btn ghost sm" onClick={() => go('control')}>Admin portal</button>
        <button className="btn ghost sm" onClick={() => go('today')}><ArrowLeft size={13} /> Back to CII AI</button>
      </header>
      <main className="adm-page" style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 24px 60px' }}>
        <Integrations />
      </main>
    </div>
  )
}
