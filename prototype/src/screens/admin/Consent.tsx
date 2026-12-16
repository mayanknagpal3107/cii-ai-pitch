import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Download, Pencil, ShieldCheck, Bell, Check, X, AlertTriangle, FileClock } from 'lucide-react'
import { stagger, rise, spring } from '../../ui/kit'
import { Head, Kpi, Table, Row, Modal, Field, Toggle, SearchBox, useToast } from './ui'

/* Consent management: the notices and consents members see on each page, versioned, with opt-in rates and a per-member
   audit trail (what they agreed to, which version, when, and withdrawals), as the DPDP Act 2023 expects. Sample data. */

type Kind = 'Consent' | 'Notice'
type Beh = 'Ask once' | 'Ask again when text changes' | 'Ask every 12 months'
type C = { id: string; k: Kind; t: string; text: string; page: string; must: boolean; on: boolean; b2b: boolean; beh: Beh; ver: number; created: string; yes: number }

const C0: C[] = [
  { id: 'notice', k: 'Notice', t: 'Notice at sign-up', text: 'To create and manage your CII AI account, we collect information such as your name, email address, mobile number and company. We use it to run CII AI for you and never sell it.', page: 'Sign-up', must: true, on: true, b2b: false, beh: 'Ask again when text changes', ver: 3, created: '28 Oct 2026', yes: 100 },
  { id: 'mkt', k: 'Consent', t: 'Marketing and communications', text: 'I agree to receive promotional, marketing and informational communications from CII and CII AI by email and WhatsApp.', page: 'Profile', must: false, on: true, b2b: false, beh: 'Ask every 12 months', ver: 2, created: '28 Oct 2026', yes: 58 },
  { id: 'b2b', k: 'Consent', t: 'Business profile and B2B opportunities', text: 'I agree to provide additional business and professional information to create my business profile, so other CII members can find me for B2B opportunities.', page: 'Profile', must: false, on: true, b2b: true, beh: 'Ask again when text changes', ver: 1, created: '28 Oct 2026', yes: 71 },
  { id: 'improve', k: 'Consent', t: 'Help improve CII AI', text: 'Allow CII AI to use your interactions and feedback to evaluate, improve and develop the service. Your personal data is masked first.', page: 'Profile', must: false, on: true, b2b: false, beh: 'Ask once', ver: 1, created: '28 Oct 2026', yes: 64 },
  { id: 'personal', k: 'Consent', t: 'Personalised experience', text: 'Allow CII AI to learn from your interactions and usage patterns to better understand your business and tailor your Home and answers.', page: 'Profile', must: false, on: false, b2b: false, beh: 'Ask once', ver: 1, created: '28 Oct 2026', yes: 0 },
  { id: 'connect', k: 'Consent', t: 'Share my details when I connect', text: 'When I send a connection request through CII AI, share my name, title and company with that member. My email stays hidden until they reply.', page: 'Connect', must: true, on: true, b2b: true, beh: 'Ask once', ver: 1, created: '2 Dec 2026', yes: 100 },
]

const PAGES = ['Sign-up', 'Profile', 'Connect', 'Chat (file upload)', 'WhatsApp', 'Plans and billing']
const BEH: Beh[] = ['Ask once', 'Ask again when text changes', 'Ask every 12 months']

const LOG = [
  { who: 'Rakesh Gupta · Gupta Precision Forgings', rec: [['Notice at sign-up', 'v3', 'Accepted', '20 Nov 2026, 10:42'], ['Marketing and communications', 'v2', 'Accepted', '20 Nov 2026, 10:43'], ['Business profile and B2B opportunities', 'v1', 'Accepted', '20 Nov 2026, 10:43'], ['Help improve CII AI', 'v1', 'Withdrawn', '3 Dec 2026, 18:05']] },
  { who: 'Neha Kulkarni · Shakti Polymers', rec: [['Notice at sign-up', 'v3', 'Accepted', '2 Nov 2026, 09:12'], ['Marketing and communications', 'v2', 'Declined', '2 Nov 2026, 09:13'], ['Business profile and B2B opportunities', 'v1', 'Accepted', '2 Nov 2026, 09:13']] },
  { who: 'Karthik Raman · Meridian Textiles', rec: [['Notice at sign-up', 'v2', 'Accepted', '14 Oct 2026, 16:30'], ['Notice at sign-up', 'v3', 'Accepted', '29 Oct 2026, 11:02'], ['Share my details when I connect', 'v1', 'Accepted', '5 Dec 2026, 12:20']] },
]

export default function Consent() {
  const [list, setList] = useState(C0)
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<C | 'new' | null>(null)
  const [who, setWho] = useState('')
  const [say, toast] = useToast()
  const shown = list.filter(c => !q || (c.t + c.text).toLowerCase().includes(q.toLowerCase()))
  const person = who.length > 1 ? LOG.find(l => l.who.toLowerCase().includes(who.toLowerCase())) : undefined
  const cols = '76px minmax(0,1.3fr) minmax(0,1.8fr) 92px 74px 64px 50px 92px 30px'
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Trust" t="Consent management" d="The notices and consents members see on each page. Every change makes a new version, and every member’s answer is kept with the version and time."
        right={<div style={{ display: 'flex', gap: 8 }}><button className="btn ghost sm" onClick={() => say('Audit log exported (CSV, 18,412 records)')}><Download size={14} /> Export audit log</button><button className="btn primary sm" onClick={() => setEdit('new')}><Plus size={14} /> Add consent or notice</button></div>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Active notices and consents" v={list.filter(c => c.on).length} d={`${list.filter(c => !c.on).length} inactive`} tone="var(--mute)" />
        <Kpi l="Members with every required consent" v={99.6} dec={1} s="%" d="8 accounts waiting to re-accept" />
        <Kpi l="Withdrawals · 30 days" v={37} d="Mostly “Help improve CII AI”" tone="var(--amber)" />
        <Kpi l="Records kept" v={18412} d="Who, what version, when, where" tone="var(--mute)" />
      </motion.div>

      <motion.div variants={rise} style={{ display: 'flex', gap: 8, marginBottom: 10 }}><SearchBox v={q} set={setQ} ph="Search by title or consent text" /></motion.div>
      <motion.div variants={rise} style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 880 }}>
          <Table cols={[['Type', '76px'], ['Title', 'minmax(0,1.3fr)'], ['Text', 'minmax(0,1.8fr)'], ['Page', '92px'], ['Required', '74px'], ['Agree', '64px'], ['B2B', '50px'], ['Active', '92px'], ['', '30px']]}>
            <AnimatePresence initial={false}>
              {shown.map(c => (
                <Row key={c.id} cols={cols}>
                  <span><span className="chip" style={{ height: 22, fontSize: 11, gap: 4, background: c.k === 'Notice' ? '#eef3fc' : '#f3f2ef', color: c.k === 'Notice' ? '#0b3d91' : 'var(--ink)' }}>{c.k === 'Notice' ? <Bell size={10} /> : <ShieldCheck size={10} />}{c.k}</span></span>
                  <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{c.t}</span><span className="meta">v{c.ver} · {c.beh}</span></span>
                  <span className="muted" style={{ fontSize: 12.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.text}</span>
                  <span className="muted">{c.page}</span>
                  <span className="meta" style={{ color: c.must ? 'var(--ink)' : undefined }}>{c.must ? 'Required' : 'Optional'}</span>
                  <span className="meta">{c.on ? c.yes + '%' : '·'}</span>
                  <span className="meta">{c.b2b ? 'On' : 'Off'}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Toggle on={c.on} label={'Active: ' + c.t} onChange={on => { if (c.must && !on && c.k === 'Notice') { say('The sign-up notice is required by law and can’t be turned off'); return } setList(x => x.map(y => (y.id === c.id ? { ...y, on, yes: on && !y.yes ? 12 : y.yes } : y))); say(`${c.t}: ${on ? 'members will be asked' : 'no longer shown'}`) }} />
                    <span className="meta" style={{ fontSize: 10.5 }}>{c.on ? 'Active' : 'Off'}</span>
                  </span>
                  <button aria-label={'Edit ' + c.t} onClick={() => setEdit(c)}><Pencil size={14} color="var(--mute)" /></button>
                </Row>
              ))}
            </AnimatePresence>
          </Table>
        </div>
      </motion.div>

      <motion.div variants={rise} className="card card-pad" style={{ boxShadow: 'none', marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
          <FileClock size={16} color="var(--cii)" />
          <div style={{ flex: '1 1 240px' }}><div className="h3">A member’s consent record</div><div className="meta">For a data request or an audit: every answer, with the version they saw</div></div>
          <SearchBox v={who} set={setWho} ph="Member name or company, e.g. Rakesh" />
        </div>
        {!person && <div className="muted" style={{ fontSize: 13, padding: '10px 0' }}>{who.length > 1 ? 'No member found.' : 'Try Rakesh, Neha or Karthik.'}</div>}
        {person && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ fontWeight: 500, margin: '8px 0' }}>{person.who}</div>
            {person.rec.map(([t, v, s, at], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '18px minmax(0,1fr) 40px 90px 150px', gap: 10, alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--line-2)', fontSize: 13 }}>
                {s === 'Accepted' ? <Check size={14} color="var(--green)" /> : s === 'Withdrawn' ? <AlertTriangle size={14} color="var(--amber)" /> : <X size={14} color="var(--mute)" />}
                <span className="ell">{t}</span><span className="meta">{v}</span>
                <span className="meta" style={{ color: s === 'Withdrawn' ? 'var(--amber)' : undefined }}>{s}</span><span className="meta">{at}</span>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn ghost sm" onClick={() => say('Record downloaded as PDF')}><Download size={12} /> Download record</button>
              <button className="btn ghost sm" onClick={() => say('Member asked to review their consents at next visit')}>Ask them to review</button>
            </div>
          </motion.div>
        )}
      </motion.div>

      <Modal open={!!edit} onClose={() => setEdit(null)} w={760}>
        {edit && <Editor c={edit === 'new' ? null : edit} onSave={(c, bumped) => {
          setList(x => (x.some(y => y.id === c.id) ? x.map(y => (y.id === c.id ? c : y)) : [...x, c]))
          setEdit(null)
          say(bumped ? `Saved as v${c.ver}. Members who agreed to v${c.ver - 1} will be asked again.` : 'Saved')
        }} />}
      </Modal>
      {toast}
    </motion.div>
  )
}

function Editor({ c, onSave }: { c: C | null; onSave: (c: C, bumped: boolean) => void }) {
  const [k, setK] = useState<Kind>(c?.k ?? 'Consent')
  const [t, setT] = useState(c?.t ?? '')
  const [text, setText] = useState(c?.text ?? '')
  const [page, setPage] = useState(c?.page ?? 'Profile')
  const [must, setMust] = useState(c?.must ?? false)
  const [b2b, setB2b] = useState(c?.b2b ?? false)
  const [beh, setBeh] = useState<Beh>(c?.beh ?? 'Ask again when text changes')
  const [on, setOn] = useState(c?.on ?? true)
  const [tick, setTick] = useState(false)
  const textChanged = !!c && text !== c.text
  const bump = textChanged && beh !== 'Ask once'
  return (
    <div>
      <div className="h2" style={{ marginBottom: 4 }}>{c ? 'Edit ' + c.k.toLowerCase() : 'Add consent or notice'}</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 16 }}>A notice tells members what happens. A consent asks them to agree, and they can withdraw it any time in Profile › Agreements.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 18 }}>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div className="seg" style={{ alignSelf: 'start', justifySelf: 'start' }}>{(['Consent', 'Notice'] as const).map(x => <button key={x} className={k === x ? 'on' : ''} onClick={() => setK(x)}>{k === x && <motion.span layoutId="cn-k" className="seg-pill" transition={spring} />}{x}</button>)}</div>
          <Field l="Title"><input className="adm-in" value={t} onChange={e => setT(e.target.value)} placeholder="e.g. Use my uploads to answer" /></Field>
          <Field l={<span style={{ display: 'flex' }}><span style={{ flex: 1 }}>Text members read</span><span className="meta">{text.length}/600</span></span>} hint="Plain words. Say what, why, and how to withdraw.">
            <textarea className="adm-in" rows={5} maxLength={600} value={text} onChange={e => setText(e.target.value)} style={{ padding: 10, resize: 'vertical', height: 120 }} />
          </Field>
          <div className="adm-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field l="Shown on"><select className="adm-in" value={page} onChange={e => setPage(e.target.value)}>{PAGES.map(p => <option key={p}>{p}</option>)}</select></Field>
            <Field l="Ask"><select className="adm-in" value={beh} onChange={e => setBeh(e.target.value as Beh)}>{BEH.map(b => <option key={b}>{b}</option>)}</select></Field>
          </div>
          {([['Required to continue', must, setMust, 'Members can’t use this page without agreeing'], ['Part of the B2B profile', b2b, setB2b, 'Needed before other members can find them'], ['Active', on, setOn, 'Turn off to stop asking; past answers are kept']] as const).map(([l, v, s, d]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 500 }}>{l}</div><div className="meta" style={{ fontSize: 10.5 }}>{d}</div></div>
              <Toggle on={v} onChange={s} label={l} />
            </div>
          ))}
        </div>
        <div>
          <div className="meta" style={{ marginBottom: 6 }}>What members see on {page}</div>
          <div className="card" style={{ boxShadow: 'none', padding: 16, background: '#fafaf9' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              {k === 'Consent' ? (
                <button role="checkbox" aria-checked={tick} onClick={() => setTick(x => !x)} style={{ width: 18, height: 18, borderRadius: 5, border: '1.5px solid ' + (tick ? '#0b3d91' : '#a1a1aa'), background: tick ? '#0b3d91' : '#fff', display: 'grid', placeItems: 'center', flex: 'none', marginTop: 2 }}>{tick && <Check size={12} color="#fff" />}</button>
              ) : <Bell size={16} color="var(--cii)" style={{ flex: 'none', marginTop: 2 }} />}
              <div>
                <div style={{ fontWeight: 500, fontSize: 13.5 }}>{t || 'Title'}{must && <span style={{ color: '#d71f26' }}> *</span>}</div>
                <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.55, marginTop: 2 }}>{text || 'The text members read appears here.'}</div>
                <div style={{ fontSize: 12, color: 'var(--cii)', marginTop: 6 }}>Read the Privacy Policy</div>
              </div>
            </div>
            {k === 'Notice' && <button className="btn primary sm" style={{ marginTop: 12, width: '100%' }}>I understand</button>}
          </div>
          {textChanged && (
            <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: bump ? '#fff7e6' : '#f3f2ef', fontSize: 12.5, display: 'flex', gap: 8 }}>
              <AlertTriangle size={14} color={bump ? '#b45309' : 'var(--mute)'} style={{ flex: 'none', marginTop: 2 }} />
              <span>{bump ? <>This makes <b>v{c!.ver + 1}</b>. About {Math.round(1904 * (c!.yes / 100)).toLocaleString('en-IN')} members who agreed to v{c!.ver} will be asked again at their next visit. Their v{c!.ver} answer stays on record.</> : 'Set to “Ask once”: members who already agreed won’t be asked again, even though the text changed.'}</span>
            </div>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn primary" disabled={t.trim().length < 3 || text.trim().length < 10} onClick={() => onSave({
          id: c?.id ?? 'c' + Date.now(), k, t, text, page, must, b2b, beh, on, ver: c ? c.ver + (textChanged ? 1 : 0) : 1, created: c?.created ?? 'Today', yes: c?.yes ?? 0,
        }, bump)}>{c ? 'Save' : 'Add'}</button>
      </div>
    </div>
  )
}
