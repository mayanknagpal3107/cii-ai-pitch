import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Lock, RotateCcw, Check, X, Sparkles, Bookmark, Brain, MessageSquareQuote, ShieldCheck, Ban, ToggleRight, RefreshCcw, ArrowUp, Building2, CalendarDays, FileText, Globe2, Smartphone, AlertTriangle, Puzzle, Keyboard, MousePointer2 } from 'lucide-react'
import Orb from '../ui/Orb'
import { spring, ease, rise, stagger, Planned } from '../ui/kit'
import type { Route } from '../App'

type Scene = 'tender' | 'event' | 'prefs' | 'page' | 'anywhere'
const SCENES: { id: Scene; t: string; d: string; I: typeof Lock }[] = [
  { id: 'tender', t: 'Fill a government tender', d: 'Open any tender portal. One click fills the firm details you gave CII during onboarding: name, address, sector and certificates. Tax IDs, turnover and bank details are never read or filled, and nothing is submitted for you.', I: Building2 },
  { id: 'event', t: 'Register for an event', d: 'Any event form, any site. CII fills it with your work details, adds it to your calendar, and tells you who on the guest list is worth meeting.', I: CalendarDays },
  { id: 'prefs', t: 'Remember how you like it', d: 'Change a filled field once, and CII asks whether to remember it. Your rules are saved and used on every site from then on.', I: ToggleRight },
  { id: 'page', t: 'Save a page, or get CII’s view', d: 'Reading a circular or a news story? Save it to your CII memory so CII tracks it, or ask what CII thinks and what it means for your company.', I: MessageSquareQuote },
  { id: 'anywhere', t: 'Ask CII on any page', d: 'Select any text and press Ask CII, or use the shortcut. Answers use your profile, so a buyer’s requirement becomes “you have this, you don’t have that”.', I: Sparkles },
]
const URLS: Record<Scene, [string, string, string]> = {
  tender: ['tenderportal.example.in', '/bid/2026_PWD_48213', 'e-Tender · Bid form'],
  event: ['expopass.example.com', '/register/auto-components-2027', 'Register · Auto Components Expo'],
  prefs: ['tenderportal.example.in', '/bid/2026_PWD_48213', 'e-Tender · Bid form'],
  page: ['tradewatch.example.in', '/circulars/alloy-steel-bar-norms', 'Circular: alloy steel bar norms'],
  anywhere: ['buyer-portal.example.de', '/rfq/FL-2027-114', 'RFQ · Forged flanges'],
}

/* ---------- small pieces ---------- */
const Mark = ({ size = 18 }: { size?: number }) => (
  <span style={{ width: size, height: size, borderRadius: size * 0.28, background: 'radial-gradient(120% 120% at 20% 10%, #2856c9 0, #0b3d91 50%, #d71f26 120%)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: size * 0.36, fontWeight: 700, fontStyle: 'italic', letterSpacing: '-0.02em', flex: 'none' }}>CII</span>
)

type Field = { l: string; v: string; lock?: boolean; wide?: boolean; warn?: string }
function Fields({ fields, n, hot, override }: { fields: Field[]; n: number; hot?: number; override?: Record<number, string> }) {
  return (
    <div className="ext-fields">
      {fields.map((f, i) => {
        const on = i < n && !f.lock
        const v = override?.[i] ?? f.v
        return (
          <label key={f.l} className={'ext-field' + (f.wide ? ' wide' : '')}>
            <span className="ext-label">{f.l}{f.lock && <Lock size={10} />}</span>
            <span className={'ext-input' + (on ? ' filled' : '') + (hot === i ? ' hot' : '') + (f.lock ? ' locked' : '')}>
              <AnimatePresence mode="wait" initial={false}>
                {f.lock ? <span key="l" style={{ color: '#a1a1aa' }}>Never filled by CII · you type this</span>
                  : on ? <motion.span key={'v' + v} initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.25 }}>{v}</motion.span>
                    : <span key="e" />}
              </AnimatePresence>
              {on && f.warn && <AlertTriangle size={12} color="var(--amber)" style={{ marginLeft: 'auto', flex: 'none' }} />}
            </span>
          </label>
        )
      })}
    </div>
  )
}

/* ---------- fictional sites ---------- */
const TENDER: Field[] = [
  { l: 'Name of bidder firm', v: 'Gupta Precision Forgings Pvt Ltd', wide: true },
  { l: 'PAN', v: '', lock: true },
  { l: 'GSTIN', v: '', lock: true },
  { l: 'Udyam registration no.', v: '', lock: true },
  { l: 'Year of establishment', v: '1998' },
  { l: 'Registered office address', v: 'Plot 42, Sector 24, Faridabad, Haryana 121005', wide: true },
  { l: 'Average annual turnover (3 years)', v: '', lock: true },
  { l: 'MSE status (EMD exemption)', v: 'Small enterprise · exempt' },
  { l: 'Certificates', v: 'ISO 9001:2015 · IATF 16949' },
  { l: 'Authorised signatory', v: 'Rakesh Gupta, Managing Director' },
  { l: 'Bank account for EMD refund', v: '', lock: true, wide: true },
]
function TenderSite({ n, hot, override }: { n: number; hot?: number; override?: Record<number, string> }) {
  return (
    <div className="ext-site" style={{ background: '#f4f5f7' }}>
      <div style={{ background: '#1f3a5f', color: '#fff', padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 28, height: 28, borderRadius: 14, background: 'rgba(255,255,255,.15)', display: 'grid', placeItems: 'center' }}><Building2 size={15} /></span>
        <div style={{ lineHeight: 1.2 }}><div style={{ fontWeight: 600, fontSize: 13.5 }}>Unified e-Tender Portal</div><div style={{ fontSize: 10.5, opacity: 0.7 }}>Public Works Department · sample site</div></div>
        <span style={{ marginLeft: 'auto', fontSize: 11, opacity: 0.8 }}>Bidder login: GPF-0021</span>
      </div>
      <div style={{ padding: '16px 22px' }}>
        <div style={{ fontSize: 11, color: '#6b7280' }}>Home › Active tenders › 2026_PWD_48213</div>
        <div style={{ fontWeight: 600, fontSize: 16, margin: '4px 0 2px', color: '#111827' }}>Supply of forged steel bridge bearings, Package 4</div>
        <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 14 }}>Est. value ₹1.8 crore · EMD ₹3.6 lakh · Closes 18 Dec 2026, 15:00</div>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 12, color: '#1f3a5f' }}>Step 2 of 4 · Bidder details</div>
          <Fields fields={TENDER} n={n} hot={hot} override={override} />
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}><span className="ext-sitebtn ghost">Save draft</span><span className="ext-sitebtn">Next: Technical bid</span></div>
        </div>
      </div>
    </div>
  )
}

const EVENT: Field[] = [
  { l: 'Full name', v: 'Rakesh Gupta' },
  { l: 'Designation', v: 'Managing Director' },
  { l: 'Company', v: 'Gupta Precision Forgings' },
  { l: 'Work email', v: 'rakesh@guptaprecision.in' },
  { l: 'Mobile', v: '+91 98••• ••410' },
  { l: 'Industry', v: 'Auto components · Forging' },
  { l: 'Products you make', v: 'Forged flanges, bridge bearings, auto parts', wide: true },
  { l: 'Who do you want to meet?', v: 'Tier-1 buyers of forged parts, EU importers', wide: true },
  { l: 'Name on badge', v: 'Rakesh Gupta · GPF' },
  { l: 'Dietary preference', v: 'Vegetarian' },
]
function EventSite({ n }: { n: number }) {
  return (
    <div className="ext-site" style={{ background: '#fff' }}>
      <div style={{ background: 'linear-gradient(120deg,#111827,#374151 60%,#9a3412)', color: '#fff', padding: '22px 22px 18px' }}>
        <div style={{ fontSize: 10.5, letterSpacing: '.12em', opacity: 0.7 }}>EXPOPASS · SAMPLE EVENT SITE</div>
        <div style={{ fontWeight: 700, fontSize: 20, marginTop: 6, letterSpacing: '-0.01em' }}>Auto Components Expo 2027</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>12 to 14 February 2027 · Greater Noida · 400 exhibitors</div>
      </div>
      <div style={{ padding: '16px 22px' }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Visitor registration</div>
        <Fields fields={EVENT} n={n} />
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}><span className="ext-sitebtn" style={{ background: '#9a3412' }}>Register</span></div>
      </div>
    </div>
  )
}

function ArticleSite() {
  return (
    <div className="ext-site" style={{ background: '#fff' }}>
      <div style={{ borderBottom: '1px solid #e5e7eb', padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: 'var(--serif)', fontWeight: 700, fontSize: 18 }}>TradeWatch</span><span style={{ fontSize: 10.5, color: '#6b7280' }}>sample news site</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#6b7280' }}>Circulars · Steel · Imports</span>
      </div>
      <article style={{ padding: '20px 28px', maxWidth: 560 }}>
        <div style={{ fontSize: 11, color: '#9a3412', fontWeight: 600, letterSpacing: '.04em' }}>CIRCULAR · 14 DEC 2026</div>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 24, lineHeight: 1.2, margin: '6px 0 10px', fontWeight: 600 }}>Revised quality norms for imported alloy steel bars to take effect from 1 April 2027</h3>
        <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 14 }}>4 min read · Sample article for illustration</div>
        {['Imported alloy steel bars and rods will need certification against the revised standard before clearance, under a notification issued this week.',
          'Importers will have to register each overseas mill. Industry bodies had asked for a longer transition for small users who rely on imported grades.',
          'Consignments shipped before 31 March 2027 will be cleared under the current rules.'].map(p => (
          <p key={p} style={{ fontFamily: 'var(--serif)', fontSize: 15, lineHeight: 1.6, color: '#1f2937', margin: '0 0 12px' }}>{p}</p>
        ))}
      </article>
    </div>
  )
}

function RfqSite({ sel }: { sel: boolean }) {
  return (
    <div className="ext-site" style={{ background: '#fafafa' }}>
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 22, height: 22, borderRadius: 4, background: '#0f172a' }} /><span style={{ fontWeight: 600, fontSize: 13.5 }}>Buyer portal</span><span style={{ fontSize: 10.5, color: '#6b7280' }}>sample supplier site</span>
      </div>
      <div style={{ padding: '18px 22px' }}>
        <div style={{ fontSize: 11, color: '#6b7280' }}>RFQ FL-2027-114 · Open until 9 Jan 2027</div>
        <div style={{ fontWeight: 600, fontSize: 17, margin: '4px 0 12px' }}>Forged flanges DN 50 to DN 150, 4,800 pieces a year</div>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.65, color: '#1f2937' }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Supplier requirements</div>
          <div>1. Material: C22.8 or equivalent, test certificates 3.1 per EN 10204.</div>
          <div>2. <span className={sel ? 'ext-sel on' : 'ext-sel'}>Supplier must hold IATF 16949 and report a product carbon footprint (PCF) for each part.</span></div>
          <div>3. Delivery: DAP Stuttgart, monthly call-offs.</div>
          <div>4. Payment: 60 days from delivery.</div>
        </div>
      </div>
    </div>
  )
}

/* ---------- the side panel ---------- */
function Panel({ children, ctx }: { children: React.ReactNode; ctx: React.ReactNode }) {
  return (
    <motion.aside className="ext-panel" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.35, ease }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderBottom: '1px solid var(--line-2)' }}>
        <Mark size={22} /><span style={{ fontWeight: 500, fontSize: 13.5 }}>CII AI</span>
        <span className="meta" style={{ fontSize: 10, marginLeft: 'auto' }}>Rakesh · GPF</span>
      </div>
      <div style={{ padding: '10px 14px', background: 'var(--side)', fontSize: 11.5, color: 'var(--ink-2)', lineHeight: 1.4 }}>{ctx}</div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>
      <div style={{ padding: 10, borderTop: '1px solid var(--line-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, borderRadius: 19, background: 'var(--sunk)', padding: '0 6px 0 10px' }}>
          <Sparkles size={13} color="var(--cii)" /><span style={{ flex: 1, fontSize: 12, color: 'var(--mute)' }}>Ask CII about this page…</span>
          <span style={{ width: 26, height: 26, borderRadius: 13, background: 'var(--cii)', color: '#fff', display: 'grid', placeItems: 'center' }}><ArrowUp size={13} /></span>
        </div>
      </div>
    </motion.aside>
  )
}
const Row = ({ I, c, children }: { I: typeof Check; c: string; children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: 8, fontSize: 12, lineHeight: 1.4 }}><I size={13} color={c} style={{ flex: 'none', marginTop: 2 }} /><span>{children}</span></div>
)
const Card = ({ children, tone }: { children: React.ReactNode; tone?: string }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 12, background: tone || '#fff', display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</motion.div>
)

/** Ticks a counter from 0 to `to`, starting when `go` turns true. */
function useFill(go: boolean, to: number, ms = 170) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!go) { setN(0); return }
    let k = 0
    const id = setInterval(() => { k += 1; setN(k); if (k >= to) clearInterval(id) }, ms)
    return () => clearInterval(id)
  }, [go, to, ms])
  return n
}

function TenderScene() {
  const [go, setGo] = useState(false)
  const n = useFill(go, TENDER.length)
  const done = n >= TENDER.length
  return (
    <>
      <TenderSite n={n} hot={go && !done ? n - 1 : undefined} />
      <Panel ctx={<><b style={{ fontWeight: 500 }}>Tender 2026_PWD_48213</b> · forged bridge bearings. 91% match with what you make.</>}>
        {!go && <Card>
          <div style={{ fontSize: 13, fontWeight: 500 }}>I can fill 10 of 11 fields from your CII profile.</div>
          <Row I={ShieldCheck} c="var(--green)">You are a registered small enterprise, so the ₹3.6 lakh EMD is waived.</Row>
          <button className="btn primary sm" onClick={() => setGo(true)} style={{ alignSelf: 'flex-start' }}><Sparkles size={13} /> Fill from my profile</button>
        </Card>}
        {go && !done && <Card><div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5 }}><Orb size={24} mood="thinking" particles={220} /><span className="shimmer">Filling {Math.min(n, 10)} of 10…</span></div></Card>}
        {done && <>
          <Card>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Filled 6 fields from your CII profile. Check them, then it’s yours to submit.</div>
            <Row I={Check} c="var(--green)">Firm, address, MSE status and certificates from your CII profile</Row>
            <Row I={Lock} c="var(--mute)">PAN, GSTIN, Udyam, turnover and bank details are never read or filled. You type them.</Row>
          </Card>
          <Card tone="#f6f9ff">
            <div className="meta" style={{ fontSize: 10 }}>Next step · Technical bid</div>
            <div style={{ fontSize: 12.5 }}>Three documents are still missing. I saved a checklist to your Tenders advisor.</div>
          </Card>
          <div className="meta" style={{ fontSize: 10, textAlign: 'center' }}>CII never presses Submit for you</div>
        </>}
      </Panel>
    </>
  )
}

function EventScene() {
  const [go, setGo] = useState(false)
  const n = useFill(go, EVENT.length, 150)
  const done = n >= EVENT.length
  return (
    <>
      <EventSite n={n} />
      <Panel ctx={<><b style={{ fontWeight: 500 }}>Auto Components Expo 2027</b> · 12 to 14 Feb. 2 buyers on your list are exhibiting.</>}>
        {!go && <Card>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Register with your work details?</div>
          <Row I={Check} c="var(--green)">Uses your work email, not your personal one</Row>
          <button className="btn primary sm" onClick={() => setGo(true)} style={{ alignSelf: 'flex-start' }}><Sparkles size={13} /> Fill registration</button>
        </Card>}
        {go && !done && <Card><div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5 }}><Orb size={24} mood="thinking" particles={220} /><span className="shimmer">Filling {n} of {EVENT.length}…</span></div></Card>}
        {done && <>
          <Card>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Done. Press Register when you’re ready.</div>
            <Row I={CalendarDays} c="var(--cii)">Added 12 Feb to your calendar and the CII Events app</Row>
          </Card>
          <Card tone="#f6f9ff">
            <div className="meta" style={{ fontSize: 10 }}>Worth meeting</div>
            {[['Hall 3 · B12', 'Tier-1 buyer of forged flanges, Pune'], ['Hall 5 · C04', 'EU importer, asked for CBAM data last month']].map(([s, t]) => (
              <div key={s} style={{ display: 'flex', gap: 8, fontSize: 12 }}><span className="meta" style={{ fontSize: 10, width: 70, flex: 'none', paddingTop: 1 }}>{s}</span><span>{t}</span></div>
            ))}
            <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }}>Ask Network to set up meetings</button>
          </Card>
        </>}
      </Panel>
    </>
  )
}

const NEW_ADDR = 'Plant 2, Sector 59, Faridabad, Haryana 121004'
function PrefsScene() {
  const [typed, setTyped] = useState(0)
  const [choice, setChoice] = useState<'' | 'once' | 'always'>('')
  useEffect(() => {
    let k = 0, id = 0
    const start = setTimeout(() => { id = window.setInterval(() => { k += 2; setTyped(Math.min(k, NEW_ADDR.length)); if (k >= NEW_ADDR.length) clearInterval(id) }, 35) }, 900)
    return () => { clearTimeout(start); clearInterval(id) }
  }, [])
  const edited = typed >= NEW_ADDR.length
  const [prefs, setPrefs] = useState({ sign: true, ask: true, bank: true })
  const rules: [keyof typeof prefs, string, string][] = [
    ['sign', 'Signatory on bids', 'Rakesh Gupta, Managing Director'],
    ['ask', 'Ask before filling payment or signature pages', 'On every site'],
    ['bank', 'Never fill bank details, passwords or OTPs', 'Always on, can’t be changed'],
  ]
  return (
    <>
      <TenderSite n={TENDER.length} hot={typed && !edited ? 5 : undefined} override={typed ? { 5: NEW_ADDR.slice(0, typed) } : undefined} />
      <Panel ctx={<>Your form rules · used on every site where CII fills a form</>}>
        <AnimatePresence mode="wait">
          {edited && !choice && <motion.div key="ask" exit={{ opacity: 0, y: -6 }}><Card tone="#fffbeb">
            <div style={{ fontSize: 13, fontWeight: 500 }}>You changed the address to Plant 2.</div>
            <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>Use Plant 2 on tender sites from now on?</div>
            <div style={{ display: 'flex', gap: 6 }}><button className="btn primary sm" onClick={() => setChoice('always')}>Always on tenders</button><button className="btn ghost sm" onClick={() => setChoice('once')}>Just this once</button></div>
          </Card></motion.div>}
          {choice && <motion.div key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}><Card tone="var(--green-bg)">
            <Row I={Check} c="var(--green)">{choice === 'always' ? 'Saved. Tender forms will use Plant 2. Event forms keep the head office.' : 'Fine. Only this form uses Plant 2.'}</Row>
          </Card></motion.div>}
          {!edited && <motion.div key="wait" exit={{ opacity: 0 }}><Card><div style={{ fontSize: 12, color: 'var(--mute)', display: 'flex', gap: 8, alignItems: 'center' }}><MousePointer2 size={13} /> Watching for your edits on this form…</div></Card></motion.div>}
        </AnimatePresence>
        <div className="meta" style={{ fontSize: 10, marginTop: 4 }}>Your rules</div>
        <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
          <AnimatePresence initial={false}>{choice === 'always' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} transition={{ duration: 0.35, ease }} style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '9px 12px', background: '#f6f9ff' }}>
                <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 500 }}>Address on tender sites <span className="chip blue" style={{ height: 16, fontSize: 9.5, padding: '0 5px' }}>New</span></div><div style={{ fontSize: 11, color: 'var(--mute)' }}>Plant 2, Sector 59</div></div>
                <Mini on set={() => {}} />
              </div>
            </motion.div>
          )}</AnimatePresence>
          {rules.map(([k, t, d]) => (
            <div key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '9px 12px', borderTop: '1px solid var(--line-2)' }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 500 }}>{t}</div><div style={{ fontSize: 11, color: 'var(--mute)' }}>{d}</div></div>
              <Mini on={prefs[k]} set={k === 'bank' ? () => {} : v => setPrefs(p => ({ ...p, [k]: v }))} />
            </div>
          ))}
        </div>
        <div className="meta" style={{ fontSize: 10 }}>Same rules in the app, WhatsApp and the web</div>
      </Panel>
    </>
  )
}
function Mini({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on} style={{ width: 32, height: 19, borderRadius: 10, background: on ? 'var(--green)' : '#d4d4d8', position: 'relative', flex: 'none', transition: 'background .2s' }}>
      <motion.span layout transition={spring} style={{ position: 'absolute', top: 2, left: on ? 15 : 2, width: 15, height: 15, borderRadius: 8, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} />
    </button>
  )
}

const VIEW = [
  'CII view: good for quality, tight on timing for small users.',
  'What it means for you: about 30% of your alloy bar comes through an importer. Expect 4 to 6 weeks of delay after April.',
  'What to do: ask your importer whether their mill is registered, and keep 8 weeks of stock from March.',
]
function PageScene() {
  const [saved, setSaved] = useState(false)
  const [view, setView] = useState<'no' | 'thinking' | number>('no')
  useEffect(() => {
    if (view !== 'thinking') return
    const t = setTimeout(() => setView(0), 1600); return () => clearTimeout(t)
  }, [view])
  useEffect(() => {
    if (typeof view !== 'number' || view >= VIEW.length) return
    const t = setTimeout(() => setView(view + 1), 700); return () => clearTimeout(t)
  }, [view])
  return (
    <>
      <ArticleSite />
      <Panel ctx={<><b style={{ fontWeight: 500 }}>Circular · alloy steel bars</b> · touches your inputs (HS 7228) and supplier costs.</>}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button className={'ext-act' + (saved ? ' on' : '')} onClick={() => setSaved(true)}>{saved ? <Check size={15} /> : <Bookmark size={15} />}<span>{saved ? 'Saved to memory' : 'Save to my CII memory'}</span></button>
          <button className={'ext-act' + (view !== 'no' ? ' on' : '')} onClick={() => view === 'no' && setView('thinking')}><MessageSquareQuote size={15} /><span>What does CII think?</span></button>
        </div>
        <AnimatePresence>{saved && (
          <Card tone="#f6f9ff">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Brain size={15} color="var(--cii)" /><span style={{ fontSize: 12.5, fontWeight: 500 }}>Added to your CII brain</span></div>
            <Row I={Check} c="var(--green)">Linked to <b style={{ fontWeight: 500 }}>Steel prices</b> and <b style={{ fontWeight: 500 }}>HS 7228</b></Row>
            <Row I={RefreshCcw} c="var(--cii)">I’ll tell you if the date or scope changes</Row>
          </Card>
        )}</AnimatePresence>
        {view === 'thinking' && <Card><div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5 }}><Orb size={24} mood="thinking" particles={220} /><span className="shimmer">Reading the page and CII policy notes…</span></div></Card>}
        {typeof view === 'number' && (
          <Card>
            {VIEW.slice(0, view + 1).map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} style={{ fontSize: 12.5, lineHeight: 1.45, fontWeight: i === 0 ? 500 : 400 }}>{p}</motion.div>
            ))}
            {view >= VIEW.length - 1 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <span className="chip blue" style={{ height: 20, fontSize: 10 }}>1 Policy Advocacy</span><span className="chip line" style={{ height: 20, fontSize: 10 }}>2 This page</span><span className="chip line" style={{ height: 20, fontSize: 10 }}>3 Your suppliers</span>
            </motion.div>}
          </Card>
        )}
        <div className="meta" style={{ fontSize: 10, textAlign: 'center' }}>Sample page and view, for illustration</div>
      </Panel>
    </>
  )
}

function AnywhereScene() {
  const [sel, setSel] = useState(false)
  const [ans, setAns] = useState<'no' | 'thinking' | 'done'>('no')
  useEffect(() => { const t = setTimeout(() => setSel(true), 800); return () => clearTimeout(t) }, [])
  useEffect(() => { if (ans !== 'thinking') return; const t = setTimeout(() => setAns('done'), 1300); return () => clearTimeout(t) }, [ans])
  return (
    <>
      <div style={{ position: 'relative', flex: 1, display: 'flex', minWidth: 0 }}>
        <RfqSite sel={sel} />
        <AnimatePresence>{sel && ans === 'no' && (
          <motion.button initial={{ opacity: 0, y: 6, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring}
            onClick={() => setAns('thinking')} className="ext-pill" style={{ position: 'absolute', left: 120, top: 300 }}>
            <Mark size={16} /> Ask CII <span className="kbd" style={{ background: 'rgba(255,255,255,.15)', color: '#fff', borderColor: 'transparent' }}>Ctrl ⇧ Space</span>
          </motion.button>
        )}</AnimatePresence>
        <AnimatePresence>{ans !== 'no' && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={spring}
            className="ext-pop" style={{ position: 'absolute', left: 40, top: 300 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Orb size={24} mood={ans === 'done' ? 'happy' : 'thinking'} particles={220} />
              <span style={{ fontSize: 12, fontWeight: 500 }}>CII AI</span>
              <button aria-label="Close" onClick={() => setAns('no')} style={{ marginLeft: 'auto', color: 'var(--mute)' }}><X size={14} /></button>
            </div>
            {ans === 'thinking' ? <div className="shimmer" style={{ fontSize: 12.5, marginTop: 8 }}>Checking your CII profile and CII CBAM notes…</div> : (
              <motion.div initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Row I={Check} c="var(--green)"><b style={{ fontWeight: 500 }}>IATF 16949:</b> you have it, valid until Aug 2027.</Row>
                <Row I={AlertTriangle} c="var(--amber)"><b style={{ fontWeight: 500 }}>Carbon footprint per part:</b> not yet. Your emissions tracking gives this in 6 to 8 weeks.</Row>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}><button className="btn primary sm">Draft my reply</button><button className="btn ghost sm">Save RFQ</button></div>
              </motion.div>
            )}
          </motion.div>
        )}</AnimatePresence>
      </div>
      <div className="ext-shortcut">
        <Keyboard size={14} /> <span>Select text and press <b style={{ fontWeight: 500 }}>Ask CII</b>, or <span className="kbd">Ctrl</span> <span className="kbd">⇧</span> <span className="kbd">Space</span> on any page</span>
      </div>
    </>
  )
}

/* ---------- a generic browser window ---------- */
function Browser({ scene, k }: { scene: Scene; k: number }) {
  const [host, path, title] = URLS[scene]
  return (
    <div className="ext-browser">
      <div className="ext-chrome">
        <span style={{ display: 'flex', gap: 6 }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 10, height: 10, borderRadius: 5, background: '#d4d4d8' }} />)}</span>
        <span className="ext-tab"><span style={{ width: 12, height: 12, borderRadius: 3, background: '#cbd5e1' }} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span><X size={11} color="#a1a1aa" /></span>
      </div>
      <div className="ext-bar">
        <span className="ext-url"><Lock size={11} color="#71717a" /><span style={{ color: 'var(--ink)' }}>{host}</span><span style={{ color: '#a1a1aa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{path}</span></span>
        <span className="ext-tool" title="CII extension"><Mark size={20} /><span className="ext-tool-dot" /></span>
        <Puzzle size={15} color="#71717a" />
      </div>
      <div className="ext-body" key={scene + k}>
        {scene === 'tender' && <TenderScene />}
        {scene === 'event' && <EventScene />}
        {scene === 'prefs' && <PrefsScene />}
        {scene === 'page' && <PageScene />}
        {scene === 'anywhere' && <AnywhereScene />}
      </div>
    </div>
  )
}

/** Separate screen: the CII Chrome extension, shown on fictional sites. */
export default function Extension({ go }: { go: (r: Route) => void }) {
  const [scene, setScene] = useState<Scene>('tender')
  const [k, setK] = useState(0)
  const top = useRef<HTMLDivElement>(null)
  const pick = (s: Scene) => { setScene(s); setK(v => v + 1) }
  return (
    <div ref={top} className="mb-page">
      <header className="mb-top">
        <button className="btn ghost sm" onClick={() => go('today')} style={{ gap: 6 }}><ArrowLeft size={14} /> Back to app</button>
        <span className="brand" style={{ marginLeft: 6 }}><span className="brand-mark">CII</span><span className="brand-name">AI</span></span>
        <span className="meta ext-hide-sm" style={{ marginLeft: 4 }}>· Chrome extension (experimental)</span>
        <button className="btn ghost sm" style={{ marginLeft: 'auto', gap: 6 }} onClick={() => go('mobile')}><Smartphone size={14} /> <span className="ext-hide-sm">Mobile and chat apps</span><span className="ext-show-sm">Mobile</span></button>
      </header>

      <motion.section className="mb-hero" variants={stagger} initial="hidden" animate="show" style={{ paddingBottom: 28 }}>
        <motion.div variants={rise} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><span className="meta" style={{ color: 'var(--cii)' }}>CII AI · in your browser</span><span className="chip line" style={{ height: 24, fontSize: 12, color: 'var(--amber)', borderColor: '#f3d9a8', background: 'var(--amber-bg)' }}>(Experimental feature, depends upon feasibility)</span><Planned q="Q3" style={{ height: 24, fontSize: 12 }} /></motion.div>
        <motion.h1 variants={rise} className="h1" style={{ fontSize: 56, marginTop: 14, maxWidth: 900 }}>Every form already filled. <span className="gtext">Every page, explained for your company.</span></motion.h1>
        <motion.p variants={rise} className="sub" style={{ fontSize: 18, maxWidth: 680, lineHeight: 1.5 }}>The CII extension knows your company profile. It fills tender and event forms, remembers how you like them filled, saves any page to your CII memory, and tells you what CII thinks of it. Ask CII is one shortcut away, on every site.</motion.p>
        <motion.div variants={rise} style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn primary" style={{ gap: 8 }}><Puzzle size={15} /> Add to Chrome</button>
          <span className="muted" style={{ fontSize: 13 }}>Also Edge and Brave · same sign-in as the app</span>
        </motion.div>
      </motion.section>

      <section className="mb-sec" style={{ paddingTop: 12 }}>
        <div className="mb-wrap">
          <div className="ext-demo">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {SCENES.map((s, i) => {
                const on = scene === s.id
                return (
                  <button key={s.id} onClick={() => pick(s.id)} className={'mb-step' + (on ? ' on' : '')}>
                    <span className="mb-num">{String(i + 1).padStart(2, '0')}</span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 15, fontFamily: 'var(--display)' }}>{s.t}</span>
                      <AnimatePresence initial={false}>
                        {on && <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} style={{ display: 'block', overflow: 'hidden', color: 'var(--mute)', fontSize: 13, lineHeight: 1.5 }}><span style={{ display: 'block', paddingTop: 4 }}>{s.d}</span></motion.span>}
                      </AnimatePresence>
                    </span>
                  </button>
                )
              })}
              <button className="btn ghost sm" onClick={() => pick(scene)} style={{ alignSelf: 'flex-start', marginTop: 6, gap: 6 }}><RotateCcw size={13} /> Replay</button>
            </div>
            <Browser scene={scene} k={k} />
          </div>
        </div>
      </section>

      <section className="mb-sec alt">
        <div className="mb-wrap">
          <div style={{ maxWidth: 640, marginBottom: 28 }}>
            <div className="meta" style={{ marginBottom: 10, color: 'var(--cii)' }}>You stay in charge</div>
            <h2 className="h1" style={{ fontSize: 34 }}>It helps on the page. It never acts behind your back.</h2>
          </div>
          <div className="ext-trust">
            {[
              [Ban, 'Never submits', 'CII fills and explains. You press Submit, Register or Pay.'],
              [Lock, 'Never touches money', 'Bank details, passwords and OTPs are never read or filled.'],
              [Globe2, 'Only the page you ask about', 'Turn it off for any site. It reads a page only when you open it.'],
              [FileText, 'One memory, yours', 'What you save shows up in the app, WhatsApp and the web. Export or delete it any time.'],
            ].map(([I, t, d], i) => {
              const Ic = I as typeof Lock
              return (
                <motion.div key={t as string} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5, ease }} className="card" style={{ padding: 18, boxShadow: 'none' }}>
                  <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', marginBottom: 12 }}><Ic size={16} /></span>
                  <div style={{ fontWeight: 500 }}>{t as string}</div>
                  <div className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{d as string}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <footer style={{ padding: '40px 32px 60px', textAlign: 'center' }} className="meta">Chrome extension: experimental feature, depends upon feasibility, on the roadmap for Q3 2027 · All sites shown are fictional mockups · Sample data for Gupta Precision Forgings (fictional)</footer>
    </div>
  )
}
