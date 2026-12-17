import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { CalendarClock, Plus, Rocket, Lock, ShieldCheck, Server, Cloud, Check, Eye } from 'lucide-react'
import { rise, stagger, ease } from '../../ui/kit'
import { Head, Kpi, Uptime, Dot, Pill, Spark, Toggle, Modal, Field, Table, Row } from './ui'
import { SERVICES, MODELS, TASKS, PROMPTS } from './data'

export default function Platform({ kicker = 'Admin · Platform' }: { kicker?: string }) {
  const [maint, setMaint] = useState([
    { t: 'Search index upgrade', w: 'Sat 20 Dec, 01:00–02:00 IST', who: 'Members see a banner; answers keep working', state: 'Scheduled' },
    { t: 'Ingestion workers restarted', w: 'Mon 15 Dec, 13:42 IST', who: 'Tenders delayed 20 min', state: 'Done' },
  ])
  const [add, setAdd] = useState(false)
  const [f, setF] = useState({ t: 'Model gateway update', d: '2026-12-27', from: '00:30', to: '01:00', banner: true, wa: false })
  const [flags, setFlags] = useState({ 'Voice mode (Hindi and English)': true, 'WhatsApp and Telegram': true, 'Cross-chat memory': false, 'Browser extension': true, 'Make your own bot': true })
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k={kicker} t="Health and uptime" d="Is CII AI up, is it fast, and what is changing. CII sees this live, not in a monthly report."
        right={<button className="btn primary" onClick={() => setAdd(true)}><CalendarClock size={14} /> Schedule maintenance</button>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 16 }}>
        <Kpi l="Uptime, last 30 days" v={99.96} dec={2} s="%" d="Target 99.9%" />
        <Kpi l="Answer time (p95)" v={6.4} dec={1} s=" s" d="Median 3.8 s" spark={[16, 14, 12, 10, 9, 7.5, 6.9, 6.4]} />
        <Kpi l="Failed answers" v={0.4} dec={1} s="%" d="Retried on a backup model" />
        <Kpi l="Open incidents" v={1} d="Ingestion: eGazette scraper" tone="var(--amber)" />
      </motion.div>

      <motion.div variants={rise} className="card" style={{ boxShadow: 'none', overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ padding: '16px 18px 6px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
          <div style={{ flex: 1 }}><div className="h3">Services, last 60 days</div><div className="meta">Each bar is one day. Hover for the day's status.</div></div>
          <span className="meta">Green operational · amber degraded · red outage</span>
        </div>
        {SERVICES.map((s, i) => (
          <motion.div key={s.n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="adm-row svc-row" style={{ gridTemplateColumns: '220px minmax(0,1fr) 70px 80px' }}>
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Dot h={s.h} pulse={s.h !== 'ok'} /><span><span style={{ display: 'block', fontWeight: 500 }}>{s.n}</span><span className="muted ell" style={{ fontSize: 11.5, display: 'block' }}>{s.d}</span></span></span>
            <Uptime bad={s.bad} warn={s.warn} />
            <span className="meta" style={{ textAlign: 'right' }}>{s.up}%</span>
            <span className="meta" style={{ textAlign: 'right' }}>{s.ms ? (s.ms >= 1000 ? (s.ms / 1000).toFixed(1) + ' s' : s.ms + ' ms') : 'batch'}</span>
          </motion.div>
        ))}
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', alignItems: 'start' }}>
        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Maintenance and incidents</div>
          <div className="meta" style={{ marginBottom: 8 }}>Members are told in the app before planned work</div>
          <AnimatePresence initial={false}>
            {maint.map(m => (
              <motion.div key={m.t + m.w} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.35, ease }} style={{ display: 'flex', gap: 12, padding: '11px 0', borderTop: '1px solid var(--line-2)', alignItems: 'center' }}>
                <CalendarClock size={15} color="var(--cii)" />
                <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{m.t}</span><span className="muted" style={{ fontSize: 12 }}>{m.w} · {m.who}</span></span>
                <Pill h={m.state === 'Done' ? 'paused' : 'new'} label={m.state} />
              </motion.div>
            ))}
          </AnimatePresence>
          <div style={{ marginTop: 14, padding: 14, borderRadius: 14, background: 'var(--side)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 13.5 }}><Rocket size={14} /> Weekly releases</div>
            {[['Release 50', 'Faster tender search · Hindi voice fixes', '12 Dec'], ['Release 49', 'Network replies tracked · new Library', '5 Dec'], ['Release 48', 'Plans shown in app · top-up flow', '28 Nov']].map(([a, b, c]) => (
              <div key={a} style={{ display: 'flex', gap: 10, fontSize: 12.5, padding: '6px 0' }}><b style={{ fontWeight: 500, width: 84 }}>{a}</b><span className="muted" style={{ flex: 1 }}>{b}</span><span className="meta">{c}</span></div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="h3">Feature switches</div>
          <div className="meta" style={{ marginBottom: 8 }}>Turn a feature off for everyone, instantly</div>
          {Object.entries(flags).map(([k, on]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderTop: '1px solid var(--line-2)', fontSize: 13.5 }}>
              <span style={{ flex: 1 }}>{k}{k === 'Cross-chat memory' && <span className="chip line" style={{ height: 20, fontSize: 10.5, marginLeft: 8 }}>Beta</span>}</span>
              <Toggle on={on} label={k} onChange={v => setFlags(x => ({ ...x, [k]: v }))} />
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
            <span className="meta" style={{ flex: 1 }}>Answer time, last 24 h (p95)</span>
            <Spark data={[5.8, 6.1, 5.9, 6.4, 7.2, 8.1, 6.6, 6.2, 6.0, 6.4]} w={110} h={26} />
          </div>
        </motion.div>
      </div>

      <Modal open={add} onClose={() => setAdd(false)} w={520}>
        <div className="h2" style={{ fontSize: 20 }}>Schedule maintenance</div>
        <p className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>Members see a notice before and during the window.</p>
        <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
          <Field l="What is happening"><input className="adm-in" value={f.t} onChange={e => setF({ ...f, t: e.target.value })} /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 10 }}>
            <Field l="Date"><input className="adm-in" type="date" value={f.d} onChange={e => setF({ ...f, d: e.target.value })} /></Field>
            <Field l="From"><input className="adm-in" type="time" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} /></Field>
            <Field l="To"><input className="adm-in" type="time" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} /></Field>
          </div>
          {([['banner', 'Show a banner in the app 24 h before'], ['wa', 'Also tell members on WhatsApp']] as const).map(([k, l]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}><span style={{ flex: 1 }}>{l}</span><Toggle on={f[k]} onChange={v => setF({ ...f, [k]: v })} /></div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button className="btn ghost" onClick={() => setAdd(false)}>Cancel</button>
          <button className="btn primary" onClick={() => { setMaint(m => [{ t: f.t, w: new Date(f.d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + f.from + '–' + f.to + ' IST', who: f.banner ? 'Banner scheduled for members' : 'No member notice', state: 'Scheduled' }, ...m]); setAdd(false) }}>Schedule</button>
        </div>
      </Modal>
    </motion.div>
  )
}

const tier = (id: string) => { const m = MODELS.find(x => x.id === id)!; const c = m.in + m.out; return c === 0 ? 'Fixed cost' : c < 0.3 ? '₹' : c < 0.8 ? '₹₹' : '₹₹₹' }

export function Models() {
  const [on, setOn] = useState<Record<string, boolean>>({ sonnet: true, haiku: true, nova: true, llama: true, mistral: true, local: true, gemini: true })
  const [route, setRoute] = useState(TASKS.map(t => ({ ...t })))
  const [roll, setRoll] = useState<number | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const pick = (i: number, k: 'm' | 'fb', v: string) => {
    setRoute(r => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
    if (k === 'm') { setRoll(10); setMsg(`${TASKS[i].t} → ${MODELS.find(m => m.id === v)!.n}. Rolling out to 10% of members first; CII AI compares quality before going to 100%.`) }
  }
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Platform" t="Models and prompts" d="CII picks the model for each job and can switch any time, without a developer. Sensitive sources stay on the sovereign model in India." />

      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', marginBottom: 16 }}>
        {MODELS.map(m => (
          <motion.div key={m.id} whileHover={{ y: -2 }} className="card" style={{ padding: 16, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 8, opacity: on[m.id] ? 1 : 0.6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: m.id === 'local' ? '#0c1a33' : 'var(--sunk)', color: m.id === 'local' ? '#fff' : 'var(--ink)', display: 'grid', placeItems: 'center' }}>{m.id === 'local' ? <Server size={14} /> : <Cloud size={14} />}</span>
              <span style={{ flex: 1, minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500, fontSize: 13.5 }}>{m.n}</span><span className="meta" style={{ fontSize: 10.5 }}>{m.by} · {m.where}</span></span>
              <Toggle on={on[m.id]} label={m.n} onChange={v => setOn(x => ({ ...x, [m.id]: v }))} />
            </div>
            <div className="muted" style={{ fontSize: 12 }}>{m.note}</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className="chip line" style={{ height: 22, fontSize: 11 }}>{tier(m.id)}</span>
              {m.id === 'gemini' && <span className="chip amber" style={{ height: 22, fontSize: 11 }}>Retiring</span>}
              {m.id === 'local' && <span className="chip line" style={{ height: 22, fontSize: 11 }}><Lock size={10} /> Data stays in India</span>}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={rise} style={{ marginBottom: 16 }}>
        <Table cols={[['Job', 'minmax(0,1.3fr)'], ['Model', 'minmax(0,1fr)'], ['Backup if it fails', 'minmax(0,1fr)'], ['Cost', '80px']]}>
          {route.map((t, i) => (
            <Row key={t.t} cols="minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) 80px">
              <span><span style={{ display: 'block', fontWeight: 500 }}>{t.t}</span><span className="muted" style={{ fontSize: 11.5 }}>{t.d}</span></span>
              {(['m', 'fb'] as const).map(k => (
                <select key={k} className="adm-in" style={{ height: 34 }} value={t[k]} disabled={t.t === 'Sensitive sources'} onChange={e => pick(i, k, e.target.value)}>
                  {MODELS.filter(m => on[m.id] || m.id === t[k]).map(m => <option key={m.id} value={m.id}>{m.n}</option>)}
                </select>
              ))}
              <span className="meta">{t.t === 'Sensitive sources' ? <><Lock size={11} /> locked</> : tier(t.m)}</span>
            </Row>
          ))}
        </Table>
        <AnimatePresence>{msg && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card" style={{ marginTop: 10, padding: 14, boxShadow: 'none', display: 'flex', gap: 14, alignItems: 'center', background: '#f3f7ff', borderColor: '#cfdcf5' }}>
            <Check size={15} color="var(--cii)" />
            <span style={{ flex: 1, fontSize: 13 }}>{msg}</span>
            <span className="meta">Rollout {roll}%</span>
            <input type="range" min={10} max={100} step={10} value={roll ?? 10} onChange={e => setRoll(+e.target.value)} style={{ accentColor: '#0b3d91', width: 140 }} aria-label="Rollout percentage" />
          </motion.div>
        )}</AnimatePresence>
      </motion.div>

      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', alignItems: 'start' }}>
        <motion.div variants={rise}>
          <Table cols={[['Prompt', 'minmax(0,1.5fr)'], ['Area', '90px'], ['Latest', '60px'], ['Live', '60px'], ['Edited', '70px'], ['', '30px']]}>
            {PROMPTS.map(p => (
              <Row key={p[0]} cols="minmax(0,1.5fr) 90px 60px 60px 70px 30px" onClick={() => {}}>
                <span className="ell" style={{ fontWeight: 500 }}>{p[0]}</span><span className="muted">{p[1]}</span><span className="meta">{p[2]}</span>
                <span className="meta" style={{ color: p[2] !== p[3] ? 'var(--amber)' : undefined }}>{p[3]}</span><span className="meta">{p[4]}</span><Eye size={14} color="var(--mute)" />
              </Row>
            ))}
          </Table>
          <div className="meta" style={{ marginTop: 8 }}>19 prompts in all. A new version is tested on saved questions before it goes live.</div>
        </motion.div>
        <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={15} color="var(--cii)" /><span className="h3">Guardrails</span></div>
          {[['Politics and religion', 'Declined politely'], ['Government officials\' names', 'Removed from event summaries'], ['Personal data (PAN, phone, email)', 'Masked before any external model'], ['Unverified web', 'Labelled as unverified in answers'], ['Old notices', 'Superseded rules never quoted as current']].map(([a, b]) => (
            <div key={a} style={{ display: 'flex', gap: 10, padding: '9px 0', borderTop: '1px solid var(--line-2)', fontSize: 13 }}><Check size={14} color="var(--green)" style={{ marginTop: 2 }} /><span style={{ flex: 1 }}>{a}<span className="muted" style={{ display: 'block', fontSize: 12 }}>{b}</span></span></div>
          ))}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}><Plus size={13} /><button style={{ fontSize: 13, color: 'var(--cii)', fontWeight: 500 }}>Add a rule</button></div>
        </motion.div>
      </div>
    </motion.div>
  )
}
