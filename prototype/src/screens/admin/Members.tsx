import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Check, Loader2, FileSpreadsheet, Building2, Coins } from 'lucide-react'
import { spring, ease, stagger, rise } from '../../ui/kit'
import { lakh, inr } from '../../ui/plan'
import { Head, Kpi, Pill, Modal, Field, Table, Row, Toggle } from './ui'
import { COMPANIES, PEOPLE, ADMINS, PERMS } from './data'

export default function Members() {
  const [sub, setSub] = useState<'Companies' | 'Members and tokens' | 'Admins and roles'>('Companies')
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
        {(['Companies', 'Members and tokens', 'Admins and roles'] as const).map(t => (
          <button key={t} className={sub === t ? 'on' : ''} onClick={() => setSub(t)}>{t}{sub === t && <motion.span layoutId="mem-u" className="u" transition={spring} />}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sub} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
          {sub === 'Companies' && <Companies />}
          {sub === 'Members and tokens' && <People />}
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
  return (
    <>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 10 }}>
        <button className="btn ghost sm"><FileSpreadsheet size={13} /> Import from Excel</button>
        <button className="btn primary sm" onClick={() => setAdd(true)}><Plus size={13} /> Add company</button>
      </div>
      <Table cols={[['Company', 'minmax(0,1.5fr)'], ['Membership', '150px'], ['Plan', '90px'], ['Seats used', 'minmax(0,1fr)'], ['Company admin', '120px'], ['Tokens', '90px']]}>
        <AnimatePresence initial={false}>
          {list.map(c => (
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

function People() {
  const [list, setList] = useState(PEOPLE.map(p => ({ ...p, add: '', log: '' })))
  const cols = 'minmax(0,1.4fr) 80px 80px minmax(0,1.3fr) 70px 90px 170px'
  return (
    <>
      <Table cols={[['Member', 'minmax(0,1.4fr)'], ['Plan', '80px'], ['Via', '80px'], ['Tokens this month', 'minmax(0,1.3fr)'], ['AI cost', '70px'], ['Last active', '90px'], ['Add tokens', '170px']]}>
        {list.map((p, i) => {
          const pct = p.tok / p.cap
          return (
            <Row key={p.n} cols={cols}>
              <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{p.n}</span><span className="muted ell" style={{ display: 'block', fontSize: 11.5 }}>{p.c}</span></span>
              <span>{p.plan}</span>
              <span className="muted">{p.via}</span>
              <span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ flex: 1, height: 6, background: 'var(--sunk)', borderRadius: 3, overflow: 'hidden' }}><motion.i animate={{ width: Math.min(100, pct * 100) + '%' }} transition={{ duration: 0.7, ease }} style={{ display: 'block', height: '100%', background: pct > 0.9 ? 'var(--cii-red)' : 'var(--cii)' }} /></span>
                  <span className="meta" style={{ fontSize: 10.5 }}>{Math.round(pct * 100)}%</span>
                </span>
                <span className="meta" style={{ fontSize: 10.5 }}>{lakh(p.tok)} of {lakh(p.cap)}{p.log && <span style={{ color: 'var(--green)' }}> · {p.log}</span>}</span>
              </span>
              <span className="meta">{inr(p.cost)}</span>
              <span className="muted">{p.last}</span>
              <span style={{ display: 'flex', gap: 6 }}>
                <select className="adm-in" style={{ height: 30, fontSize: 12, padding: '0 6px' }} value={p.add} onChange={e => setList(l => l.map((x, j) => (j === i ? { ...x, add: e.target.value } : x)))}>
                  <option value="">Amount</option><option value="100000">1 lakh</option><option value="500000">5 lakh</option><option value="1000000">10 lakh</option>
                </select>
                <button className="btn ghost sm" disabled={!p.add} onClick={() => setList(l => l.map((x, j) => (j === i ? { ...x, cap: x.cap + +x.add, log: '+' + lakh(+x.add) + ' by Ananya, now', add: '' } : x)))}><Coins size={12} /></button>
              </span>
            </Row>
          )
        })}
      </Table>
      <div className="meta" style={{ marginTop: 8 }}>Members above 90% get an in-app nudge to top up. Every manual grant is logged with who gave it.</div>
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
