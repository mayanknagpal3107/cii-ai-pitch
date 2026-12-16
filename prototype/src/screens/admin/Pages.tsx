import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Plus, Download, Eye, Pencil, Trash2, Bold, Heading2, List, Link2, Globe, History, ExternalLink, AlertTriangle } from 'lucide-react'
import { stagger, rise, spring } from '../../ui/kit'
import { Head, Kpi, Table, Row, Drawer, Modal, Field, Toggle, SearchBox, useToast } from './ui'

/* Web pages: the public legal and help pages (FAQ, Terms, Privacy…). Edit in plain text with headings, preview live,
   publish or keep as draft, and ask members to re-accept when Terms or Privacy change. Sample content. */

type St = 'Live' | 'Draft' | 'Hidden'
type Pg = { id: string; t: string; slug: string; meta: string; body: string; st: St; created: string; edited: string; views: number; where: string[]; accept?: boolean; hist: [string, string][] }

const P0: Pg[] = [
  { id: 'terms', t: 'Terms and Conditions', slug: 'terms', meta: 'Terms for using CII AI', st: 'Live', created: '25 Aug 2026', edited: '18 Nov 2026', views: 2140, where: ['Footer', 'Sign-up', 'Profile › Agreements'], accept: true, hist: [['18 Nov', 'Added plan and top-up terms'], ['2 Oct', 'Clarified account suspension'], ['25 Aug', 'First published']],
    body: '## Terms and Conditions\nTerms governing access to CII digital products, content and member services.\n\n## Using the platform\nBy using this platform, you agree to comply with all applicable laws and the platform policies communicated by CII.\n\n## Access\nAccess to content and services may depend on account status, membership eligibility and subscription state.\n\n## Misuse\nUnauthorised sharing, misuse of content, or attempts to bypass access controls may result in suspension or termination of access.' },
  { id: 'privacy', t: 'Privacy Policy', slug: 'privacy', meta: 'How CII AI uses your data', st: 'Live', created: '22 Jun 2026', edited: '28 Oct 2026', views: 1630, where: ['Footer', 'Sign-up', 'Profile › Agreements'], accept: true, hist: [['28 Oct', 'Consent choices listed'], ['22 Jun', 'First published']],
    body: '## Privacy Policy\nWe collect only what we need to run CII AI for you: your name, email, mobile, company and what you ask.\n\n## What we never do\n- Sell your data\n- Show your email to another member before you reply\n- Send your personal data to an AI model without masking it\n\n## Your choices\nYou can change consents any time in Profile › Agreements, download your data, or delete your account.' },
  { id: 'faq', t: 'FAQ', slug: 'faq', meta: 'Questions members ask about CII AI', st: 'Hidden', created: '16 Sep 2026', edited: '16 Sep 2026', views: 0, where: ['Footer'], hist: [['16 Sep', 'Draft written']],
    body: '## Frequently asked questions\n\n## Who can use CII AI?\nCII members and their teams, plus guests with limited access.\n\n## What happens when my tokens run out?\nYou can buy a top-up. Top-ups carry over only when your plan renews.' },
  { id: 'refund', t: 'Refund and Cancellation', slug: 'refunds', meta: 'Cancelling a plan and refunds', st: 'Draft', created: '10 Dec 2026', edited: '14 Dec 2026', views: 0, where: ['Footer', 'Plans'], hist: [['14 Dec', 'Legal review comments added']],
    body: '## Refund and Cancellation\nYou can cancel auto-pay any time from Billing. Your plan stays active until the end of the period you paid for.\n\n## Refunds\nYearly plans cancelled within 7 days of purchase are refunded in full, minus tokens used.' },
  { id: 'about', t: 'About CII AI', slug: 'about', meta: 'What CII AI is and where its answers come from', st: 'Live', created: '20 Jun 2026', edited: '9 Dec 2026', views: 4980, where: ['Footer', 'Home'], hist: [['9 Dec', 'Added data sources list'], ['20 Jun', 'First published']],
    body: '## About CII AI\nCII AI is the business assistant of the Confederation of Indian Industry. It answers from CII\'s knowledge, policy advocacy and events, and labels anything from the open web as unverified.' },
]

const ST: Record<St, { c: string; bg: string }> = { Live: { c: '#15803d', bg: '#ecfdf3' }, Draft: { c: '#b45309', bg: '#fff7e6' }, Hidden: { c: '#71717a', bg: '#f3f2ef' } }

function Md({ s }: { s: string }) {
  return (
    <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
      {s.split('\n').map((l, i) => l.startsWith('## ') ? <div key={i} style={{ fontWeight: 600, fontSize: i === 0 ? 20 : 15, margin: i ? '14px 0 4px' : '0 0 6px' }}>{l.slice(3)}</div>
        : l.startsWith('- ') ? <div key={i} style={{ paddingLeft: 14, position: 'relative' }}><span style={{ position: 'absolute', left: 2 }}>•</span>{l.slice(2)}</div>
          : l ? <p key={i} style={{ margin: '0 0 6px' }} dangerouslySetInnerHTML={{ __html: l.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') }} /> : null)}
    </div>
  )
}

export default function Pages() {
  const [list, setList] = useState(P0)
  const [q, setQ] = useState('')
  const [st, setSt] = useState<St | 'All'>('All')
  const [edit, setEdit] = useState<Pg | null>(null)
  const [view, setView] = useState<Pg | null>(null)
  const [del, setDel] = useState<Pg | null>(null)
  const [say, toast] = useToast()
  const shown = list.filter(p => (st === 'All' || p.st === st) && (!q || (p.t + p.slug + p.meta).toLowerCase().includes(q.toLowerCase())))
  const cols = 'minmax(0,1.5fr) minmax(0,1fr) 84px 110px 70px 84px'
  const blank: Pg = { id: 'p' + Date.now(), t: '', slug: '', meta: '', body: '## New page\n', st: 'Draft', created: 'Today', edited: 'Today', views: 0, where: ['Footer'], hist: [] }
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <Head k="Admin · Content" t="Web pages" d="Public legal and help pages: Terms, Privacy, FAQ and more. Write, preview, publish, and ask members to accept again when the terms change."
        right={<div style={{ display: 'flex', gap: 8 }}><button className="btn ghost sm" onClick={() => say(`Exported ${shown.length} pages`)}><Download size={14} /> Export</button><button className="btn primary sm" onClick={() => setEdit(blank)}><Plus size={14} /> Add web page</button></div>} />
      <motion.div variants={rise} className="adm-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 12 }}>
        <Kpi l="Pages" v={list.length} d="ciiai.cii.in/…" tone="var(--mute)" />
        <Kpi l="Live" v={list.filter(p => p.st === 'Live').length} d="Visible to everyone" />
        <Kpi l="Drafts and hidden" v={list.filter(p => p.st !== 'Live').length} d="Only admins see them" tone="var(--mute)" />
        <Kpi l="Views · 30 days" v={list.reduce((a, p) => a + p.views, 0)} d="About CII AI is the most read" tone="var(--mute)" />
      </motion.div>
      <motion.div variants={rise} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <SearchBox v={q} set={setQ} ph="Search pages by title, slug or meta title" />
        <div className="seg">{(['All', 'Live', 'Draft', 'Hidden'] as const).map(s => <button key={s} className={st === s ? 'on' : ''} onClick={() => setSt(s)}>{st === s && <motion.span layoutId="pg-s" className="seg-pill" transition={spring} />}{s}</button>)}</div>
      </motion.div>
      <motion.div variants={rise}>
        <Table cols={[['Page', 'minmax(0,1.5fr)'], ['Shown in', 'minmax(0,1fr)'], ['Status', '84px'], ['Last edited', '110px'], ['Views', '70px'], ['', '84px']]}>
          <AnimatePresence initial={false}>
            {shown.map(p => (
              <Row key={p.id} cols={cols} onClick={() => setEdit(p)}>
                <span style={{ minWidth: 0 }}><span className="ell" style={{ display: 'block', fontWeight: 500 }}>{p.t}</span><span className="meta ell" style={{ display: 'block' }}>/{p.slug}</span></span>
                <span className="muted ell" style={{ fontSize: 12.5 }}>{p.where.join(' · ')}</span>
                <span><span className="chip" style={{ height: 22, fontSize: 11.5, background: ST[p.st].bg, color: ST[p.st].c }}>{p.st}</span></span>
                <span className="meta">{p.edited}</span>
                <span className="meta">{p.views.toLocaleString('en-IN')}</span>
                <span style={{ display: 'flex', gap: 10 }} onClick={e => e.stopPropagation()}>
                  <button aria-label="Preview" onClick={() => setView(p)}><Eye size={14} color="var(--mute)" /></button>
                  <button aria-label="Edit" onClick={() => setEdit(p)}><Pencil size={14} color="var(--mute)" /></button>
                  <button aria-label="Delete" onClick={() => setDel(p)}><Trash2 size={14} color="#d71f26" /></button>
                </span>
              </Row>
            ))}
          </AnimatePresence>
        </Table>
      </motion.div>

      <Drawer open={!!edit} onClose={() => setEdit(null)} w={900}>
        {edit && <Editor key={edit.id} p={edit} onSave={(p, note) => {
          setList(x => (x.some(y => y.id === p.id) ? x.map(y => (y.id === p.id ? p : y)) : [p, ...x])); setEdit(null); say(note)
        }} />}
      </Drawer>
      <Modal open={!!view} onClose={() => setView(null)} w={680}>
        {view && <div><div className="meta" style={{ marginBottom: 10 }}><Globe size={11} /> ciiai.cii.in/{view.slug}</div><Md s={view.body} /></div>}
      </Modal>
      <Modal open={!!del} onClose={() => setDel(null)} w={460}>
        {del && (
          <div>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fdecec', display: 'grid', placeItems: 'center', marginBottom: 12 }}><AlertTriangle size={18} color="#d71f26" /></div>
            <div className="h2" style={{ marginBottom: 6 }}>Delete “{del.t}”?</div>
            <div className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>
              /{del.slug} will show “page not found”{del.where.length ? `, and the link goes from ${del.where.join(', ')}` : ''}.
              {del.accept && <b style={{ color: '#d71f26' }}> Members accepted this page at sign-up. Keep a copy for your records; hiding it is safer.</b>}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn ghost sm" onClick={() => { setList(x => x.map(y => (y.id === del.id ? { ...y, st: 'Hidden' } : y))); setDel(null); say('Page hidden') }}>Hide instead</button>
              <button className="btn sm" style={{ background: '#d71f26', color: '#fff' }} onClick={() => { setList(x => x.filter(y => y.id !== del.id)); setDel(null); say('Page deleted') }}>Delete page</button>
            </div>
          </div>
        )}
      </Modal>
      {toast}
    </motion.div>
  )
}

function Editor({ p, onSave }: { p: Pg; onSave: (p: Pg, note: string) => void }) {
  const [t, setT] = useState(p.t)
  const [slug, setSlug] = useState(p.slug)
  const [meta, setMeta] = useState(p.meta)
  const [body, setBody] = useState(p.body)
  const [where, setWhere] = useState(p.where)
  const [reaccept, setReaccept] = useState(false)
  const autoSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const wrap = (pre: string, post = '') => setBody(b => b + (b.endsWith('\n') ? '' : '\n') + pre + 'text' + post)
  const changed = body !== p.body
  const save = (st: St) => onSave({ ...p, t, slug: slug || autoSlug(t), meta, body, where, st, edited: 'Today', hist: [['Today', st === 'Live' ? 'Published' : 'Saved as draft'], ...p.hist] },
    st === 'Live' ? (reaccept ? `Published. ${p.id === 'terms' ? '1,904' : '1,904'} members will be asked to accept the new version at their next visit.` : 'Published') : 'Saved as draft')
  return (
    <div>
      <div className="meta">{p.t ? 'Edit page' : 'New page'}</div>
      <div className="h2" style={{ margin: '4px 0 16px' }}>{t || 'Untitled page'}</div>
      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.2fr)', marginBottom: 12 }}>
        <Field l="Title"><input className="adm-in" value={t} onChange={e => { setT(e.target.value); if (!p.t) setSlug(autoSlug(e.target.value)) }} placeholder="e.g. Refund and Cancellation" /></Field>
        <Field l="Address"><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span className="meta">/</span><input className="adm-in" value={slug} onChange={e => setSlug(autoSlug(e.target.value))} /></div></Field>
        <Field l="Search title (meta)"><input className="adm-in" value={meta} maxLength={60} onChange={e => setMeta(e.target.value)} /></Field>
      </div>
      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
            {[[Heading2, 'Heading', () => wrap('## ')], [Bold, 'Bold', () => wrap('**', '**')], [List, 'List', () => wrap('- ')], [Link2, 'Link', () => wrap('[', '](https://)')]].map(([I, l, f]) => {
              const Ico = I as typeof Bold
              return <button key={l as string} className="icon-btn" aria-label={l as string} title={l as string} onClick={f as () => void} style={{ width: 30, height: 30 }}><Ico size={14} /></button>
            })}
            <span className="meta" style={{ marginLeft: 'auto', alignSelf: 'center' }}>## heading · **bold** · - list</span>
          </div>
          <textarea className="adm-in" value={body} onChange={e => setBody(e.target.value)} aria-label="Page text" style={{ flex: 1, minHeight: 340, padding: 12, fontSize: 13, lineHeight: 1.6, resize: 'vertical', fontFamily: 'ui-monospace, monospace' }} />
        </div>
        <div className="card" style={{ boxShadow: 'none', padding: 16, minHeight: 340, overflowY: 'auto', maxHeight: 420 }}>
          <div className="meta" style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><Eye size={11} /> Preview · ciiai.cii.in/{slug || autoSlug(t)} <ExternalLink size={10} /></div>
          <Md s={body} />
        </div>
      </div>
      <div className="adm-grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', marginTop: 12, alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>Show a link in</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Footer', 'Sign-up', 'Profile › Agreements', 'Plans', 'Home'].map(w => (
              <button key={w} className={'chip' + (where.includes(w) ? ' on' : '')} onClick={() => setWhere(x => (x.includes(w) ? x.filter(y => y !== w) : [...x, w]))}
                style={{ height: 26, background: where.includes(w) ? '#eef3fc' : undefined, color: where.includes(w) ? '#0b3d91' : undefined, borderColor: where.includes(w) ? '#cfdcf5' : undefined }}>{w}</button>
            ))}
          </div>
          {p.hist.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div className="meta" style={{ marginBottom: 4 }}><History size={11} /> History</div>
              {p.hist.slice(0, 3).map(([d, n]) => <div key={d + n} style={{ fontSize: 12.5, padding: '3px 0' }}><span className="meta" style={{ width: 54, display: 'inline-block' }}>{d}</span>{n}</div>)}
            </div>
          )}
        </div>
        <div>
          {p.accept && changed && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 12, borderRadius: 12, background: '#fff7e6', marginBottom: 10 }}>
              <div style={{ flex: 1, fontSize: 12.5 }}><b>Members accepted this page.</b> Ask them to accept the new version at their next visit?</div>
              <Toggle on={reaccept} onChange={setReaccept} label="Ask members to accept again" />
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn ghost sm" disabled={!t} onClick={() => save('Draft')}>Save draft</button>
            <button className="btn primary sm" disabled={!t} onClick={() => save('Live')}>Publish</button>
          </div>
        </div>
      </div>
    </div>
  )
}
