import { AnimatePresence, motion } from 'motion/react'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowLeft, Check, Mail, Pencil, CircleDashed, UserX, RotateCcw, SearchX, Phone, ShieldCheck, Lock, Globe, Building2, BadgeCheck, Loader2, Sparkles, MessageSquareText } from 'lucide-react'
import { ease, spring } from '../ui/kit'
import FlowBar from '../ui/FlowBar'
import Orb from '../ui/Orb'
import type { Route } from '../App'

/* Pitch prototype: OAuth, OTP and enrichment are simulated with a fictional member.
   Production path: Google Identity Services + Sign In with LinkedIn (OpenID Connect) return name, email and photo;
   an Apollo-style people API (matched on work email) adds designation and company; an organisation API on the
   email domain adds about, industry and size. Keys live server-side only. */

type Method = 'google' | 'linkedin' | 'email' | 'phone'
export type AuthSession = { method: Method; mode: 'login' | 'signup'; photo: string; name: string; email: string; confirmed?: boolean }

const PHOTO = 'img/rakesh.jpg'
const P = {
  name: 'Rakesh Gupta', email: 'rakesh@guptaprecision.in', phone: '+91 98110 48213',
  title: 'Managing Director', seniority: 'Owner / Founder', dept: 'Management', location: 'Faridabad, Haryana',
  linkedin: 'linkedin.com/in/rakesh-gupta-gpf', exp: '24 years in forging', mobile: '+91 98••• ••213',
}
const DOMAIN = 'guptaprecision.in'
const CO = {
  name: 'Gupta Precision Forgings Pvt Ltd',
  about: 'Closed-die forgings, flanges and machined auto components for tier-1 suppliers in India and Europe. One IATF 16949 plant in Sector 24, Faridabad.',
  industry: 'Auto components · Forging', founded: '1998', size: '120–150 employees', revenue: '₹30–40 Cr (est.)',
  hq: 'Sector 24, Faridabad', certs: 'IATF 16949 · ISO 14001', signals: ['Exports to Germany and UAE', 'Hiring CNC operators', 'New press line, 2026'],
}

export const readAuth = (): AuthSession | null => {
  try { return JSON.parse(sessionStorage.getItem('cii-auth') || 'null') } catch { return null }
}

/* ---------------- brand marks ---------------- */
const GoogleG = ({ s = 18 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
  </svg>
)
const LinkedInMark = ({ s = 18 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden>
    <rect width="24" height="24" rx="4" fill="#0A66C2" />
    <path fill="#fff" d="M7.1 9.5H4.6V19h2.5V9.5zM5.9 5.2a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9zM19.4 13.7c0-2.6-1.4-4.4-3.8-4.4-1.2 0-2.1.6-2.5 1.3V9.5h-2.4V19h2.5v-4.7c0-1.3.3-2.5 1.8-2.5s1.6 1.4 1.6 2.6V19h2.5v-5.3z" />
  </svg>
)
const Brand = () => (
  <a href="../" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'inherit', textDecoration: 'none' }}>
    <span className="brand-mark">CII</span>
    <span className="brand-name">AI <span className="dot live" /></span>
  </a>
)

/* ---------------- entry ---------------- */
export default function Auth({ mode, go }: { mode: 'login' | 'signup'; go: (r: Route) => void }) {
  const [stage, setStage] = useState<'choose' | 'otp' | 'enrich'>('choose')
  const [method, setMethod] = useState<Method>('google')
  const [consent, setConsent] = useState<null | 'google' | 'linkedin'>(null)
  const [idTab, setIdTab] = useState<'email' | 'phone'>('email')
  const [ident, setIdent] = useState('')

  const startOAuth = (m: 'google' | 'linkedin') => { setMethod(m); setConsent(m) }
  const sendOtp = () => { setMethod(idTab); if (!ident) setIdent(idTab === 'email' ? P.email : P.phone); setStage('otp') }
  const finish = () => {
    const s: AuthSession = { method, mode, photo: PHOTO, name: P.name, email: P.email, confirmed: true }
    sessionStorage.setItem('cii-auth', JSON.stringify(s))
    go('welcome')
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg)' }}>
      <AnimatePresence mode="wait">
        {stage === 'enrich' ? (
          <motion.div key="enrich" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease }}>
            <Enrich method={method} mode={mode} onDone={finish} onBack={() => setStage('choose')} onBlank={() => { sessionStorage.removeItem('cii-auth'); go('welcome') }} />
          </motion.div>
        ) : (
          <motion.div key="choose" exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.3 }} className="auth-grid">
            <section style={{ display: 'flex', flexDirection: 'column', padding: '28px 40px', minHeight: '100vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Brand />
                <span className="meta">{mode === 'login' ? 'New to CII AI? ' : 'Have an account? '}
                  <a href={mode === 'login' ? '#signup' : '#login'} style={{ color: 'var(--ink)', fontWeight: 500 }}>{mode === 'login' ? 'Sign up' : 'Log in'}</a>
                </span>
              </div>
              <div style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
                <div style={{ width: '100%', maxWidth: 380 }}>
                  <AnimatePresence mode="wait">
                    {stage === 'choose' ? (
                      <motion.div key="c" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
                        <Choose mode={mode} idTab={idTab} setIdTab={t => { setIdTab(t); setIdent('') }} ident={ident} setIdent={setIdent} onOAuth={startOAuth} onOtp={sendOtp} />
                      </motion.div>
                    ) : (
                      <motion.div key="o" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
                        <Otp kind={method === 'phone' ? 'phone' : 'email'} to={ident} onBack={() => setStage('choose')} onOk={() => setStage('enrich')} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="meta" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 11 }}>
                <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><Lock size={11} /> Data stored in India</span>
                <span>DPDP Act 2023 consent</span>
                <span>Terms · Privacy</span>
              </div>
            </section>
            <Showcase mode={mode} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {consent && <Consent provider={consent} onCancel={() => setConsent(null)} onAllow={() => { setConsent(null); setStage('enrich') }} />}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- choose a way in ---------------- */
function Choose({ mode, idTab, setIdTab, ident, setIdent, onOAuth, onOtp }: {
  mode: 'login' | 'signup'; idTab: 'email' | 'phone'; setIdTab: (t: 'email' | 'phone') => void
  ident: string; setIdent: (v: string) => void; onOAuth: (m: 'google' | 'linkedin') => void; onOtp: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <h1 className="h1" style={{ fontSize: 34 }}><span className="gtext">{mode === 'login' ? 'Welcome back' : 'Create your CII AI account'}</span></h1>
        <p className="sub">{mode === 'login'
          ? 'Log in to your growth co-pilot.'
          : 'Sign in once. We fill in your profile and company for you, so there is no form.'}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn ghost auth-btn" onClick={() => onOAuth('linkedin')}><LinkedInMark /> Continue with LinkedIn <span className="chip" style={{ height: 20, fontSize: 10.5, marginLeft: 'auto' }}>Best for profile</span></button>
        <button className="btn ghost auth-btn" onClick={() => onOAuth('google')}><GoogleG /> Continue with Google</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} className="meta">
        <span style={{ flex: 1, height: 1, background: 'var(--line)' }} /> or with a one-time code <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="seg" style={{ alignSelf: 'flex-start' }}>
          {(['email', 'phone'] as const).map(t => (
            <button key={t} className={idTab === t ? 'on' : ''} onClick={() => setIdTab(t)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {idTab === t && <motion.span layoutId="auth-tab" className="seg-pill" transition={spring} />}
              {t === 'email' ? <Mail size={13} /> : <Phone size={13} />} {t === 'email' ? 'Work email' : 'Mobile'}
            </button>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); onOtp() }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.input key={idTab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="auth-input" value={ident} onChange={e => setIdent(e.target.value)}
              type={idTab === 'email' ? 'email' : 'tel'} inputMode={idTab === 'email' ? 'email' : 'tel'}
              placeholder={idTab === 'email' ? P.email : P.phone} aria-label={idTab === 'email' ? 'Work email' : 'Mobile number'} />
          </AnimatePresence>
          <button className="btn primary" style={{ height: 44, borderRadius: 12 }} type="submit">Send code <ArrowRight size={15} /></button>
          <span className="meta" style={{ fontSize: 11 }}>{idTab === 'email' ? 'Use your company email and we can look up your company from its domain.' : 'We send a 6-digit code by SMS. WhatsApp works too.'}</span>
        </form>
      </div>
    </div>
  )
}

/* ---------------- OTP ---------------- */
function Otp({ kind, to, onBack, onOk }: { kind: 'email' | 'phone'; to: string; onBack: () => void; onOk: () => void }) {
  const CODE = '482913'
  const [d, setD] = useState<string[]>(Array(6).fill(''))
  const [state, setState] = useState<'idle' | 'checking' | 'ok' | 'bad'>('idle')
  const [left, setLeft] = useState(30)
  const [toast, setToast] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  useEffect(() => { refs.current[0]?.focus(); const t = setTimeout(() => setToast(true), 1400); return () => clearTimeout(t) }, [])
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t) }, [left])
  const code = d.join('')
  useEffect(() => {
    if (code.length < 6) { if (state === 'bad') setState('idle'); return }
    setState('checking')
    const t = setTimeout(() => {
      // any 6 digits pass in the prototype; the "real" code just looks nicer
      setState('ok'); setTimeout(onOk, 700)
    }, 800)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])
  const set = (i: number, v: string) => {
    const digits = v.replace(/\D/g, '')
    if (digits.length > 1) { const n = [...d]; digits.slice(0, 6 - i).split('').forEach((c, k) => { n[i + k] = c }); setD(n); refs.current[Math.min(5, i + digits.length)]?.focus(); return }
    const n = [...d]; n[i] = digits; setD(n)
    if (digits && i < 5) refs.current[i + 1]?.focus()
  }
  const autofill = () => { setToast(false); CODE.split('').forEach((c, i) => setTimeout(() => setD(p => { const n = [...p]; n[i] = c; return n }), i * 90)) }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, position: 'relative' }}>
      <button className="meta" onClick={onBack} style={{ display: 'inline-flex', gap: 6, alignItems: 'center', alignSelf: 'flex-start' }}><ArrowLeft size={13} /> Back</button>
      <div>
        <h1 className="h1" style={{ fontSize: 32 }}>Enter the code</h1>
        <p className="sub">We sent a 6-digit code {kind === 'email' ? 'to' : 'by SMS to'} <b style={{ color: 'var(--ink)', fontWeight: 500 }}>{to}</b>.</p>
      </div>
      <motion.div style={{ display: 'flex', gap: 8 }} animate={state === 'bad' ? { x: [0, -8, 8, -4, 0] } : {}}>
        {d.map((v, i) => (
          <motion.input key={i} ref={el => { refs.current[i] = el }} value={v} inputMode="numeric" maxLength={6} aria-label={`Digit ${i + 1}`}
            onChange={e => set(i, e.target.value)}
            onKeyDown={e => { if (e.key === 'Backspace' && !d[i] && i) refs.current[i - 1]?.focus() }}
            animate={{ borderColor: state === 'ok' ? '#86efac' : v ? '#0a0a0a' : '#e7e5e4', scale: v ? [1.08, 1] : 1 }}
            transition={{ duration: 0.2 }}
            className="otp-box" />
        ))}
      </motion.div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 22 }} className="meta">
        {state === 'checking' && <><Loader2 size={13} className="spin" /> Verifying…</>}
        {state === 'ok' && <span style={{ color: 'var(--green)', display: 'inline-flex', gap: 6, alignItems: 'center' }}><Check size={13} /> Verified</span>}
        {state === 'idle' && (left > 0 ? <>Resend in 0:{String(left).padStart(2, '0')}</> : <button className="meta" style={{ color: 'var(--ink)' }} onClick={() => setLeft(30)}>Resend code</button>)}
        {state === 'idle' && kind === 'phone' && <span>· or get it on WhatsApp</span>}
      </div>
      <AnimatePresence>
        {toast && state === 'idle' && (
          <motion.button initial={{ opacity: 0, y: -12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={spring}
            onClick={autofill} className="card"
            style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', textAlign: 'left', boxShadow: 'var(--shadow-lg)' }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none' }}>
              {kind === 'email' ? <Mail size={16} /> : <MessageSquareText size={16} />}
            </span>
            <span style={{ flex: 1 }}>
              <span style={{ display: 'block', fontSize: 12.5, fontWeight: 500 }}>{kind === 'email' ? 'CII AI · your sign-in code' : 'CII-AI · SMS'}</span>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--mute)' }}>{CODE} is your CII AI code. Valid for 10 minutes.</span>
            </span>
            <span className="chip ink" style={{ height: 22, fontSize: 11 }}>Autofill</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- simulated OAuth consent ---------------- */
function Consent({ provider, onCancel, onAllow }: { provider: 'google' | 'linkedin'; onCancel: () => void; onAllow: () => void }) {
  const [busy, setBusy] = useState(false)
  const g = provider === 'google'
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}
      style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,0.28)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 20 }}>
      <motion.div onClick={e => e.stopPropagation()} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={spring}
        className="card" style={{ width: 400, maxWidth: '100%', padding: 0, overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line-2)', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
          {g ? <GoogleG s={16} /> : <LinkedInMark s={16} />} Sign in with {g ? 'Google' : 'LinkedIn'}
          <span className="meta" style={{ marginLeft: 'auto', fontSize: 10.5 }}>simulated</span>
        </div>
        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 21, letterSpacing: '-0.02em' }}>{g ? 'Choose an account' : 'Allow CII AI to use your profile'}</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>to continue to <b style={{ color: 'var(--ink)', fontWeight: 500 }}>CII AI</b></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '1px solid var(--line)', borderRadius: 14 }}>
            <img src={PHOTO} alt="" width={40} height={40} style={{ borderRadius: '50%', objectFit: 'cover' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{P.name}</div>
              <div className="meta">{P.email}</div>
            </div>
            <Check size={16} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="meta">CII AI will receive</div>
            {['Your name and profile photo', 'Your email address', g ? 'Your language preference' : 'Your headline and current role'].map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }}
                style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5 }}>
                <ShieldCheck size={14} color="var(--green)" /> {t}
              </motion.div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn ghost" onClick={onCancel}>Cancel</button>
            <button className="btn primary" onClick={() => { setBusy(true); setTimeout(onAllow, 900) }} style={{ minWidth: 150 }}>
              {busy ? <><Loader2 size={14} className="spin" /> Signing in…</> : <>Continue as Rakesh</>}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------- right side: what sign-in does ---------------- */
function Showcase({ mode }: { mode: 'login' | 'signup' }) {
  const [n, setN] = useState(0)
  useEffect(() => { const t = setInterval(() => setN(v => (v + 1) % 4), 1600); return () => clearInterval(t) }, [])
  const rows = [
    { icon: <LinkedInMark s={14} />, k: 'Name and photo', v: P.name, src: 'LinkedIn' },
    { icon: <BadgeCheck size={14} />, k: 'Role', v: P.title, src: 'Enrichment' },
    { icon: <Globe size={14} />, k: 'Company', v: 'Gupta Precision Forgings', src: DOMAIN },
    { icon: <Building2 size={14} />, k: 'Size and sector', v: '120–150 · Forging', src: 'Domain lookup' },
  ]
  return (
    <aside className="auth-show">
      <img src="img/auth-hero.jpg" alt="An MSME owner on the shop floor of his forging unit, checking CII AI on a tablet" />
      <div className="auth-show-fade" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6, ease }}
        className="card" style={{ position: 'absolute', right: 28, top: 28, width: 300, padding: 16, display: 'flex', flexDirection: 'column', gap: 4, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <img src={PHOTO} alt="" width={36} height={36} style={{ borderRadius: '50%', objectFit: 'cover' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500, fontSize: 13.5 }}>Profile ready in 6 seconds</div>
            <div className="meta" style={{ fontSize: 10.5 }}>no forms to fill</div>
          </div>
          <span className="dot live" />
        </div>
        {rows.map((r, i) => (
          <motion.div key={r.k} animate={{ opacity: i <= n ? 1 : 0.35 }} transition={{ duration: 0.4 }}
            style={{ display: 'grid', gridTemplateColumns: '20px 1fr auto', gap: 8, alignItems: 'center', padding: '7px 0', borderTop: '1px solid var(--line-2)', fontSize: 12.5 }}>
            <span style={{ display: 'grid', placeItems: 'center', color: 'var(--ink-2)' }}>{r.icon}</span>
            <span><span className="meta" style={{ fontSize: 10.5, display: 'block' }}>{r.k}</span>{r.v}</span>
            {i <= n ? <Check size={13} color="var(--green)" /> : <Loader2 size={13} className="spin" color="var(--faint)" />}
          </motion.div>
        ))}
      </motion.div>
      <div style={{ position: 'absolute', left: 32, right: 32, bottom: 32, color: '#fff' }}>
        <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.1, letterSpacing: '-0.025em', maxWidth: 440 }}>
          {mode === 'login' ? 'Your brief is waiting: tariffs, buyers and tenders for your business.' : 'Sign in once. CII AI already knows your business.'}
        </div>
        <div style={{ fontSize: 13, opacity: 0.78, marginTop: 10, maxWidth: 420 }}>
          Your name and photo come from LinkedIn or Google. Your role and company come from your work email. You confirm everything before it is saved.
        </div>
      </div>
    </aside>
  )
}

/* ---------------- the enrichment moment ---------------- */
type Chk = { checked: Set<string>; toggle: (k: string) => void }
const ChkCtx = createContext<Chk>({ checked: new Set(), toggle: () => {} })

/** One fetched detail: shows where it came from, can be checked off or edited, or says it wasn't found. */
function Field({ k, v, on, delay = 0, src, conf = 'high', missing }: { k: string; v?: string; on: boolean; delay?: number; src?: string; conf?: 'high' | 'medium'; missing?: string }) {
  const { checked, toggle } = useContext(ChkCtx)
  const [val, setVal] = useState(v ?? '')
  const [edit, setEdit] = useState(false)
  const ok = checked.has(k)
  const empty = !val
  return (
    <div className="ef-row" style={{ display: 'grid', gridTemplateColumns: '96px 1fr auto', gap: 12, padding: '8px 0', borderTop: '1px solid var(--line-2)', alignItems: 'center' }}>
      <span className="meta" style={{ fontSize: 11 }}>{k}</span>
      <AnimatePresence mode="wait" initial={false}>
        {!on ? (
          <motion.span key="s" exit={{ opacity: 0 }} className="sk" style={{ height: 12, borderRadius: 6, width: '60%' }} />
        ) : edit ? (
          <motion.input key="e" autoFocus value={val} placeholder={missing ? `Add ${k.toLowerCase()}` : ''} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { setEdit(false); if (val && !ok) toggle(k) } }}
            onBlur={() => { setEdit(false); if (val && !ok) toggle(k) }}
            style={{ height: 32, border: '1px solid var(--ink)', borderRadius: 9, padding: '0 10px', fontWeight: 500, fontSize: 13.5, outline: 'none', background: '#fff' }} />
        ) : empty ? (
          <motion.span key="m" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }} style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 13, color: 'var(--amber)', fontWeight: 500 }}><CircleDashed size={13} /> Not found</span>
            <span className="meta" style={{ fontSize: 10.5 }}>{missing}</span>
          </motion.span>
        ) : (
          <motion.span key="v" initial={{ opacity: 0, filter: 'blur(6px)', y: 4 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ delay, duration: 0.45, ease }} style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 500, fontSize: 13.5 }}>{val}</span>
            <span className="meta" style={{ fontSize: 10.5, display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <span title={conf === 'high' ? 'High confidence' : 'Estimate, please check'} style={{ width: 6, height: 6, borderRadius: 3, background: conf === 'high' ? 'var(--green)' : '#f59e0b' }} />
              {val !== v ? 'Edited by you' : src}{val === v && conf === 'medium' ? ' · please check' : ''}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      {on ? (
        <span style={{ display: 'flex', gap: 4 }}>
          {empty && !edit ? (
            <button className="btn ghost sm" onClick={() => setEdit(true)} style={{ height: 26, fontSize: 12 }}>Add</button>
          ) : (
            <>
              <button className="ef-act" aria-label={`Edit ${k}`} onClick={() => setEdit(true)}><Pencil size={13} /></button>
              <motion.button className="ef-act" aria-label={ok ? `Uncheck ${k}` : `Confirm ${k}`} onClick={() => toggle(k)} whileTap={{ scale: 0.85 }}
                animate={{ background: ok ? '#0a0a0a' : '#ffffff', color: ok ? '#ffffff' : '#a1a1aa', borderColor: ok ? '#0a0a0a' : '#e7e5e4' }}>
                <Check size={13} />
              </motion.button>
            </>
          )}
        </span>
      ) : <span />}
    </div>
  )
}

/** Paced on purpose: real lookups take a few seconds each, and people trust what they can watch. */
const STEP_AT = [2600, 6000, 10400, 13200]
const LOG: { at: number; t: string }[] = [
  { at: 200, t: 'Verifying your sign-in' },
  { at: 1200, t: 'Reading name, photo and work email' },
  { at: 2900, t: 'Searching public professional profiles for your work email' },
  { at: 4300, t: 'Profile matched · 96% confidence' },
  { at: 5100, t: 'Estimating seniority from your title' },
  { at: 6300, t: 'Opening guptaprecision.in' },
  { at: 7300, t: 'Reading About, Products and Contact pages' },
  { at: 8300, t: 'Looking up company registration' },
  { at: 9300, t: 'Checking GST status · active' },
  { at: 10000, t: 'Estimating size from public data' },
  { at: 10800, t: 'Searching the CII member directory' },
  { at: 12200, t: 'No membership yet · we will start one for you' },
]

function BehindTheScenes({ done }: { done: boolean }) {
  const [n, setN] = useState(0)
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const ts = LOG.map((l, i) => setTimeout(() => setN(i + 1), l.at))
    return () => ts.forEach(clearTimeout)
  }, [])
  useEffect(() => { if (done) { const t = setTimeout(() => setOpen(false), 900); return () => clearTimeout(t) } }, [done])
  const shown = LOG.slice(0, n)
  return (
    <div className="card" style={{ padding: '10px 14px', boxShadow: 'none', background: 'var(--side)' }}>
      <button onClick={() => setOpen(o => !o)} className="meta" style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', fontSize: 11 }}>
        {done ? <Check size={12} /> : <Loader2 size={12} className="spin" />}
        <span style={{ flex: 1, textAlign: 'left' }}>Behind the scenes · {n} of {LOG.length} checks</span>
        <span>{open ? 'Hide' : 'Show'}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 10, fontFamily: 'var(--mono)', fontSize: 11.5 }}>
              {shown.map((l, i) => {
                const live = i === shown.length - 1 && !done
                return (
                  <motion.div key={l.t} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} style={{ display: 'flex', gap: 10, color: live ? 'var(--ink)' : 'var(--mute)' }}>
                    <span style={{ width: 38, flex: 'none', opacity: 0.6 }}>{(l.at / 1000).toFixed(1)}s</span>
                    <span className={live ? 'shimmer' : undefined}>{l.t}{live ? '…' : ''}</span>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Enrich({ method, mode, onDone, onBack, onBlank }: { method: Method; mode: 'login' | 'signup'; onDone: () => void; onBack: () => void; onBlank: () => void }) {
  const [step, setStep] = useState(0) // 0..4, 4 = all done
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [notMe, setNotMe] = useState(false)
  const toggle = (k: string) => setChecked(c => { const n = new Set(c); if (n.has(k)) n.delete(k); else n.add(k); return n })
  const FOUND = ['Designation', 'Seniority', 'Location', 'LinkedIn', ...(method === 'phone' ? ['Mobile'] : []), 'Industry', 'Size', 'Founded', 'Certified']
  const missingN = method === 'phone' ? 1 : 2
  useEffect(() => {
    const ts = STEP_AT.map((ms, i) => setTimeout(() => setStep(i + 1), ms))
    return () => ts.forEach(clearTimeout)
  }, [])
  const idSrc = method === 'google' ? 'Google (OpenID Connect)' : method === 'linkedin' ? 'LinkedIn (OpenID Connect)' : method === 'email' ? 'Verified email' : 'Verified mobile'
  const steps = [
    { t: 'Your identity', s: idSrc, icon: method === 'google' ? <GoogleG s={14} /> : method === 'linkedin' ? <LinkedInMark s={14} /> : method === 'email' ? <Mail size={14} /> : <Phone size={14} /> },
    { t: 'Your professional profile', s: 'Matched on your work email', icon: <BadgeCheck size={14} /> },
    { t: 'Your company', s: `Domain lookup on ${DOMAIN}: website, MCA, GST`, icon: <Globe size={14} /> },
    { t: 'Your place in CII', s: mode === 'login' ? 'Matched to MyCII membership' : 'Checked against MyCII', icon: <Sparkles size={14} /> },
  ]
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <FlowBar step={0} right={<button className="btn ghost sm" onClick={onBack}><ArrowLeft size={13} /> <span className="d-only">Use another account</span><span className="m-only">Back</span></button>} />
      <div className="enrich-grid" style={{ padding: '32px 40px' }}>
        {/* left: the pipeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div>
            <Orb size={64} mood={step < 4 ? 'thinking' : 'listening'} particles={700} />
            <div className="meta" style={{ marginTop: 14 }}>{step < 4 ? 'CII AI is setting up your account' : 'Done'}</div>
            <h1 style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 38, letterSpacing: '-0.02em', lineHeight: 1.1, margin: '8px 0 0' }}>{step < 4 ? <>Getting to know you, Rakesh</> : <>Is this you?</>}</h1>
            <p className="sub">{step < 4 ? 'Pulling what is already public, so you never fill a form.' : 'Tick what is right, edit what is not. Nothing is saved until you continue.'}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {steps.map((s, i) => {
              const st = step > i ? 'done' : step === i ? 'run' : 'wait'
              return (
                <div key={s.t} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 14, position: 'relative', paddingBottom: i < 3 ? 22 : 0 }}>
                  {i < 3 && <span style={{ position: 'absolute', left: 13.5, top: 30, bottom: 2, width: 1, background: 'var(--line)' }}>
                    <motion.span style={{ display: 'block', width: 1, background: 'var(--ink)', originY: 0 }} animate={{ height: step > i ? '100%' : '0%' }} transition={{ duration: 0.5, ease }} />
                  </span>}
                  <motion.span animate={{ background: st === 'done' ? '#0a0a0a' : '#ffffff', color: st === 'done' ? '#fff' : '#3f3f46' }}
                    style={{ width: 28, height: 28, borderRadius: 9, border: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}>
                    {st === 'done' ? <Check size={14} /> : st === 'run' ? <Loader2 size={14} className="spin" /> : s.icon}
                  </motion.span>
                  <div style={{ opacity: st === 'wait' ? 0.45 : 1, transition: 'opacity .4s' }}>
                    <div style={{ fontWeight: 500 }}>{s.t}</div>
                    <div className="meta" style={{ fontSize: 11 }}>{s.s}</div>
                  </div>
                </div>
              )
            })}
          </div>
          <BehindTheScenes done={step >= 4} />
          <AnimatePresence>
            {step >= 4 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="card" style={{ padding: '12px 14px', boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                    <span><b style={{ fontWeight: 600 }}>{checked.size}</b> of {FOUND.length} details checked</span>
                    <button className="meta" style={{ color: 'var(--ink)' }} onClick={() => setChecked(new Set(FOUND))}>Check all</button>
                  </div>
                  <div className="bar" style={{ marginTop: 0 }}><motion.i animate={{ width: `${(checked.size / FOUND.length) * 100}%` }} transition={spring} /></div>
                  <span className="meta" style={{ fontSize: 10.5, display: 'inline-flex', gap: 6, alignItems: 'center', color: 'var(--amber)' }}><CircleDashed size={11} /> {missingN} not found. Add now, or CII AI will ask later.</span>
                </div>
                <button className="btn primary" style={{ height: 46, borderRadius: 12, fontSize: 14.5 }} onClick={onDone}>{checked.size >= FOUND.length ? 'Confirm and continue' : 'Looks right, continue'} <ArrowRight size={15} /></button>
                <button className="btn ghost" style={{ height: 40, borderRadius: 12 }} onClick={() => setNotMe(true)}><UserX size={14} /> This isn't me</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* right: the profile that builds itself */}
        <ChkCtx.Provider value={{ checked, toggle }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <motion.div className={'card beam' + (step < 4 ? ' on' : '')} style={{ padding: 22 }} layout>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 72, height: 72, flex: 'none' }}>
                <AnimatePresence>
                  {(step >= 1 && (method === 'google' || method === 'linkedin')) || step >= 2 ? (
                    <motion.img key="p" src={PHOTO} alt="Rakesh Gupta" initial={{ opacity: 0, scale: 0.6, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={spring}
                      style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 0 0 3px #fff, 0 0 0 4px var(--line)' }} />
                  ) : <div className="sk" style={{ width: 72, height: 72, borderRadius: '50%' }} />}
                </AnimatePresence>
              </div>
              <div style={{ flex: 1 }}>
                {step >= 1 ? <motion.div initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }}>
                  <div style={{ fontFamily: 'var(--display)', fontSize: 24, letterSpacing: '-0.02em' }}>{P.name}</div>
                  <div className="muted" style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>{P.email} <span className="chip green" style={{ height: 18, fontSize: 10.5 }}><Check size={10} /> verified</span></div>
                </motion.div> : <><div className="sk" style={{ height: 18, width: 180, borderRadius: 6 }} /><div className="sk" style={{ height: 12, width: 220, borderRadius: 6, marginTop: 8 }} /></>}
                <AnimatePresence>{step >= 2 && <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 13.5, marginTop: 4 }}>{P.title} · Gupta Precision Forgings</motion.div>}</AnimatePresence>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <SectionHead on={step >= 2} src="People enrichment · 96% match">Professional</SectionHead>
              <Field k="Designation" v={P.title} on={step >= 2} src="Public professional profile" />
              <Field k="Seniority" v={`${P.seniority} · ${P.exp}`} on={step >= 2} delay={0.08} src="Estimated from your role" conf="medium" />
              <Field k="Location" v={P.location} on={step >= 2} delay={0.16} src="Public professional profile" />
              <Field k="LinkedIn" v={P.linkedin} on={step >= 2} delay={0.24} src="Matched on your work email" />
              {method === 'phone'
                ? <Field k="Mobile" v={`${P.phone} · verified`} on={step >= 2} delay={0.32} src="Verified with a one-time code" />
                : <Field k="Mobile" on={step >= 2} delay={0.32} missing="No public number. Needed for WhatsApp." />}
            </div>
          </motion.div>

          <motion.div className="card" style={{ padding: 22 }} layout>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <motion.div animate={{ background: step >= 3 ? '#0a0a0a' : '#f4f4f2' }} style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: 'var(--display)', fontWeight: 600, fontSize: 15, flex: 'none' }}>
                {step >= 3 ? 'GPF' : ''}
              </motion.div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{step >= 3 ? CO.name : <span className="sk" style={{ display: 'block', height: 14, width: 220, borderRadius: 6 }} />}</div>
                <div className="meta" style={{ fontSize: 11, display: 'inline-flex', gap: 6, alignItems: 'center', marginTop: 2 }}><Globe size={11} /> {DOMAIN}</div>
              </div>
              {step >= 3 && <span className="chip line" style={{ height: 22, fontSize: 11 }}>from domain</span>}
            </div>
            <AnimatePresence>
              {step >= 3 && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.45, ease }} style={{ margin: '14px 0 0', fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.6, overflow: 'hidden' }}>{CO.about}</motion.p>}
            </AnimatePresence>
            <div style={{ marginTop: 12 }}>
              <Field k="Industry" v={CO.industry} on={step >= 3} src="Company website" />
              <Field k="Size" v={CO.size} on={step >= 3} delay={0.08} src="Estimate from public data" conf="medium" />
              <Field k="Turnover" on={step >= 3} delay={0.12} missing="Not public for private companies. Optional." />
              <Field k="Founded" v={`${CO.founded} · ${CO.hq}`} on={step >= 3} delay={0.16} src="Company registry" />
              <Field k="Certified" v={CO.certs} on={step >= 3} delay={0.24} src="Company website" conf="medium" />
            </div>
            <AnimatePresence>
              {step >= 3 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                  {CO.signals.map(s => <span key={s} className="chip" style={{ height: 22, fontSize: 11.5 }}>{s}</span>)}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <AnimatePresence>
            {step >= 4 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="card"
                style={{ padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center', background: '#0b0b0c', color: '#fff', border: 'none' }}>
                <span className="dot live" />
                <span style={{ flex: 1, fontSize: 13.5 }}>{mode === 'login'
                  ? <>Matched to <b>MyCII membership #NR-48213</b> · Northern Region, Haryana · member since 2019</>
                  : <>Not a CII member yet. We will start your <b>membership application</b> from these details.</>}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </ChkCtx.Provider>
      </div>
      <AnimatePresence>{notMe && <NotMe onClose={() => setNotMe(false)} onBack={onBack} onBlank={onBlank} />}</AnimatePresence>
    </div>
  )
}

function SectionHead({ children, on, src }: { children: ReactNode; on: boolean; src: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 0 6px' }}>
      <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.02em' }}>{children}</span>
      <motion.span className="meta" style={{ fontSize: 10.5 }} animate={{ opacity: on ? 1 : 0 }}>{src}</motion.span>
    </div>
  )
}

/* ---------------- wrong match ---------------- */
function NotMe({ onClose, onBack, onBlank }: { onClose: () => void; onBack: () => void; onBlank: () => void }) {
  const opts = [
    { icon: <RotateCcw size={16} />, t: 'Use a different account', d: 'Sign in with another LinkedIn, Google, email or mobile.', go: onBack },
    { icon: <Pencil size={16} />, t: 'Fix the details myself', d: 'Keep your sign-in. Edit or remove anything that is wrong.', go: onClose },
    { icon: <SearchX size={16} />, t: 'Start without these details', d: 'We discard everything we found. CII AI asks you instead.', go: onBlank },
  ]
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,0.28)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 20 }}>
      <motion.div onClick={e => e.stopPropagation()} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={spring}
        className="card" style={{ width: 440, maxWidth: '100%', padding: 22, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'var(--shadow-lg)' }}>
        <div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 22, letterSpacing: '-0.02em' }}>Sorry, we matched the wrong person</div>
          <div className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>Nothing has been saved. How would you like to continue?</div>
        </div>
        {opts.map((o, i) => (
          <motion.button key={o.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06 }} whileHover={{ x: 3 }}
            onClick={o.go} className="card" style={{ padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', boxShadow: 'none' }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--sunk)', display: 'grid', placeItems: 'center', flex: 'none' }}>{o.icon}</span>
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500 }}>{o.t}</span><span className="muted" style={{ fontSize: 12.5 }}>{o.d}</span></span>
            <ArrowRight size={14} color="var(--faint)" />
          </motion.button>
        ))}
        <span className="meta" style={{ fontSize: 10.5 }}>Wrong matches are reported so the same mistake isn't made for anyone else.</span>
      </motion.div>
    </motion.div>
  )
}
