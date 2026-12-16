import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Check, Loader2, FileSpreadsheet, Building2, Search, X, Pencil, Send, Ban, RotateCcw, Trash2, AlertTriangle } from 'lucide-react'
import { createPortal } from 'react-dom'
import { spring, ease, stagger, rise } from '../../ui/kit'
import { lakh, inr } from '../../ui/plan'
import { Head, Kpi, Pill, Modal, Field, Table, Row, Toggle } from './ui'
import { COMPANIES, ADMINS, PERMS } from './data'

export default function Members() {
  const [sub, setSub] = useState<'Companies' | 'Member directory' | 'Admins and roles'>('Member directory')
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Business" t="Members and teams" d="Companies with seats, people who signed up on their own, their token use, and who at CII can do what here." />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 16 }}>
        <Kpi l="Companies with seats" v={146} d="1,640 seats · 74% in use" tone="var(--mute)" />
        <Kpi l="Direct members" v={1784} d="Signed up and paid themselves" tone="var(--mute)" />
        <Kpi l="Invites pending" v={414} d="Reminder goes on day 3 and 7" tone="var(--amber)" />
        <Kpi l="Membership checks" v={98.6} dec={1} s="%" d="Validated against the CII directory" />
      </motion.div>
      <div className="adm-tabs">
        {(['Member directory', 'Companies', 'Admins and roles'] as const).map(t => (
          <button key={t} className={sub === t ? 'on' : ''} onClick={() => setSub(t)}>{t}{sub === t && <motion.span layoutId="mem-u" className="u" transition={spring} />}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sub} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
          {sub === 'Companies' && <Companies />}
          {sub === 'Member directory' && <Directory />}
          {sub === 'Admins and roles' && <Admins />}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

const MEMB = { ok: 'Active member', warn: 'Renewal due', down: 'Lapsed', paused: 'Paused', new: 'Checking' } as const

function Companies() {
  const [list, setList] = useState(COMPANIES)
  const [add, setAdd] = useState(false)
  const [f, setF] = useState({ n: '', admin: '', email: '', no: '', plan: 'Connect', bill: 'Yearly', seats: 10 })
  const [chk, setChk] = useState<'idle' | 'run' | 'ok'>('idle')
  const cols = 'minmax(0,1.5fr) 150px 90px minmax(0,1fr) 120px 90px'
  const [cq, setCq] = useState('')
  const [cm, setCm] = useState('')
  const shownCo = list.filter(c => (!cq || (c.n + c.city + c.admin + c.no).toLowerCase().includes(cq.toLowerCase())) && (!cm || MEMB[c.m] === cm))
  return (
    <>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 30, flex: '1 1 220px' }}>
          <Search size={13} color="var(--mute)" /><input value={cq} onChange={e => setCq(e.target.value)} placeholder="Search company, city, admin or membership no." style={{ border: 'none', outline: 'none', fontSize: 12.5, flex: 1, background: 'transparent' }} />
        </div>
        <select className="adm-in" value={cm} onChange={e => setCm(e.target.value)} style={{ height: 30, width: 'auto', fontSize: 12.5 }}><option value="">Membership: all</option><option>Active member</option><option>Renewal due</option><option>Lapsed</option></select>
        <button className="btn ghost sm"><FileSpreadsheet size={13} /> Import from Excel</button>
        <button className="btn primary sm" onClick={() => setAdd(true)}><Plus size={13} /> Add company</button>
      </div>
      <Table cols={[['Company', 'minmax(0,1.5fr)'], ['Membership', '150px'], ['Plan', '90px'], ['Seats used', 'minmax(0,1fr)'], ['Company admin', '120px'], ['Tokens', '90px']]}>
        <AnimatePresence initial={false}>
          {shownCo.map(c => (
            <Row key={c.n} cols={cols} hi={c.m === 'new'}>
              <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: '#eef3fc', color: 'var(--cii)', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 600, flex: 'none' }}>{c.n.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
                <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{c.n}</span><span className="muted" style={{ fontSize: 11.5 }}>{c.city}</span></span>
              </span>
              <span><Pill h={c.m} label={MEMB[c.m]} /><span className="meta" style={{ display: 'block', fontSize: 10.5, marginTop: 3 }}>{c.no}</span></span>
              <span>{c.plan}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, height: 6, background: 'var(--sunk)', borderRadius: 3, overflow: 'hidden' }}><motion.i initial={{ width: 0 }} animate={{ width: (c.used / c.seats) * 100 + '%' }} transition={{ duration: 0.7, ease }} style={{ display: 'block', height: '100%', background: c.m === 'down' ? '#a1a1aa' : 'var(--cii)' }} /></span>
                <span className="meta">{c.used}/{c.seats}</span>
              </span>
              <span className="ell">{c.admin}</span>
              <span className="meta">{c.m === 'down' ? 'paused' : c.tok + '% used'}</span>
            </Row>
          ))}
        </AnimatePresence>
      </Table>
      <div className="meta" style={{ marginTop: 8 }}>When a membership lapses in the directory, the company's seats pause and its admin gets an email. Removing a person turns them into a normal user who can buy their own plan.</div>

      <Modal open={add} onClose={() => setAdd(false)} w={560}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Building2 size={18} color="var(--cii)" /><span className="h2" style={{ fontSize: 20 }}>Add a company</span></div>
        <p className="muted" style={{ fontSize: 13.5, margin: '6px 0 16px' }}>The company admin gets an email and invites their own team.</p>
        <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field l="Company name"><input className="adm-in" value={f.n} onChange={e => setF({ ...f, n: e.target.value })} placeholder="Raghav Engineering Works" /></Field>
          <Field l="CII membership number" hint={chk === 'ok' ? 'Active member in the CII directory' : 'Checked against the membership directory'}>
            <span style={{ display: 'flex', gap: 6 }}>
              <input className="adm-in" value={f.no} onChange={e => { setF({ ...f, no: e.target.value }); setChk('idle') }} placeholder="NR/50211" />
              <button className="btn ghost sm" style={{ height: 38 }} disabled={!f.no} onClick={() => { setChk('run'); setTimeout(() => setChk('ok'), 1200) }}>{chk === 'run' ? <Loader2 size={13} className="spin" /> : chk === 'ok' ? <Check size={13} color="var(--green)" /> : 'Check'}</button>
            </span>
          </Field>
          <Field l="Admin's name"><input className="adm-in" value={f.admin} onChange={e => setF({ ...f, admin: e.target.value })} placeholder="Priya Raghav" /></Field>
          <Field l="Admin's email"><input className="adm-in" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="priya@raghaveng.in" /></Field>
          <Field l="Plan"><select className="adm-in" value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })}><option>Plus</option><option>Connect</option></select></Field>
          <Field l="Billing"><select className="adm-in" value={f.bill} onChange={e => setF({ ...f, bill: e.target.value })}><option>Yearly</option><option>Monthly</option><option>Complimentary (CII member)</option></select></Field>
          <Field l="Seats" hint={f.bill.startsWith('Compl') ? 'No charge' : inr((f.plan === 'Plus' ? (f.bill === 'Yearly' ? 7500 : 750) : f.bill === 'Yearly' ? 22000 : 2200) * f.seats) + (f.bill === 'Yearly' ? ' a year' : ' a month')}><input className="adm-in" type="number" min={1} value={f.seats} onChange={e => setF({ ...f, seats: +e.target.value })} /></Field>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button className="btn ghost" onClick={() => setAdd(false)}>Cancel</button>
          <button className="btn primary" disabled={!f.n || chk !== 'ok'} onClick={() => { setList(l => [{ n: f.n, city: 'New', no: f.no, m: 'ok', plan: f.plan, seats: f.seats, used: 1, admin: f.admin || 'Invite sent', tok: 0 }, ...l]); setAdd(false); setF({ ...f, n: '', no: '', admin: '', email: '' }); setChk('idle') }}>Add and email the admin</button>
        </div>
      </Modal>
    </>
  )
}

/* ---------- member directory: search, filter, and act on one member ---------- */
type MStatus = 'Active' | 'Invited' | 'Inactive' | 'Revoked'
type Member = { id: number; n: string; email: string; phone: string; c: string; city: string; region: string; sector: string; plan: string; via: 'Company seat' | 'Direct'; s: MStatus; tok: number; cap: number; cost: number; last: string; note?: string }
const FIRST = ['Rakesh', 'Bidisha', 'Sameer', 'Lata', 'Imran', 'Neha', 'Karthik', 'Harpreet', 'Anil', 'Divya', 'Farhan', 'Gauri', 'Mohit', 'Priya', 'Ravi', 'Shalini', 'Tarun', 'Usha', 'Vivek', 'Zoya', 'Arvind', 'Meenal', 'Naveen', 'Pallavi']
const LAST = ['Gupta', 'Das', 'Joshi', 'Menon', 'Qureshi', 'Kulkarni', 'Raman', 'Kaur', 'Bansal', 'Iyer', 'Shaikh', 'Patil', 'Agarwal', 'Nair', 'Reddy', 'Sinha', 'Malhotra', 'Rao', 'Chauhan', 'Khan', 'Mishra', 'Deshpande', 'Pillai', 'Bose']
const CO = [['Gupta Precision Forgings', 'Faridabad', 'North', 'Engineering'], ['Konark Agro Foods', 'Guwahati', 'East', 'Food processing'], ['Joshi Auto Parts', 'Pune', 'West', 'Auto components'], ['Coastline Seafoods', 'Kochi', 'South', 'Food processing'], ['Qureshi Leather Works', 'Kanpur', 'North', 'Textiles'], ['Shakti Polymers', 'Pune', 'West', 'Chemicals'], ['Meridian Textiles', 'Tiruppur', 'South', 'Textiles'], ['Kaur Agro Machines', 'Ludhiana', 'North', 'Engineering'], ['Vasudha Solar Components', 'Ahmedabad', 'West', 'Engineering'], ['Bose Jute Mills', 'Kolkata', 'East', 'Textiles'], ['Deccan Pharma Packaging', 'Hyderabad', 'South', 'Chemicals'], ['Lakeview IT Services', 'Bengaluru', 'South', 'Services']]
const MEMBERS0: Member[] = FIRST.map((f, i) => {
  const co = CO[i % CO.length]
  const plan = ['Connect', 'Plus', 'Connect', 'Plus', 'Connect', 'Plus', 'Free trial'][i % 7]
  const cap = plan === 'Connect' ? 20_00_000 : plan === 'Plus' ? 10_00_000 : 2_00_000
  const s: MStatus = i === 9 || i === 17 ? 'Invited' : i === 13 ? 'Revoked' : i % 8 === 6 ? 'Inactive' : 'Active'
  const tok = s === 'Invited' ? 0 : Math.round(cap * (((i * 37) % 90) + 5) / 100)
  return { id: i + 1, n: f + ' ' + LAST[i], email: f.toLowerCase() + '@' + co[0].split(' ')[0].toLowerCase() + '.example.in', phone: '+91 98' + String(10000000 + i * 7351913).slice(0, 2) + ' •••• ' + String(1000 + i * 37).slice(0, 2), c: co[0], city: co[1], region: co[2], sector: co[3], plan, via: i % 3 === 1 ? 'Direct' : 'Company seat', s, tok, cap, cost: Math.round(tok / 12_500), last: s === 'Invited' ? 'Invite sent 3 days ago' : s === 'Revoked' ? 'Access revoked 2 Dec' : ['Today', 'Yesterday', '2 days ago', 'Last week', '3 weeks ago'][i % 5] }
})
const MS: Record<MStatus, 'ok' | 'new' | 'paused' | 'down'> = { Active: 'ok', Invited: 'new', Inactive: 'paused', Revoked: 'down' }

function Directory() {
  const [list, setList] = useState(MEMBERS0)
  const [q, setQ] = useState('')
  const [f, setF] = useState<Record<string, string>>({})
  const [edit, setEdit] = useState<Member | null>(null)
  const [del, setDel] = useState<Member | null>(null)
  const [confirmTxt, setConfirmTxt] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const say = (t: string) => { setToast(t); setTimeout(() => setToast(null), 2600) }
  const upd = (id: number, p: Partial<Member>) => setList(l => l.map(m => (m.id === id ? { ...m, ...p } : m)))
  const FILTERS: [string, keyof Member, string[]][] = [['Plan', 'plan', ['Free trial', 'Plus', 'Connect']], ['Type', 'via', ['Company seat', 'Direct']], ['Status', 's', ['Active', 'Invited', 'Inactive', 'Revoked']], ['Sector', 'sector', [...new Set(CO.map(c => c[3]))]], ['Region', 'region', ['North', 'West', 'South', 'East']]]
  const shown = list.filter(m => (!q || (m.n + m.email + m.c + m.city).toLowerCase().includes(q.toLowerCase())) && FILTERS.every(([l, k]) => !f[l] || m[k] === f[l]))
  const cols = 'minmax(0,1.5fr) minmax(0,1.2fr) 80px 104px minmax(0,1fr) 92px 150px'
  return (
    <>
      <div className="card" style={{ padding: 12, boxShadow: 'none', marginBottom: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', height: 34, flex: '1 1 240px' }}>
          <Search size={14} color="var(--mute)" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, company or city" style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent' }} />
        </div>
        {FILTERS.map(([l, , opts]) => (
          <select key={l} className="adm-in" value={f[l] ?? ''} onChange={e => setF(x => ({ ...x, [l]: e.target.value }))} style={{ height: 34, width: 'auto', fontSize: 13, background: f[l] ? '#eef3fc' : '#fff', color: f[l] ? 'var(--cii)' : undefined }}>
            <option value="">{l}: all</option>{opts.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
        {(q || Object.values(f).some(Boolean)) && <button className="btn ghost sm" onClick={() => { setQ(''); setF({}) }}><X size={12} /> Clear</button>}
        <span className="meta" style={{ marginLeft: 'auto' }}>{shown.length} of {list.length} members</span>
      </div>
      <Table cols={[['Member', 'minmax(0,1.5fr)'], ['Company', 'minmax(0,1.2fr)'], ['Plan', '80px'], ['Status', '104px'], ['Tokens this month', 'minmax(0,1fr)'], ['Last active', '92px'], ['', '150px']]}>
        <AnimatePresence initial={false}>
          {shown.map(m => {
            const pct = m.tok / m.cap
            return (
              <Row key={m.id} cols={cols}>
                <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{m.n}</span><span className="muted ell" style={{ display: 'block', fontSize: 11.5 }}>{m.email}</span></span>
                <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block' }}>{m.c}</span><span className="muted" style={{ fontSize: 11.5 }}>{m.city} · {m.via}</span></span>
                <span>{m.plan}</span>
                <Pill h={MS[m.s]} label={m.s} />
                <span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ flex: 1, height: 6, background: 'var(--sunk)', borderRadius: 3, overflow: 'hidden' }}><motion.i animate={{ width: Math.min(100, pct * 100) + '%' }} transition={{ duration: 0.6, ease }} style={{ display: 'block', height: '100%', background: pct > 0.9 ? 'var(--cii-red)' : 'var(--cii)' }} /></span>
                    <span className="meta" style={{ fontSize: 10.5 }}>{Math.round(pct * 100)}%</span>
                  </span>
                  <span className="meta" style={{ fontSize: 10.5 }}>{lakh(m.tok)} of {lakh(m.cap)} · {inr(m.cost)}{m.note && <span style={{ color: 'var(--green)' }}> · {m.note}</span>}</span>
                </span>
                <span className="muted" style={{ fontSize: 12 }}>{m.last}</span>
                <span style={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <button className="icon-btn" style={{ width: 30, height: 30 }} title="Edit details" aria-label={'Edit ' + m.n} onClick={() => setEdit(m)}><Pencil size={14} /></button>
                  <button className="icon-btn" style={{ width: 30, height: 30 }} title="Send the invite again" aria-label={'Re-invite ' + m.n} onClick={() => { upd(m.id, { s: m.s === 'Revoked' ? m.s : m.s === 'Active' ? 'Active' : 'Invited', last: 'Invite sent just now' }); say('Invite sent again to ' + m.email) }}><Send size={14} /></button>
                  {m.s === 'Revoked'
                    ? <button className="icon-btn" style={{ width: 30, height: 30, color: 'var(--green)' }} title="Restore access" aria-label={'Restore ' + m.n} onClick={() => { upd(m.id, { s: 'Active', last: 'Access restored now' }); say(m.n + ' can sign in again') }}><RotateCcw size={14} /></button>
                    : <button className="icon-btn" style={{ width: 30, height: 30, color: 'var(--amber)' }} title="Revoke access" aria-label={'Revoke ' + m.n} onClick={() => { upd(m.id, { s: 'Revoked', last: 'Access revoked now' }); say(m.n + ' is signed out everywhere. Their data is kept.') }}><Ban size={14} /></button>}
                  <button className="icon-btn" style={{ width: 30, height: 30, color: '#d71f26' }} title="Delete member" aria-label={'Delete ' + m.n} onClick={() => { setDel(m); setConfirmTxt('') }}><Trash2 size={14} /></button>
                </span>
              </Row>
            )
          })}
        </AnimatePresence>
        {!shown.length && <div className="muted" style={{ padding: 24, textAlign: 'center', fontSize: 13 }}>No members match. Clear a filter or search another name.</div>}
      </Table>
      <div className="meta" style={{ marginTop: 8 }}>Revoke signs a member out everywhere and keeps their data. Delete removes the person and their chats for good. Every action is logged against the admin who took it.</div>

      <Modal open={!!edit} onClose={() => setEdit(null)} w={560}>{edit && (
        <>
          <div className="meta">Edit member</div>
          <div className="h2" style={{ fontSize: 20, margin: '4px 0 16px' }}>{edit.n}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field l="Full name"><input className="adm-in" value={edit.n} onChange={e => setEdit({ ...edit, n: e.target.value })} /></Field>
            <Field l="Email"><input className="adm-in" value={edit.email} onChange={e => setEdit({ ...edit, email: e.target.value })} /></Field>
            <Field l="Mobile" hint="Used for OTP sign-in"><input className="adm-in" value={edit.phone} onChange={e => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field l="Company"><input className="adm-in" value={edit.c} onChange={e => setEdit({ ...edit, c: e.target.value })} /></Field>
            <Field l="Plan"><select className="adm-in" value={edit.plan} onChange={e => setEdit({ ...edit, plan: e.target.value, cap: e.target.value === 'Connect' ? 20_00_000 : e.target.value === 'Plus' ? 10_00_000 : 2_00_000 })}><option>Free trial</option><option>Plus</option><option>Connect</option></select></Field>
            <Field l="Sector"><select className="adm-in" value={edit.sector} onChange={e => setEdit({ ...edit, sector: e.target.value })}>{[...new Set(CO.map(c => c[3]))].map(s => <option key={s}>{s}</option>)}</select></Field>
            <Field l="Give extra tokens" hint="Logged with your name"><select className="adm-in" defaultValue="" id="addtok"><option value="">None</option><option value="100000">1 lakh</option><option value="500000">5 lakh</option><option value="1000000">10 lakh</option></select></Field>
            <Field l="Seat"><select className="adm-in" value={edit.via} onChange={e => setEdit({ ...edit, via: e.target.value as Member['via'] })}><option>Company seat</option><option>Direct</option></select></Field>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
            <button className="btn ghost" onClick={() => setEdit(null)}>Cancel</button>
            <button className="btn primary" onClick={() => { const add = +((document.getElementById('addtok') as HTMLSelectElement)?.value || 0); upd(edit.id, { ...edit, cap: edit.cap + add, note: add ? '+' + lakh(add) + ' by Ananya' : edit.note }); setEdit(null); say('Saved. ' + edit.n + ' sees the change next time they open CII AI.') }}>Save changes</button>
          </div>
        </>
      )}</Modal>

      <Modal open={!!del} onClose={() => setDel(null)} w={480}>{del && (
        <>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: '#fdecec', color: '#d71f26', display: 'grid', placeItems: 'center', marginBottom: 12 }}><AlertTriangle size={20} /></div>
          <div className="h2" style={{ fontSize: 20 }}>Delete {del.n}?</div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.5, margin: '8px 0 12px' }}>This removes their account, chats, saved items and Network intros. It cannot be undone. Their company seat frees up. If you only want to stop them signing in, revoke access instead.</p>
          <div style={{ fontSize: 12.5, background: '#fdecec', color: '#9b1218', borderRadius: 10, padding: 10, marginBottom: 12 }}>{lakh(del.tok)} tokens used this month · member since 2026 · {del.via.toLowerCase()} at {del.c}</div>
          <Field l={<>Type <b style={{ fontWeight: 600 }}>{del.n}</b> to confirm</>}><input className="adm-in" autoFocus value={confirmTxt} onChange={e => setConfirmTxt(e.target.value)} style={{ borderColor: confirmTxt && confirmTxt !== del.n ? '#f3b4b6' : undefined }} /></Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
            <button className="btn ghost" onClick={() => { upd(del.id, { s: 'Revoked', last: 'Access revoked now' }); setDel(null); say(del.n + ' is revoked instead. Data kept.') }}>Revoke instead</button>
            <button className="btn" disabled={confirmTxt !== del.n} style={{ background: confirmTxt === del.n ? '#d71f26' : '#f3b4b6', color: '#fff' }} onClick={() => { setList(l => l.filter(m => m.id !== del.id)); setDel(null); say(del.n + ' was deleted.') }}><Trash2 size={14} /> Delete for good</button>
          </div>
        </>
      )}</Modal>

      {createPortal(<AnimatePresence>{toast && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={spring}
          style={{ position: 'fixed', bottom: 24, left: '50%', translate: '-50% 0', background: '#141414', color: '#fff', padding: '11px 16px', borderRadius: 12, fontSize: 13.5, zIndex: 90, display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 16px 40px rgba(0,0,0,.25)' }}>
          <Check size={14} /> {toast}
        </motion.div>
      )}</AnimatePresence>, document.body)}
    </>
  )
}

function Admins() {
  const [list, setList] = useState(ADMINS)
  const [add, setAdd] = useState(false)
  const [role, setRole] = useState<'Admin' | 'Sub-admin'>('Sub-admin')
  const [perms, setPerms] = useState<string[]>(['Overview', 'Data sources'])
  const [name, setName] = useState('')
  const cols = 'minmax(0,1fr) 100px minmax(0,2fr) 60px'
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}><button className="btn primary sm" onClick={() => setAdd(true)}><Plus size={13} /> Add admin or sub-admin</button></div>
      <Table cols={[['Name', 'minmax(0,1fr)'], ['Role', '100px'], ['Can open', 'minmax(0,2fr)'], ['Active', '60px']]}>
        <AnimatePresence initial={false}>
          {list.map((a, i) => (
            <Row key={a.n} cols={cols}>
              <span style={{ fontWeight: 500 }}>{a.n}</span>
              <span className={'chip ' + (a.role === 'Admin' ? 'ink' : 'line')} style={{ height: 22, fontSize: 11, justifySelf: 'start' }}>{a.role}</span>
              <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{a.perms.map(p => <span key={p} className="chip line" style={{ height: 22, fontSize: 11 }}>{p}</span>)}</span>
              <Toggle on={a.on} label={a.n} onChange={v => setList(l => l.map((x, j) => (j === i ? { ...x, on: v } : x)))} />
            </Row>
          ))}
        </AnimatePresence>
      </Table>
      <div className="meta" style={{ marginTop: 8 }}>Every change in the admin portal is recorded against the person who made it.</div>
      <Modal open={add} onClose={() => setAdd(false)} w={540}>
        <div className="h2" style={{ fontSize: 20 }}>Add admin or sub-admin</div>
        <p className="muted" style={{ fontSize: 13.5, margin: '6px 0 16px' }}>They get a temporary password by email and set their own on first login.</p>
        <div style={{ display: 'grid', gap: 12 }}>
          <Field l="Name"><input className="adm-in" value={name} onChange={e => setName(e.target.value)} placeholder="Rohan Bhatia" /></Field>
          <div className="seg" style={{ alignSelf: 'flex-start' }}>
            {(['Admin', 'Sub-admin'] as const).map(r => <button key={r} className={role === r ? 'on' : ''} onClick={() => { setRole(r); if (r === 'Admin') setPerms(PERMS) }}>{role === r && <motion.span layoutId="role" className="seg-pill" transition={spring} />}{r}</button>)}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PERMS.map(p => {
              const on = perms.includes(p)
              return <button key={p} disabled={p === 'Overview'} onClick={() => setPerms(x => (on ? x.filter(y => y !== p) : [...x, p]))} className={'chip' + (on ? ' green' : ' line')} style={{ height: 30, padding: '0 12px' }}>{on && <Check size={11} />}{p}{p === 'Overview' && ' (always)'}</button>
            })}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button className="btn ghost" onClick={() => setAdd(false)}>Cancel</button>
          <button className="btn primary" disabled={!name} onClick={() => { setList(l => [...l, { n: name, role, perms: role === 'Admin' ? ['All pages'] : perms, on: true }]); setAdd(false); setName('') }}>Add and send invite</button>
        </div>
      </Modal>
    </>
  )
}
