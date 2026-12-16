import { AnimatePresence, motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { Fragment } from 'react'
import { Check, X, Lock, Handshake, Sparkles, Building2, Target, Award, Users } from 'lucide-react'
import { CompanyMark, MEMBERS } from '../screens/ReadyMap'
import { ease } from './kit'

/* Detailed, fictional member profiles. A member sees what the CII directory and the person's own
   CII AI profile share with other members: never email or phone until a request is accepted. */
type Extra = {
  why: string            // why you should connect, written for Rakesh
  help: string[]         // where they can help you
  youHelp: string[]      // where you can help them
  about: string
  company: [string, string][]
  lookingFor: string[]
  offering: string[]
  cii: [string, string][]
  mutual: string
}
export type Person = typeof MEMBERS[number] & Extra

const X_: Record<string, Extra> = {
  'Kavita Sharma': { why: 'Buys gear blanks in the same 8483 range you forge, and is adding a second supplier in the north.', help: ['A steady buyer for gear blanks', 'Supplier audit checklist for Tier-1s'], youHelp: ['Backup capacity for 8483 blanks', 'Shorter lead times from NCR'],
    about: 'Runs sourcing for a drivetrain maker serving tractor and two-wheeler OEMs. Building a dual-supplier base for forged blanks.',
    company: [['Sector', 'Auto components · drivetrain'], ['Products', 'Gears, shafts, gear blanks'], ['HS codes', '8483.40, 8483.90'], ['Size', '450 people · ₹180–250 Cr'], ['Markets', 'India OEMs, Thailand'], ['Certifications', 'IATF 16949, ISO 14001']],
    lookingFor: ['Second source for forged gear blanks', 'Suppliers with PPAP experience'], offering: ['Annual contracts', 'Supplier development support'],
    cii: [['Member since', '2016'], ['Region', 'Southern Region'], ['Councils', 'Automotive Components Panel'], ['Events', 'Auto Components Summit 2026']], mutual: 'You both attended the Auto Components Summit' },
  'Rohit Mehta': { why: 'Supplies the EN8 and 42CrMo4 billets you buy, and offers fixed-price quarterly contracts.', help: ['Hedge steel price swings', 'Mill test certificates for CBAM data'], youHelp: ['A repeat buyer in NCR', 'Feedback on billet quality'],
    about: 'Sells forging-grade steel billets to MSME forge shops across north and west India.',
    company: [['Sector', 'Steel · alloy billets'], ['Products', 'EN8, EN19, 42CrMo4 billets'], ['HS codes', '7224.90, 7207.20'], ['Size', '900 people · ₹500+ Cr'], ['Markets', 'India, Middle East'], ['Certifications', 'ISO 9001, BIS']],
    lookingFor: ['Forge shops buying 100+ t a month'], offering: ['Quarterly fixed-price contracts', 'Embedded emissions data per heat'],
    cii: [['Member since', '2011'], ['Region', 'Western Region'], ['Councils', 'Steel Committee'], ['Events', 'Steel Conclave 2026']], mutual: '3 of your peers in Faridabad buy from them' },
  'Lakshmi Iyer': { why: 'Buys 400 flanges a month for a new Chennai plant, in the DN 50 to DN 150 sizes you make.', help: ['A large monthly order for flanges', 'Approved vendor listing for valve makers'], youHelp: ['Flanges in DN 50 to DN 150', 'BIS-certified supply from March 2027'],
    about: 'Leads procurement for an industrial valve maker. Consolidating flange suppliers for a new plant opening in April 2027.',
    company: [['Sector', 'Industrial valves'], ['Products', 'Gate, globe and ball valves'], ['HS codes', '8481.80'], ['Size', '1,200 people · ₹500+ Cr'], ['Markets', 'India, Gulf, Africa'], ['Certifications', 'API 6D, ISO 9001']],
    lookingFor: ['Forged flanges, DN 50 to DN 150', 'Suppliers ready for BIS QCO'], offering: ['12-month framework contract', '45-day payment terms'],
    cii: [['Member since', '2009'], ['Region', 'Southern Region'], ['Councils', 'Capital Goods Committee'], ['Events', 'Pumps and Valves Expo 2026']], mutual: 'Matched on your HS 7307.91 flanges' },
  'Nirav Desai': { why: 'Makes the same flanges as you and has spare press capacity in Q2, so you can share large orders.', help: ['Share capacity on big orders', 'How they passed the BIS QCO audit'], youHelp: ['Overflow work in north India', 'Your EU buyer leads'],
    about: 'Second-generation flange maker in Rajkot. Already BIS certified for the new flange QCO.',
    company: [['Sector', 'Forgings · flanges'], ['Products', 'Slip-on, weld-neck and blind flanges'], ['HS codes', '7307.91'], ['Size', '140 people · ₹40–75 Cr'], ['Markets', 'India, Gulf'], ['Certifications', 'BIS (QCO), ISO 9001']],
    lookingFor: ['Partners for large EPC orders'], offering: ['Spare press capacity in Q2 2027', 'BIS audit experience'],
    cii: [['Member since', '2018'], ['Region', 'Western Region'], ['Councils', 'MSME Council, Gujarat'], ['Events', 'Rajkot MSME Meet']], mutual: 'Same products, different region' },
  'Ashok Bhalla': { why: 'Already ships forgings to German buyers with CBAM reports, and mentors members starting out.', help: ['How to file CBAM reports', 'Introductions to German buyers'], youHelp: ['Share notes from your CBAM work', 'Joint stand at a trade fair'],
    about: 'Founded an export-focused forge in 1998. Exports 70% of output to Germany and Italy and mentors first-time exporters through CII.',
    company: [['Sector', 'Forgings · exports'], ['Products', 'Hand tools and hardware forgings'], ['HS codes', '7326.19, 8205.59'], ['Size', '260 people · ₹75–100 Cr'], ['Markets', 'Germany, Italy, US'], ['Certifications', 'ISO 9001, ISO 14001']],
    lookingFor: ['Peers to share EU trade-fair costs'], offering: ['Mentoring on EU exports and CBAM', 'German buyer introductions'],
    cii: [['Member since', '2004'], ['Region', 'Northern Region'], ['Councils', 'Exports Committee, Punjab'], ['Mentor', 'CII Mentorship Programme']], mutual: 'Mentors 2 members in Faridabad' },
  'Anita Kulkarni': { why: 'Buys axle forgings for commercial vehicles and is reviewing suppliers for 2027.', help: ['A buyer for 8708 axle parts', 'Vendor rating criteria'], youHelp: ['Axle forgings in 8708.50', 'NCR-based supply'],
    about: 'Purchase lead for a commercial-vehicle axle maker in Pune.',
    company: [['Sector', 'Auto components · axles'], ['Products', 'Front and rear axles'], ['HS codes', '8708.50'], ['Size', '700 people · ₹250–500 Cr'], ['Markets', 'India OEMs'], ['Certifications', 'IATF 16949']],
    lookingFor: ['Axle forging suppliers'], offering: ['Long-term schedules'], cii: [['Member since', '2013'], ['Region', 'Western Region'], ['Councils', 'Automotive Committee'], ['Events', 'Pune Manufacturing Meet']], mutual: 'Matched on your HS 8708 forgings' },
  'Senthil Kumar': { why: 'Runs a forge shop of your size and switched to induction heating last year.', help: ['Energy savings from induction heating', 'Schemes that funded it'], youHelp: ['Your experience with EU buyers'],
    about: 'Director of a family forge shop making automotive forgings.',
    company: [['Sector', 'Forgings'], ['Products', 'Automotive forgings'], ['HS codes', '7326.19'], ['Size', '180 people · ₹40–75 Cr'], ['Markets', 'India'], ['Certifications', 'ISO 9001, ZED Silver']],
    lookingFor: ['Peers to compare costs'], offering: ['Plant visits'], cii: [['Member since', '2015'], ['Region', 'Southern Region'], ['Councils', 'Green Business Centre network'], ['Events', 'Energy Efficiency Summit']], mutual: 'Same size and products' },
  'Priya Sinha': { why: 'Supplies die steel and offers die-life analysis that can cut your tooling costs.', help: ['Longer die life', 'Tool steel at contract prices'], youHelp: ['A repeat buyer for die blocks'],
    about: 'Key accounts head at a tool steel maker serving forge shops.',
    company: [['Sector', 'Tool steels'], ['Products', 'Hot-work die blocks'], ['HS codes', '7225.40'], ['Size', '350 people · ₹100–250 Cr'], ['Markets', 'India'], ['Certifications', 'ISO 9001']],
    lookingFor: ['Forge shops with 5+ presses'], offering: ['Die-life analysis'], cii: [['Member since', '2012'], ['Region', 'Eastern Region'], ['Councils', 'Steel Committee'], ['Events', 'Steel Conclave 2026']], mutual: 'Supplies 2 forge shops near you' },
}
export const person = (m: typeof MEMBERS[number]): Person => ({ ...m, ...X_[m.name] })

/* Rakesh, as other members see him: built from sign-up, MyCII and the onboarding answers. */
export const ME = {
  name: 'Rakesh Gupta', title: 'Managing Director', co: 'Gupta Precision Forgings Pvt Ltd', at: 'Faridabad',
  about: 'Runs a 220-person closed-die forge in Faridabad making flanges, auto forgings and transmission parts. Starting EU exports in 2027 and preparing for CBAM and the BIS flange QCO.',
  company: [['Sector', 'Forgings and auto components'], ['Products', 'Forged flanges, axle and transmission forgings'], ['HS codes', '7307.91, 7326.19, 8483.10'], ['Size', '220 people · ₹75–100 Cr'], ['Markets', 'India, starting Germany and Italy'], ['Certifications', 'IATF 16949, ISO 14001']] as [string, string][],
  lookingFor: ['Two EU buyers for forged flanges', 'A channel partner in the Middle East', 'Help with CBAM verification'],
  offering: ['Forged flanges DN 50 to DN 300', 'Spare press capacity for peers in NCR', '20 years of forging know-how'],
  cii: [['Member since', '2014 · #NR-48213'], ['Region', 'Northern Region'], ['Councils', 'MSME Council, Haryana'], ['Events', 'Export Conclave, 22 Jan 2027']] as [string, string][],
}

const Badge = () => <span className="chip green" style={{ height: 19, fontSize: 9.5, fontWeight: 600, letterSpacing: '0.06em', padding: '0 7px' }}><Check size={10} /> VERIFIED</span>

/** Two short lines under any person: why connect, and where they can help. */
export function ConnectReasons({ p, compact }: { p: Person; compact?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
      <div style={{ fontSize: compact ? 12.5 : 13.5, color: 'var(--ink-2)' }}><b style={{ fontWeight: 500, color: 'var(--ink)' }}>Why connect: </b>{p.why}</div>
      {!compact && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="meta" style={{ fontSize: 10.5 }}>Can help you with</span>
        {p.help.map(h => <span key={h} className="chip line" style={{ height: 24, fontSize: 12 }}>{h}</span>)}
      </div>}
    </div>
  )
}

function Rows({ rows }: { rows: [string, string][] }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 7, columnGap: 12, fontSize: 13.5 }}>{rows.map(([k, v]) => <Fragment key={k}><span className="muted" style={{ fontSize: 12.5 }}>{k}</span><span>{v}</span></Fragment>)}</div>
}
function Block({ I, t, children }: { I: typeof Users; t: string; children: React.ReactNode }) {
  return (
    <div style={{ borderTop: '1px solid var(--line-2)', paddingTop: 14 }}>
      <div className="meta" style={{ fontSize: 10.5, display: 'flex', gap: 6, alignItems: 'center', marginBottom: 10 }}><I size={12} /> {t}</div>
      {children}
    </div>
  )
}
const Chips = ({ xs }: { xs: string[] }) => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{xs.map(x => <span key={x} className="chip line" style={{ height: 26, fontSize: 12.5 }}>{x}</span>)}</div>

/** The full public profile: the same view for another member or for yourself. */
export function PublicProfile({ p, self }: { p: { name: string; title: string; co: string; at: string; about: string; company: [string, string][]; lookingFor: string[]; offering: string[]; cii: [string, string][] } & Partial<Extra>; self?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <CompanyMark co={p.co} size={56} />
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 500 }}>{p.name}</span><Badge /></div>
          <div className="muted" style={{ fontSize: 13.5 }}>{p.title} · {p.co} · {p.at}</div>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>{p.about}</p>
      {!self && p.why && (
        <div style={{ background: 'var(--side)', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 13.5 }}><b style={{ fontWeight: 500 }}>Why connect: </b>{p.why}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><div className="meta" style={{ fontSize: 10.5, marginBottom: 6 }}>They can help you with</div>{p.help?.map(h => <div key={h} style={{ fontSize: 13, display: 'flex', gap: 6 }}><Check size={13} style={{ flex: 'none', marginTop: 3, color: 'var(--cii)' }} />{h}</div>)}</div>
            <div><div className="meta" style={{ fontSize: 10.5, marginBottom: 6 }}>You can help them with</div>{p.youHelp?.map(h => <div key={h} style={{ fontSize: 13, display: 'flex', gap: 6 }}><Check size={13} style={{ flex: 'none', marginTop: 3, color: 'var(--cii-red)' }} />{h}</div>)}</div>
          </div>
          {p.mutual && <div className="muted" style={{ fontSize: 12.5, display: 'flex', gap: 6, alignItems: 'center' }}><Users size={12} /> {p.mutual}</div>}
        </div>)}
      <Block I={Building2} t="Company"><Rows rows={p.company} /></Block>
      <Block I={Target} t="Looking for"><Chips xs={p.lookingFor} /></Block>
      <Block I={Handshake} t="Can offer"><Chips xs={p.offering} /></Block>
      <Block I={Award} t="In CII"><Rows rows={p.cii} /></Block>
      <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'flex-start', borderTop: '1px solid var(--line-2)', paddingTop: 12 }}>
        <Lock size={12} style={{ flex: 'none', marginTop: 2 }} />
        {self ? 'This is what other verified CII members see. Your email and phone stay hidden until you accept a request.' : 'Visible to you because you are both verified CII members. Email and phone stay hidden until a request is accepted.'}
      </div>
    </div>
  )
}

/** Right-hand sheet with someone's full profile, and actions in the footer. */
export function ProfileSheet({ p, onClose, actions }: { p: Person | null; onClose: () => void; actions?: React.ReactNode }) {
  return createPortal(
    <AnimatePresence>{p && (<>
      <motion.div key="scrim" className="side-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ zIndex: 90 }} />
      <motion.aside key="sheet" role="dialog" aria-label={p.name + ' profile'} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.35, ease }}
        style={{ position: 'fixed', top: 12, right: 12, bottom: 12, width: 'min(520px, calc(100vw - 24px))', background: 'var(--bg, #fff)', borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.25)', zIndex: 91, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--line-2)' }}>
          <span className="meta" style={{ fontSize: 10.5 }}>Member profile</span>
          <button aria-label="Close" onClick={onClose} style={{ marginLeft: 'auto', color: 'var(--mute)' }}><X size={16} /></button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}><PublicProfile p={p} /></div>
        {actions && <div style={{ padding: '12px 18px', borderTop: '1px solid var(--line-2)', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>{actions}</div>}
      </motion.aside>
    </>)}</AnimatePresence>, document.body)
}

/** End of onboarding: "This is how members see you". */
export function MyProfileReveal({ onDone }: { onDone: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(10,10,12,.72)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', padding: 16 }}>
      <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease }} style={{ width: 'min(640px, 100%)', maxHeight: 'calc(100vh - 32px)', background: '#fff', color: 'var(--ink)', borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '22px 24px 14px' }}>
          <div className="meta" style={{ fontSize: 10.5, display: 'flex', gap: 6, alignItems: 'center' }}><Sparkles size={12} /> Written by CII AI from your sign-up and answers</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 28, lineHeight: 1.15, marginTop: 6 }}>This is how members see you</div>
          <div className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>It is saved in your profile. Edit it any time, and CII AI keeps it up to date as you use it.</div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 24px 20px' }}><PublicProfile p={ME} self /></div>
        <div style={{ padding: '14px 24px', borderTop: '1px solid var(--line-2)', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={() => { localStorage.setItem('cii-profile-seen', '1'); location.hash = 'profile' }}>Edit in profile</button>
          <button className="btn primary" onClick={() => { localStorage.setItem('cii-profile-seen', '1'); onDone() }}>Looks right, open my CII</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
