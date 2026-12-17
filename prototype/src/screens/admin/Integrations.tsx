import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, RefreshCw, KeyRound, Check, Loader2, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, AlertTriangle } from 'lucide-react'
import { rise, stagger } from '../../ui/kit'
import { Head, Pill, Dot, Uptime, Drawer, Modal } from './ui'
import { APIS, type Api } from './data'

const DIR = { In: ArrowDownLeft, Out: ArrowUpRight, Both: ArrowLeftRight }
const CATALOGUE = ['Udyam registration', 'GSTN', 'DigiLocker', 'Zoho Books', 'SAP Business One', 'Salesforce', 'Slack', 'Any REST API', 'MCP server']

export default function Integrations() {
  const [sel, setSel] = useState<Api | null>(null)
  const [add, setAdd] = useState(false)
  const [added, setAdded] = useState<string[]>([])
  const cats = [...new Set(APIS.map(a => a.cat))]
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="CII AI · External sources" t="Integrations" d="Every system CII AI connects to sits outside the admin portal and is treated as an external source. Here is how healthy each connection is right now."
        right={<button className="btn primary" onClick={() => setAdd(true)}><Plus size={14} /> Add external source</button>} />
      {(() => {
        const bad = APIS.filter(a => !a.plan && a.h !== 'ok')
        return (
          <motion.div variants={rise} className="card" style={{ padding: 16, boxShadow: 'none', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 12, background: bad.length ? '#fffaf0' : '#f3fbf6', borderColor: bad.length ? '#f5deb0' : '#bfe5cd' }}>
            <Dot h={bad.length ? 'warn' : 'ok'} pulse />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{bad.length ? 'Most external sources are up' : 'All external sources are up'}</div>
              <div className="muted" style={{ fontSize: 13 }}>{bad.length ? 'Needs attention: ' + bad.map(a => a.name).join(', ') : 'Checked every minute'}</div>
            </div>
          </motion.div>
        )
      })()}

      {cats.map(c => (
        <motion.section key={c} variants={rise} style={{ marginBottom: 18 }}>
          <div className="meta" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>{c}</div>
          <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}>
            {APIS.filter(a => a.cat === c).map(a => {
              const D = DIR[a.dir]
              const warn = a.h === 'warn' || a.note?.includes('expires')
              return (
                <motion.button key={a.id} whileHover={{ y: -2 }} onClick={() => setSel(a)} className="card" style={{ padding: 16, boxShadow: 'none', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10, borderColor: a.h === 'warn' ? '#f3d19c' : undefined, opacity: a.plan ? 0.7 : 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ flex: 1, fontWeight: 500 }}>{a.name}</span>
                    <span title={a.dir === 'Both' ? 'Two-way' : a.dir === 'In' ? 'Data comes in' : 'CII AI calls out'} style={{ color: 'var(--mute)' }}><D size={14} /></span>
                    <Pill h={a.plan ? 'paused' : a.h} label={a.plan ? 'Planned' : a.h === 'ok' ? 'Up' : a.h === 'down' ? 'Down' : 'Slow'} />
                  </div>
                  <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'flex-start', color: warn ? 'var(--amber)' : undefined }}>
                    {warn && <AlertTriangle size={12} style={{ flex: 'none', marginTop: 2 }} />}{a.note ?? 'Last checked ' + (a.last === 'Live' ? 'just now' : a.last)}
                  </div>
                </motion.button>
              )
            })}
            {c === 'Member connectors' && added.map(n => (
              <motion.div key={n} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ flex: 1, fontWeight: 500 }}>{n}</span><Pill h="new" label="Connecting" /></div>
                <div className="muted" style={{ fontSize: 12 }}>Sandbox first. Goes live after a test week.</div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      ))}

      <Drawer open={!!sel} onClose={() => setSel(null)} w={480}>{sel && <ApiDetail a={sel} />}</Drawer>
      <Modal open={add} onClose={() => setAdd(false)} w={520}>
        <div className="h2" style={{ fontSize: 20 }}>Add an integration</div>
        <p className="muted" style={{ fontSize: 13.5, margin: '6px 0 14px' }}>Pick a system. Keys go to the secrets vault, and it starts in a sandbox.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {CATALOGUE.map(n => (
            <motion.button key={n} whileHover={{ y: -2 }} className="card" disabled={added.includes(n)} onClick={() => { setAdded(x => [...x, n]); setAdd(false) }} style={{ padding: 12, boxShadow: 'none', fontSize: 13, fontWeight: 500, textAlign: 'left', opacity: added.includes(n) ? 0.5 : 1 }}>{n}</motion.button>
          ))}
        </div>
      </Modal>
    </motion.div>
  )
}

function ApiDetail({ a }: { a: Api }) {
  const [test, setTest] = useState<'idle' | 'run' | 'ok'>('idle')
  const [rot, setRot] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ paddingRight: 40 }}><div className="meta">{a.cat}</div><div className="h2" style={{ fontSize: 22 }}>{a.name}</div></div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Pill h={a.h} label={a.h === 'ok' ? 'Up' : a.h === 'down' ? 'Down' : 'Slow'} /><span className="meta">Last checked {a.last === 'Live' ? 'just now' : a.last}</span></div>
      {a.note && <div style={{ fontSize: 13, padding: 12, borderRadius: 12, background: 'var(--side)' }}>{a.note}</div>}
      <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
        <div className="meta" style={{ marginBottom: 8 }}>Up or down, last 60 days</div>
        <Uptime warn={a.h === 'warn' ? [57, 58, 59] : []} bad={a.h === 'down' ? [59] : []} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn primary" onClick={() => { setTest('run'); setTimeout(() => setTest('ok'), 1600) }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={test} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {test === 'run' ? <><Loader2 size={14} className="spin" /> Testing…</> : test === 'ok' ? <><Check size={14} /> Connected</> : <><RefreshCw size={14} /> Test connection</>}
            </motion.span>
          </AnimatePresence>
        </button>
        <button className="btn ghost" onClick={() => setRot(true)}>{rot ? <><Check size={14} /> New key saved</> : <><KeyRound size={14} /> Rotate key</>}</button>
      </div>
    </div>
  )
}
