import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Plus, Play, RotateCcw, Check, X, History, FlaskConical, Eye, Rocket } from 'lucide-react'
import { stagger, rise, spring } from '../../ui/kit'
import { Head, Kpi, Table, Row, Drawer, Modal, Field, Pill, SearchBox, useToast } from './ui'

/* Prompt management: every system prompt CII AI runs on, with versions, a test bench, staged go-live and rollback.
   Mirrors the live admin's "Manage Prompts (19)" list, moved to Bedrock models. Sample text only. */

type Ver = { v: number; by: string; on: string; note: string; text: string }
type P = { key: string; name: string; cat: string; model: string; live: number; vers: Ver[]; used: string }

const MODELS = ['Claude Sonnet (Bedrock)', 'Claude Haiku (Bedrock)', 'Amazon Nova Pro', 'Amazon Nova Lite', 'Llama 3.3 70B (Bedrock)']
const VARS = ['{member_profile}', '{company}', '{sector}', '{plan}', '{sources}', '{question}', '{chat_summary}', '{today}']

const base = (role: string, rules: string[]) => `You are CII AI, ${role}

Member: {member_profile}
Company: {company} · Sector: {sector} · Plan: {plan}

Use only these sources, and cite each one as [n]:
{sources}

Rules:
${rules.map(r => '- ' + r).join('\n')}

Question: {question}`

const mk = (key: string, name: string, cat: string, model: string, live: number, n: number, used: string, role: string, rules: string[]): P => ({
  key, name, cat, model, live, used,
  vers: Array.from({ length: n }, (_, i) => ({
    v: i + 1, by: ['Ananya Rao', 'Vikram Sethi', 'Ishita Bose'][i % 3], on: ['2 Sep', '19 Sep', '8 Oct', '28 Oct', '14 Nov', '2 Dec', '12 Dec', '15 Dec'][Math.min(i + 8 - n, 7)],
    note: ['First version', 'Shorter answers', 'Cite every source', 'Add Indian number format', 'Tables for comparisons', 'Say when a rule is superseded', 'Ask one follow-up question', 'Plain words, no jargon'][i % 8],
    text: base(role, rules.slice(0, Math.max(2, rules.length - (n - 1 - i)))),
  })),
})

const R = ['Answer in plain English a factory owner can act on.', 'Quote amounts in ₹ with lakh and crore.', 'If a rule has changed, say what changed and from when.', 'Use a table when comparing three or more things.', 'Never name government officials.', 'End with one useful follow-up question.', 'If the sources do not answer it, say so and suggest who at CII can help.']
const P0: P[] = [
  mk('answer_compose', 'Answer composition', 'Answers', 'Claude Sonnet (Bedrock)', 7, 8, '61,204 / week', 'the AI business assistant of the Confederation of Indian Industry.', R),
  mk('b2b_matchmaking_agent', 'B2B matchmaking agent', 'Network', 'Claude Sonnet (Bedrock)', 2, 3, '4,118 / week', 'finding CII members a member should talk to.', ['Match on sector, HS code, region and need.', 'Explain why each person is relevant in one line.', 'Never show an email address.', 'Mark unverified contacts.']),
  mk('external_b2b_grounding', 'B2B external grounding', 'Network', 'Amazon Nova Pro', 1, 1, '2,040 / week', 'checking public facts about a company before an intro.', ['Prefer MCA, GST and company websites.', 'Label anything from the open web as unverified.', 'Do not guess turnover.']),
  mk('response_b2b', 'B2B response composition', 'Network', 'Claude Haiku (Bedrock)', 2, 2, '3,870 / week', 'writing the intro message a member sends via CII AI.', ['Keep it under 90 words.', 'Say who the sender is and what they want.', 'No sales language.']),
  mk('compression_summary', 'Conversation compression', 'Memory', 'Amazon Nova Lite', 6, 6, '18,930 / week', 'summarising a long chat so it fits the context window.', ['Keep numbers, names of schemes and decisions.', 'Drop greetings and repeats.', 'Under 300 words.']),
  mk('title_prompt', 'Conversation title', 'Memory', 'Amazon Nova Lite', 3, 5, '22,410 / week', 'naming a chat in five words or fewer.', ['No punctuation at the end.', 'Use the member’s words.', 'Never include personal data.']),
  mk('editor_mode', 'Editor mode', 'Writing', 'Claude Haiku (Bedrock)', 5, 5, '1,208 / week', 'rewriting a draft the member pastes.', ['Keep the member’s meaning.', 'Indian English spelling.', 'Show changes as a clean version.']),
  mk('policy_explainer', 'Policy explainer', 'Policy', 'Claude Sonnet (Bedrock)', 4, 4, '9,816 / week', 'explaining government policy and notifications.', ['Start with what changes for the member.', 'Give the notification number and date.', 'Say if a newer notice supersedes it.', 'Never give legal advice.']),
  mk('tender_match', 'Tender matching', 'Tenders', 'Claude Haiku (Bedrock)', 3, 3, '5,630 / week', 'matching open tenders to a member.', ['Only tenders still open.', 'Show closing date, value and EMD.', 'Explain eligibility gaps.']),
  mk('insight_video_qa', 'Ask about an Insights video', 'Insights', 'Claude Haiku (Bedrock)', 2, 2, '2,302 / week', 'answering questions about a CII Insights video.', ['Use the transcript and attached documents only.', 'Give the timestamp where it is said.', 'Suggest a related video.']),
  mk('guard_politics', 'Guardrail: politics and religion', 'Safety', 'Claude Haiku (Bedrock)', 4, 4, 'every answer', 'checking an answer before it is shown.', ['Decline party politics and religion politely.', 'Allow neutral policy facts.', 'Log every decline.']),
  mk('guard_pii', 'Guardrail: personal data', 'Safety', 'Amazon Nova Lite', 3, 3, 'every answer', 'masking personal data before any external model sees it.', ['Mask PAN, Aadhaar, phone and email.', 'Keep company names.', 'Never unmask in logs.']),
  mk('quality_grader', 'Answer quality grader', 'Quality', 'Claude Sonnet (Bedrock)', 2, 2, '1 in 20 answers', 'grading answers for accuracy and usefulness.', ['Score 1 to 5 on accuracy, sources and clarity.', 'Flag any claim without a source.', 'Explain the score in one line.']),
  mk('ingest_summary', 'Document summary on ingest', 'Ingestion', 'Amazon Nova Pro', 3, 3, '3,412 docs / week', 'summarising a new document as it is added.', ['Three lines, then tags.', 'Map to CII sectors.', 'Note the effective date.']),
  mk('home_feed_why', 'Home feed "why you"', 'Home', 'Claude Haiku (Bedrock)', 2, 2, '48,900 / week', 'saying in one line why a post matters to this member.', ['Mention their sector or market.', 'Under 18 words.', 'No hype.']),
  mk('followups', 'Follow-up suggestions', 'Answers', 'Amazon Nova Lite', 4, 4, '61,204 / week', 'suggesting three follow-up questions.', ['Each under 9 words.', 'Each must be answerable from CII data.', 'No yes/no questions.']),
  mk('whatsapp_reply', 'WhatsApp reply style', 'Channels', 'Claude Haiku (Bedrock)', 3, 3, '7,140 / week', 'answering on WhatsApp.', ['Under 120 words.', 'No tables; use short lines.', 'Offer to send the full answer by email.']),
  mk('voice_hindi', 'Voice answers in Hindi', 'Channels', 'Claude Sonnet (Bedrock)', 1, 2, '960 / week', 'answering a spoken question in Hindi.', ['Simple spoken Hindi.', 'Numbers in Indian format.', 'Repeat the key figure at the end.']),
  mk('brief_morning', 'Morning brief', 'Home', 'Claude Haiku (Bedrock)', 2, 2, '1,284 / day', 'writing the member’s morning brief.', ['Five items at most.', 'Lead with deadlines.', 'One line each.']),
]

const TESTS = ['What is the export duty on steel bars now?', 'Which state gives the best capital subsidy for a forging unit?', 'How do US tariffs and CBAM affect my auto component exports?', 'Any tenders for threshers in Punjab?', 'Explain the BIS quality control order for toys.', 'Find a packaging supplier in Pune.', 'What changed in the West Bengal investment policy?', 'Is the RoDTEP rate for HS 7318 still 0.6%?']

function diff(a: string, b: string) {
  const A = a.split('\n'), B = b.split('\n')
  return [...A.filter(l => !B.includes(l)).map(l => ['-', l] as const), ...B.filter(l => !A.includes(l)).map(l => ['+', l] as const)]
}

export default function Prompts() {
  const [list, setList] = useState(P0)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [say, toast] = useToast()
  const cats = ['All', ...Array.from(new Set(P0.map(p => p.cat)))]
  const shown = list.filter(p => (cat === 'All' || p.cat === cat) && (!q || (p.name + p.key + p.cat).toLowerCase().includes(q.toLowerCase())))
  const open = list.find(p => p.key === openKey) ?? null
  const upd = (key: string, f: (p: P) => P) => setList(x => x.map(p => (p.key === key ? f(p) : p)))
  const drafts = list.filter(p => p.vers.length > p.live).length
  const cols = 'minmax(0,1.6fr) 100px 62px 74px minmax(0,1fr) 92px 30px'
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Platform" t="Prompt management" d="Every instruction CII AI runs on. Edit a prompt, test it on saved questions, then put it live for a share of members, and roll back in one click."
        right={<button className="btn primary sm" onClick={() => setAdding(true)}><Plus size={14} /> New prompt</button>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Prompts" v={list.length} d={`${cats.length - 1} areas`} tone="var(--mute)" />
        <Kpi l="Drafts not live yet" v={drafts} d="Newer version waiting for a test" tone={drafts ? 'var(--amber)' : 'var(--mute)'} />
        <Kpi l="Test pass rate" v={94} s="%" d="On 120 saved questions" spark={[86, 88, 87, 90, 91, 93, 94]} />
        <Kpi l="Rollbacks this month" v={1} d="Conversation title v4 to v3" tone="var(--mute)" />
      </motion.div>

      <motion.div variants={rise} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <SearchBox v={q} set={setQ} ph="Search prompts by name, key or area" />
        <select className="adm-in" style={{ height: 34, width: 'auto', fontSize: 13 }} value={cat} onChange={e => setCat(e.target.value)} aria-label="Area">
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
      </motion.div>

      <motion.div variants={rise}>
        <Table cols={[['Prompt', 'minmax(0,1.6fr)'], ['Area', '100px'], ['Latest', '62px'], ['Live', '74px'], ['Model', 'minmax(0,1fr)'], ['Edited', '92px'], ['', '30px']]}>
          <AnimatePresence initial={false}>
            {shown.map(p => {
              const last = p.vers[p.vers.length - 1]
              return (
                <Row key={p.key} cols={cols} onClick={() => setOpenKey(p.key)}>
                  <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{p.name}</span><span className="meta ell" style={{ display: 'block' }}>{p.key}</span></span>
                  <span className="muted">{p.cat}</span>
                  <span className="meta">v{p.vers.length}</span>
                  <span><span className="chip" style={{ height: 22, fontSize: 11.5, background: p.live === p.vers.length ? '#ecfdf3' : '#fff7e6', color: p.live === p.vers.length ? '#15803d' : '#b45309' }}>{p.live ? 'Live v' + p.live : 'Draft'}</span></span>
                  <span className="muted ell">{p.model}</span>
                  <span className="meta">{last.on}</span>
                  <Eye size={14} color="var(--mute)" />
                </Row>
              )
            })}
          </AnimatePresence>
        </Table>
        {shown.length === 0 && <div className="muted" style={{ padding: 20, textAlign: 'center' }}>No prompt matches “{q}”.</div>}
        <div className="meta" style={{ marginTop: 8 }}>Amber means a newer version exists but members still get the live one.</div>
      </motion.div>

      <Drawer open={!!open} onClose={() => setOpenKey(null)} w={760}>
        {open && <Editor key={open.key} p={open} upd={f => upd(open.key, f)} say={say} />}
      </Drawer>

      <Modal open={adding} onClose={() => setAdding(false)} w={560}>
        <NewPrompt cats={cats.slice(1)} onSave={p => { setList(x => [p, ...x]); setAdding(false); setOpenKey(p.key); say(`${p.name} created as a draft`) }} />
      </Modal>
      {toast}
    </motion.div>
  )
}

function Editor({ p, upd, say }: { p: P; upd: (f: (p: P) => P) => void; say: (t: string) => void }) {
  const [sel, setSel] = useState(p.vers.length)
  const ver = p.vers[sel - 1]
  const [text, setText] = useState(ver.text)
  const [view, setView] = useState<'edit' | 'diff'>('edit')
  const [model, setModel] = useState(p.model)
  const [temp, setTemp] = useState(0.2)
  const [test, setTest] = useState<null | 'running' | number[]>(null)
  const [roll, setRoll] = useState(10)
  const dirty = text !== ver.text
  const liveText = p.live ? p.vers[p.live - 1].text : ''
  const d = useMemo(() => diff(liveText, text), [liveText, text])
  const pick = (v: number) => { setSel(v); setText(p.vers[v - 1].text); setTest(null) }
  const run = () => {
    setTest('running')
    setTimeout(() => setTest(TESTS.map((_, i) => (i === 5 && text.length < 260 ? 2 : 4 + ((i + text.length) % 2)))), 1400)
  }
  const passed = Array.isArray(test) ? test.filter(s => s >= 3).length : 0
  const save = () => {
    const nv: Ver = { v: p.vers.length + 1, by: 'You', on: 'Today', note: 'Edited in admin', text }
    upd(x => ({ ...x, model, vers: [...x.vers, nv] }))
    setSel(nv.v); say(`Saved as v${nv.v}. Members still get v${p.live} until you put it live.`)
  }
  const goLive = () => { upd(x => ({ ...x, live: sel })); say(`v${sel} is live for ${roll}% of members`) }
  return (
    <div>
      <div className="meta">{p.cat} · {p.key}</div>
      <div className="h2" style={{ margin: '4px 0 4px' }}>{p.name}</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 14 }}>Runs {p.used} on {p.model}. {p.live ? `Live version: v${p.live}.` : 'Not live yet.'}</div>

      <div style={{ display: 'grid', gridTemplateColumns: '170px minmax(0,1fr)', gap: 16, alignItems: 'start' }}>
        <div>
          <div className="meta" style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><History size={12} /> Versions</div>
          {[...p.vers].reverse().map(v => (
            <button key={v.v} onClick={() => pick(v.v)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', borderRadius: 10, marginBottom: 4, background: sel === v.v ? '#eef3fc' : 'transparent', border: '1px solid ' + (sel === v.v ? '#cfdcf5' : 'transparent') }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }}>v{v.v}{v.v === p.live && <span className="chip green" style={{ height: 18, fontSize: 10.5 }}>Live</span>}</div>
              <div className="meta" style={{ fontSize: 10.5 }}>{v.on} · {v.by}</div>
              <div className="muted ell" style={{ fontSize: 11.5 }}>{v.note}</div>
            </button>
          ))}
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <div className="seg">{(['edit', 'diff'] as const).map(k => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{view === k && <motion.span layoutId="pr-v" className="seg-pill" transition={spring} />}{k === 'edit' ? 'Edit' : `Changes vs live (${d.length})`}</button>)}</div>
            <span style={{ flex: 1 }} />
            {dirty && <span className="chip amber" style={{ height: 22, fontSize: 11.5 }}>Unsaved changes</span>}
          </div>
          {view === 'edit' ? (
            <>
              <textarea className="adm-in" value={text} onChange={e => setText(e.target.value)} spellCheck={false} aria-label="Prompt text"
                style={{ width: '100%', height: 290, fontFamily: 'var(--mono, ui-monospace, monospace)', fontSize: 12, lineHeight: 1.55, padding: 12, resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                <span className="meta" style={{ marginRight: 4 }}>Insert</span>
                {VARS.map(v => <button key={v} className="chip" style={{ height: 22, fontSize: 11, fontFamily: 'ui-monospace, monospace' }} onClick={() => setText(t => t + ' ' + v)}>{v}</button>)}
              </div>
            </>
          ) : (
            <div className="card" style={{ boxShadow: 'none', padding: 10, height: 320, overflowY: 'auto', fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>
              {d.length === 0 && <div className="muted" style={{ padding: 10 }}>Same as the live version.</div>}
              {d.map(([s, l], i) => <div key={i} style={{ padding: '3px 8px', borderRadius: 6, marginBottom: 2, background: s === '+' ? '#ecfdf3' : '#fdecec', color: s === '+' ? '#15803d' : '#b91c1c', whiteSpace: 'pre-wrap' }}>{s} {l}</div>)}
            </div>
          )}

          <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', marginTop: 12 }}>
            <Field l="Model"><select className="adm-in" value={model} onChange={e => setModel(e.target.value)}>{MODELS.map(m => <option key={m}>{m}</option>)}</select></Field>
            <Field l={<span>Creativity <span className="meta">{temp.toFixed(1)}</span></span>} hint="Low keeps answers factual and repeatable."><input type="range" min={0} max={1} step={0.1} value={temp} onChange={e => setTemp(+e.target.value)} style={{ accentColor: '#0b3d91' }} /></Field>
          </div>

          <div className="card" style={{ boxShadow: 'none', padding: 14, marginTop: 12, background: '#fafaf9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FlaskConical size={15} color="var(--cii)" />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500, fontSize: 13.5 }}>Test bench</div><div className="meta">Runs this text on {TESTS.length} saved member questions and grades each answer</div></div>
              <button className="btn ghost sm" onClick={run} disabled={test === 'running'}><Play size={13} /> {test === 'running' ? 'Running…' : 'Run tests'}</button>
            </div>
            <AnimatePresence>{Array.isArray(test) && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ overflow: 'hidden', marginTop: 10 }}>
                <div style={{ fontSize: 13, marginBottom: 6 }}><b>{passed} of {test.length}</b> passed · average score {(test.reduce((a, b) => a + b, 0) / test.length).toFixed(1)} of 5</div>
                {TESTS.map((t, i) => (
                  <div key={t} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, padding: '5px 0', borderTop: '1px solid var(--line-2)' }}>
                    {test[i] >= 3 ? <Check size={13} color="var(--green)" /> : <X size={13} color="#d71f26" />}
                    <span className="ell" style={{ flex: 1 }}>{t}</span>
                    <span className="meta">{test[i]}/5{test[i] < 3 ? ' · no source cited' : ''}</span>
                  </div>
                ))}
              </motion.div>
            )}</AnimatePresence>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 14 }}>
            <button className="btn ghost sm" disabled={!dirty} onClick={save}>Save as v{p.vers.length + 1}</button>
            {sel !== p.live && !dirty && (
              <>
                <span className="meta" style={{ marginLeft: 'auto' }}>Members on v{sel}</span>
                <select className="adm-in" style={{ height: 32, width: 'auto' }} value={roll} onChange={e => setRoll(+e.target.value)} aria-label="Rollout">
                  {[10, 25, 50, 100].map(r => <option key={r} value={r}>{r}%</option>)}
                </select>
                <button className="btn primary sm" disabled={!Array.isArray(test)} title={!Array.isArray(test) ? 'Run the tests first' : ''} onClick={goLive}>
                  {sel < p.live ? <><RotateCcw size={13} /> Roll back to v{sel}</> : <><Rocket size={13} /> Put v{sel} live</>}
                </button>
              </>
            )}
            {sel === p.live && !dirty && <span style={{ marginLeft: 'auto' }}><Pill h="ok" label={`v${sel} is live`} /></span>}
          </div>
          {sel !== p.live && !dirty && !Array.isArray(test) && <div className="meta" style={{ marginTop: 6, textAlign: 'right' }}>Run the tests before this version can go live.</div>}
        </div>
      </div>
    </div>
  )
}

function NewPrompt({ cats, onSave }: { cats: string[]; onSave: (p: P) => void }) {
  const [name, setName] = useState('')
  const [cat, setCat] = useState(cats[0])
  const [model, setModel] = useState(MODELS[1])
  const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
  return (
    <div>
      <div className="h2" style={{ marginBottom: 4 }}>New prompt</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 16 }}>It starts as a draft. Nothing reaches members until you test it and put it live.</div>
      <div style={{ display: 'grid', gap: 12 }}>
        <Field l="Name" hint={key ? 'Key: ' + key : 'Members never see this.'}><input className="adm-in" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Scheme eligibility checker" autoFocus /></Field>
        <div className="adm-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Field l="Area"><select className="adm-in" value={cat} onChange={e => setCat(e.target.value)}>{cats.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field l="Model"><select className="adm-in" value={model} onChange={e => setModel(e.target.value)}>{MODELS.map(m => <option key={m}>{m}</option>)}</select></Field>
        </div>
        <button className="btn primary" disabled={name.trim().length < 3} onClick={() => onSave({ key, name, cat, model, live: 0, used: 'not live yet', vers: [{ v: 1, by: 'You', on: 'Today', note: 'First version', text: base('helping a CII member.', R.slice(0, 3)) }] })}>Create draft</button>
      </div>
    </div>
  )
}
