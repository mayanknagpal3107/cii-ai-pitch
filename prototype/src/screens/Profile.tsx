import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { plan, readPlan } from '../ui/plan'
import { ShieldCheck, Gem, MessageCircle, RotateCcw, LogOut, ArrowRight, SlidersHorizontal, Plus, Download, Trash2, Check, Pencil, ArrowUpRight, Bookmark, FileSignature, Compass } from 'lucide-react'
import { HsPicker, SearchChips } from '../ui/Pickers'
import { SURFACES, INSIDE, CII_EMAIL } from '../ui/ecosystem'
import { AREAS, SECTORS, NETWORKING, SUGGEST, hsFind } from '../ui/profileOptions'
import { ADVISORS, AdvisorIcon } from '../ui/advisors'
import { readAuth } from './Auth'
import { spring, ease } from '../ui/kit'
import Orb from '../ui/Orb'
import { PublicProfile, ME } from '../ui/MemberProfile'
import type { Route } from '../App'

const SECTION = ({ t, d, badge, edit, onEdit, children }: { t: string; d: string; badge?: string; edit?: boolean; onEdit?: () => void; children: React.ReactNode }) => (
  <div className="card" style={{ padding: 20, boxShadow: 'none' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
      <div style={{ flex: 1 }}><div style={{ fontWeight: 500, fontSize: 15.5 }}>{t}</div><div className="muted" style={{ fontSize: 12.5 }}>{d}</div></div>
      {badge && <span className="chip line" style={{ height: 24 }}>{badge}</span>}
      {onEdit && <button className="btn ghost sm" onClick={onEdit}>{edit ? <><Check size={13} /> Done</> : <><Pencil size={12} /> Edit</>}</button>}
    </div>
    {children}
  </div>
)
const Rows = ({ rows }: { rows: [string, string][] }) => (
  <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '12px 20px' }}>
    {rows.map(([k, v]) => <div key={k}><div className="meta" style={{ fontSize: 10.5 }}>{k}</div><div style={{ fontWeight: 500, fontSize: 14 }}>{v}</div></div>)}
  </div>
)
const Chips = ({ v }: { v: string[] }) => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{v.map(x => <span key={x} className="chip">{x}</span>)}</div>

function AboutTab({ go }: { go: (r: Route) => void }) {
  const [ed, setEd] = useState<string | null>(null)
  const tog = (k: string) => setEd(e => (e === k ? null : k))
  const [hs, setHs] = useState(['7307.91', '7326.19', '8483.10'])
  const [areas, setAreas] = useState(SUGGEST.areas)
  const [sectors, setSectors] = useState(SUGGEST.sectors)
  const [net, setNet] = useState(SUGGEST.networking)
  const [obj, setObj] = useState('Find two EU buyers for forged flanges and a channel partner in the Middle East by Q3 2027. Open to sharing press capacity with peers in NCR.')
  const [cons, setCons] = useState({ b2b: true, improve: true, mkt: false })
  const words = obj.trim().split(/\s+/).filter(Boolean).length
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: 18, boxShadow: 'none', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500 }}>Your profile is 93% complete</div>
          <div className="muted" style={{ fontSize: 12.5 }}>Add your objective's last details to be seen by more buyers.</div>
          <div className="bar" style={{ marginTop: 10 }}><motion.div initial={{ width: 0 }} animate={{ width: '93%' }} transition={{ duration: 1, ease }} style={{ height: '100%', background: 'var(--cii)', borderRadius: 4 }} /></div>
        </div>
        <button className="btn ghost sm" onClick={() => go('welcome')}><RotateCcw size={13} /> Update with CII AI</button>
      </div>

      <SECTION t="Basic identity" d="Your core information">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <img src={readAuth()?.photo || 'img/rakesh.jpg'} alt="" width={56} height={56} style={{ borderRadius: '50%', objectFit: 'cover' }} />
          <div style={{ flex: 1 }}><Rows rows={[['Full name', 'Rakesh Gupta'], ['Email', 'rakesh@guptaforgings.in'], ['Mobile', '+91 98•••• 4417 · verified'], ['Photo', 'JPG, PNG or GIF · max 2 MB']]} /></div>
        </div>
      </SECTION>
      <SECTION t="Company information" d="Managed by your organisation" badge="From MyCII">
        <Rows rows={[['Company', 'Gupta Precision Forgings Pvt Ltd'], ['CII membership', '#NR-48213 · Northern Region'], ['Location', 'Sector 24, Faridabad, Haryana'], ['Industry', 'Forgings and auto components'], ['Certifications', 'IATF 16949 · ISO 14001'], ['Member since', '2019']]} />
      </SECTION>
      <SECTION t="Role and scale" d="Position and company size">
        <Rows rows={[['Designation', 'Managing Director'], ['Seniority', 'Owner / Founder'], ['Employees', '140'], ['Annual turnover', '₹38 Cr'], ['Enterprise type', 'Small (MSME)'], ['Exports', 'Germany, UAE']]} />
      </SECTION>
      <SECTION t="Areas of interest" d="Topics for personalised AI insights" edit={ed === 'areas'} onEdit={() => tog('areas')}>
        {ed === 'areas' ? <SearchChips options={AREAS} suggested={SUGGEST.areas} value={areas} onChange={setAreas} placeholder="Search areas" /> : <Chips v={areas} />}
      </SECTION>
      <SECTION t="Products" d="The products (HS codes) your business deals in" edit={ed === 'hs'} onEdit={() => tog('hs')}>
        {ed === 'hs' ? <HsPicker value={hs} onChange={setHs} suggested={SUGGEST.hs} /> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {hs.map(c => <div key={c} style={{ display: 'flex', gap: 12, fontSize: 13.5 }}><span style={{ font: '500 12.5px var(--mono)', minWidth: 62 }}>{c}</span><span>{hsFind(c)?.name || 'Product'}</span></div>)}
          </div>)}
      </SECTION>
      <SECTION t="B2B management" d="Your networking preferences" edit={ed === 'b2b'} onEdit={() => tog('b2b')}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><div className="meta" style={{ fontSize: 10.5, marginBottom: 6 }}>Sectors of interest</div>{ed === 'b2b' ? <SearchChips options={SECTORS} suggested={SUGGEST.sectors} value={sectors} onChange={setSectors} placeholder="Search sectors" /> : <Chips v={sectors} />}</div>
          <div><div className="meta" style={{ fontSize: 10.5, marginBottom: 6 }}>B2B networking area</div>{ed === 'b2b' ? <SearchChips options={NETWORKING} suggested={NETWORKING} value={net} onChange={setNet} placeholder="Search" /> : <Chips v={net} />}</div>
          <div>
            <div className="meta" style={{ fontSize: 10.5, marginBottom: 6 }}>Objective · {words} / 150 words</div>
            {ed === 'b2b' ? <textarea value={obj} onChange={e => setObj(e.target.value)} rows={3} className="field" style={{ width: '100%', resize: 'vertical', padding: 10, borderRadius: 12, border: '1px solid var(--line)', font: 'inherit' }} /> : <div style={{ fontSize: 14 }}>{obj}</div>}
          </div>
        </div>
      </SECTION>
      <SECTION t="Consents" d="Your data preferences and communication settings">
        {([['b2b', 'Business profile and B2B opportunities', 'Use my business details for B2B networking, matching and CII opportunities. Needed for Connect.', true], ['improve', 'Help improve CII AI', 'Use my interactions and feedback to evaluate and improve CII AI.', false], ['mkt', 'Marketing and communications', 'Updates from CII and CII AI by email, SMS, WhatsApp and phone.', false]] as const).map(([k, t, d, req]) => (
          <button key={k} onClick={() => setCons(c => ({ ...c, [k]: !c[k] }))} style={{ display: 'flex', gap: 14, alignItems: 'center', width: '100%', textAlign: 'left', padding: '10px 0', borderTop: k !== 'b2b' ? '1px solid var(--line-2)' : 'none' }}>
            <span style={{ flex: 1 }}><span style={{ fontWeight: 500, fontSize: 14 }}>{t}{req && <span style={{ color: 'var(--cii-red)' }}> *</span>}</span><span className="muted" style={{ display: 'block', fontSize: 12.5 }}>{d}</span></span>
            <span style={{ width: 40, height: 24, borderRadius: 12, background: cons[k] ? 'var(--cii)' : 'var(--line)', position: 'relative', transition: 'background .2s', flex: 'none' }}>
              <motion.span animate={{ x: cons[k] ? 18 : 2 }} transition={spring} style={{ position: 'absolute', top: 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} />
            </span>
          </button>
        ))}
      </SECTION>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn ghost sm"><Download size={13} /> Export my data</button>
        <button className="btn ghost sm"><Trash2 size={13} /> Delete my data</button>
      </div>
    </div>
  )
}

function Ecosystem({ go }: { go: (r: Route) => void }) {
  return (
    <div style={{ marginTop: 26 }}>
      <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 2 }}>CII AI everywhere</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>One account across the CII ecosystem. Your profile, advisors and chats follow you.</div>
      <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        {SURFACES.map(x => (
          <motion.div key={x.t} whileHover={{ y: -2 }} className="card" style={{ padding: 16, boxShadow: 'none', display: 'flex', gap: 14, alignItems: 'center' }}>
            <span style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--cii)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><x.I size={19} /></span>
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500 }}>{x.t}</span><span className="muted" style={{ fontSize: 12.5 }}>{x.d}</span></span>
            {x.href ? <a className="btn ghost sm" href={x.href} target="_blank" rel="noreferrer">{x.a} <ArrowUpRight size={12} /></a> : <button className={'btn sm ' + (x.on ? 'ghost' : 'primary')} onClick={() => x.route && go(x.route)}>{x.on && <Check size={12} />} {x.a}</button>}
          </motion.div>
        ))}
      </div>
      <div style={{ fontWeight: 500, fontSize: 14, margin: '18px 0 8px' }}>Built into other CII apps</div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {INSIDE.map(x => <span key={x.t} className="card" style={{ padding: '10px 14px', boxShadow: 'none', fontSize: 13 }}><b style={{ fontWeight: 500 }}>{x.t}</b> <span className="muted">· {x.d}</span></span>)}
      </div>
      <div className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>Email CII AI at <b style={{ fontWeight: 500, color: 'var(--ink)' }}>{CII_EMAIL}</b> (placeholder address).</div>
    </div>
  )
}

const SAVED = [
  { t: 'BIS QCO for forged flanges: 2-page summary', k: 'Policy', d: 'Saved 2 days ago' },
  { t: 'NHAI forged bridge bearings, Package 4', k: 'Tender', d: 'Saved 3 days ago' },
  { t: 'CBAM: why carbon is now part of your export price', k: 'Insight', d: 'Saved last week' },
]

export default function Profile({ go }: { go: (r: Route) => void }) {
  const a = readAuth()
  const [tab, setTab] = useState<'public' | 'about' | 'bots' | 'saved' | 'settings'>(localStorage.getItem('cii-profile-seen') ? 'public' : 'about')
  const [ch, setCh] = useState({ WhatsApp: true, Email: true, 'Voice in Hindi': true, Telegram: false })
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      {/* header, like a bot profile */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: '12px 0 22px' }}>
        <div style={{ position: 'relative' }}>
          <img src={a?.photo || 'img/rakesh.jpg'} alt="" width={96} height={96} style={{ borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
          <span style={{ position: 'absolute', right: -6, bottom: -6, background: '#fff', borderRadius: '50%', padding: 3 }}><Orb size={34} mood="happy" particles={420} /></span>
        </div>
        <h1 className="h1" style={{ fontSize: 30, margin: 0 }}>Rakesh Gupta</h1>
        <div className="muted">Managing Director · Gupta Precision Forgings · Faridabad</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="chip">CII member #NR-48213</span><span className="chip">Profile 93% complete</span><span className="chip">62 signals in your brain</span>
        </div>
      </motion.div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
        <div className="seg">
          {([['public', 'How members see you'], ['about', 'Profile'], ['bots', 'My advisors'], ['saved', 'Saved'], ['settings', 'Plan and settings']] as const).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {tab === k && <motion.span layoutId="prof-tab" className="seg-pill" transition={spring} />}{l}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'about' && (
          <motion.div key="about" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}><AboutTab go={go} /></motion.div>
        )}
        {tab === 'public' && (
          <motion.div key="public" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} className="card" style={{ padding: 22, boxShadow: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 500 }}>Your profile summary</div><div className="muted" style={{ fontSize: 12.5 }}>Written by CII AI from your sign-up, MyCII and onboarding. This is how other members see you.</div></div>
              <button className="btn ghost sm" onClick={() => setTab('about')}><Pencil size={13} /> Edit details</button>
            </div>
            <PublicProfile p={ME} self />
          </motion.div>
        )}
        {tab === 'saved' && (
          <motion.div key="saved" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} className="card" style={{ padding: '4px 20px', boxShadow: 'none' }}>
            {SAVED.map((x, i) => (
              <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                <Bookmark size={15} fill="currentColor" /><span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500 }}>{x.t}</span><span className="muted" style={{ fontSize: 12.5 }}>{x.k} · {x.d}</span></span><ArrowRight size={14} color="var(--mute)" />
              </div>
            ))}
          </motion.div>
        )}
        {tab === 'bots' && (
          <motion.div key="bots" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {ADVISORS.map(b => (
              <motion.button key={b.id} whileHover={{ y: -3 }} onClick={() => go('ask')} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', boxShadow: 'none' }}>
                <AdvisorIcon id={b.id} size={56} /><span style={{ fontWeight: 500 }}>{b.name}</span><span className="muted" style={{ fontSize: 12.5 }}>{b.role}</span>
              </motion.button>
            ))}
            <motion.button whileHover={{ y: -3 }} onClick={() => go('advisors')} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, borderStyle: 'dashed', boxShadow: 'none', background: 'transparent' }}>
              <span style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><Plus size={20} /></span>
              <span style={{ fontWeight: 500 }}>Add or build an advisor</span><span className="muted" style={{ fontSize: 12.5 }}>From the CII marketplace</span>
            </motion.button>
          </motion.div>
        )}
        {tab === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={{ fontWeight: 500 }}>Where CII AI reaches you</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {Object.entries(ch).map(([k, on]) => (
                  <button key={k} className={'chip' + (on ? ' green' : ' line')} style={{ height: 34, padding: '0 14px' }} onClick={() => setCh(c => ({ ...c, [k]: !on }))}>{on && <Check size={12} />} {k}</button>
                ))}
              </div>
            </div>
            {[
              { I: Gem, t: 'My plan', d: plan(readPlan()).name + ' · 62% of this month\'s tokens left · compare plans', r: 'plans' as Route },
              { I: FileSignature, t: 'Agreements', d: 'Membership terms, data processing agreement, B2B code of conduct', r: null },
              { I: Compass, t: 'Replay the Home tour', d: 'See where everything lives again', r: 'tour' as unknown as Route },
              { I: MessageCircle, t: 'CII AI everywhere', d: 'WhatsApp, voice, email, widgets and the browser', r: 'whatsapp' as Route },
              { I: ShieldCheck, t: 'Privacy and consent', d: 'What CII AI stores, who sees it, export or delete', r: null },
            ].map(x => (
              <button key={x.t} className="card" onClick={() => { if ((x.r as string) === 'tour') { localStorage.removeItem('cii-tour-done'); go('today') } else if (x.r) go(x.r) }} style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', boxShadow: 'none' }}>
                <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--sunk)', display: 'grid', placeItems: 'center' }}><x.I size={17} /></span>
                <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 500 }}>{x.t}</span><span className="muted" style={{ fontSize: 13 }}>{x.d}</span></span>
                <ArrowRight size={15} color="var(--mute)" />
              </button>
            ))}
            <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => { sessionStorage.removeItem('cii-auth'); go('login') }}><LogOut size={13} /> Sign out</button>
          </motion.div>
        )}
      </AnimatePresence>

      <Ecosystem go={go} />

      {/* admin portal lives under profile */}
      <motion.button whileHover={{ y: -2 }} onClick={() => go('control')} className="card"
        style={{ marginTop: 26, width: '100%', padding: 20, display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left', background: '#1f1f1f', color: '#fff', border: 'none' }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#2d2f31', display: 'grid', placeItems: 'center' }}><SlidersHorizontal size={18} /></span>
        <span style={{ flex: 1 }}>
          <span style={{ display: 'block', fontWeight: 500, fontSize: 16 }}>Admin portal</span>
          <span style={{ fontSize: 13, color: '#c4c7c5' }}>For CII teams: models, sources, quality, members and usage</span>
        </span>
        <span className="chip" style={{ background: '#2d2f31', color: '#c4c7c5', border: 'none' }}>CII staff</span>
        <ArrowRight size={16} />
      </motion.button>
    </div>
  )
}
