import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, Gavel, CalendarDays, FileText, Handshake, Landmark, Gamepad2, Lightbulb } from 'lucide-react'
import { ease, spring, NumberRoll, TextSwap } from '../ui/kit'
import { indiaDots, indiaPath, project, PLACES } from '../ui/india'
import { person, MyProfileReveal } from '../ui/MemberProfile'

/* fictional members. The CII network directory has names, titles and companies, but no photos,
   so people are shown by their company mark, never a face. */
export const MEMBERS = [
  { at: 'Hosur', name: 'Kavita Sharma', role: 'Buyer · gear blanks', title: 'Head of Sourcing', co: 'Hosur Drivetrain Pvt Ltd' },
  { at: 'Ahmedabad', name: 'Rohit Mehta', role: 'Supplier · steel billets', title: 'Sales Director', co: 'Sabarmati Alloys Ltd' },
  { at: 'Chennai', name: 'Lakshmi Iyer', role: 'Buyer · flanges', title: 'Procurement Manager', co: 'Coromandel Valves Ltd' },
  { at: 'Rajkot', name: 'Nirav Desai', role: 'Peer · flange maker', title: 'Managing Director', co: 'Desai Flange Works' },
  { at: 'Ludhiana', name: 'Ashok Bhalla', role: 'Mentor · exports to EU', title: 'Founder', co: 'Bhalla Forge Exports' },
  { at: 'Pune', name: 'Anita Kulkarni', role: 'Buyer · axle parts', title: 'Senior Manager, Purchase', co: 'Deccan Axles Pvt Ltd' },
  { at: 'Coimbatore', name: 'Senthil Kumar', role: 'Peer · forging shop', title: 'Director', co: 'Kovai Forgings' },
  { at: 'Jamshedpur', name: 'Priya Sinha', role: 'Supplier · die steel', title: 'Key Accounts Head', co: 'Subarnarekha Tool Steels' },
]

const MARK_HUES = ['#0b3d91', '#b4232a', '#0f766e', '#6b3fc9', '#b45309', '#1d4ed8', '#be185d', '#3f6212']
export function initials(co: string) { return co.replace(/\b(Pvt|Ltd|Limited|Works)\b/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() }
export function CompanyMark({ co, size = 40, dark }: { co: string; size?: number; dark?: boolean }) {
  const h = MARK_HUES[[...co].reduce((n, c) => n + c.charCodeAt(0), 0) % MARK_HUES.length]
  return <span aria-hidden style={{ width: size, height: size, borderRadius: size * 0.28, flex: 'none', display: 'grid', placeItems: 'center', background: dark ? h : h + '14', color: dark ? '#fff' : h, border: '1px solid ' + (dark ? 'rgba(255,255,255,.25)' : h + '33'), fontFamily: 'var(--display)', fontWeight: 600, fontSize: size * 0.36, letterSpacing: '0.02em' }}>{initials(co)}</span>
}

const SOURCES = [
  'MyCII member directory', 'Your company website', 'MCA company records', 'Your CII profile', 'CII sector councils', 'DGFT trade data',
  'GeM tenders', 'CPPP tenders', 'Railways e-procurement', 'State PSU tenders', 'BIS standards', 'EU CBAM rules', 'US tariff schedules',
  'CII policy notes', 'CII Insights reports', 'CII events calendar', 'Haryana industrial policy', 'MSME ministry schemes', 'SIDBI and bank schemes',
  'Buyer RFQs from members', 'Export promotion councils', 'Industry news', 'Trade fair listings', 'Certification bodies',
]

export const TENDERS = [
  { org: 'Railway workshop, North', what: 'Forged coupler parts · HS 7326', val: '₹2.4 Cr', due: 'closes 12 Jan' },
  { org: 'State transport PSU', what: 'Steel flanges, 6 sizes · HS 7307', val: '₹86 L', due: 'closes 19 Jan' },
  { org: 'Defence vehicle depot', what: 'Axle forgings · HS 8708', val: '₹1.1 Cr', due: 'closes 2 Feb' },
]

const ROUNDS = [
  { item: 'Forged steel flanges', opts: ['72 · Iron and steel', '73 · Articles of iron or steel', '84 · Machinery'], a: 1 },
  { item: 'A gearbox for a car', opts: ['84 · Machinery', '85 · Electrical machinery', '87 · Vehicles and parts'], a: 2 },
  { item: 'Cotton T-shirts', opts: ['52 · Cotton', '61 · Knitted apparel', '62 · Apparel, not knitted'], a: 1 },
  { item: 'Paracetamol tablets', opts: ['29 · Organic chemicals', '30 · Pharmaceutical products', '38 · Chemical products'], a: 1 },
]
const FACTS = [
  'The first 6 digits of an HS code are the same in every country. India adds 2 more (ITC-HS) for its own tariff lines.',
  "The EU's CBAM moved from reporting only to its definitive phase on 1 January 2026, and iron and steel are covered.",
  'The Harmonized System is maintained by the World Customs Organization and used by more than 200 countries and economies.',
]

const TIMELINE = [
  { when: 'Today', icon: Gavel, t: '2 tenders match HS 7326', d: 'Railway coupler parts, ₹2.4 Cr. Draft bid ready to review.' },
  { when: 'Tomorrow', icon: FileText, t: 'What your EU buyers will ask under CBAM', d: 'A one-page checklist for your flanges.' },
  { when: 'Thu', icon: Handshake, t: 'Intro: Anita Kulkarni, Pune', d: 'Buys axle parts. She asked for forgings in her RFQ.' },
  { when: 'Sat', icon: CalendarDays, t: 'CII Northern Region export meet', d: 'Delhi. 3 buyers you match will attend.' },
  { when: 'Next week', icon: Landmark, t: 'Haryana capital subsidy window', d: 'You likely qualify. I will prepare the papers.' },
]

const T = { sources: 0, match: 6200, curate: 11500, CURATE_MS: 24000 }

export default function ReadyMap({ onDone }: { onDone: () => void }) {
  const W = 760, H = 760
  const dots = useMemo(() => indiaDots(0.42), [])
  const outline = useMemo(() => indiaPath(W, H), [])
  const [hx, hy] = project(PLACES.home.lon, PLACES.home.lat, W, H)
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0)
  const [me, setMe] = useState(false)
  const [nSrc, setNSrc] = useState(0)
  const [tenders, setTenders] = useState(0)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const ts = [setTimeout(() => setStage(1), T.match), setTimeout(() => setStage(2), T.curate)]
    const src = setInterval(() => setNSrc(n => Math.min(n + 1, SOURCES.length)), (T.match - 600) / SOURCES.length)
    return () => { ts.forEach(clearTimeout); clearInterval(src) }
  }, [])
  useEffect(() => {
    if (stage < 1) return
    const id = setInterval(() => setTenders(n => { if (n >= TENDERS.length) { clearInterval(id); return n } return n + 1 }), 1300)
    return () => clearInterval(id)
  }, [stage])
  useEffect(() => {
    if (stage !== 2) return
    const start = Date.now()
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / T.CURATE_MS)
      setPct(p); if (p >= 1) { clearInterval(id); setStage(3) }
    }, 120)
    return () => clearInterval(id)
  }, [stage])

  const memberAt = (name: string) => MEMBERS.findIndex(m => m.at === name)
  const lit = Math.round((nSrc / SOURCES.length) * 112)

  return (
    <motion.div className="rm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
      style={{ position: 'absolute', inset: 0, background: '#0b0b0c', color: '#fff', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 420px', overflow: 'hidden', zIndex: 10 }}>
      {/* ---------- map ---------- */}
      <div className="rm-map" style={{ position: 'relative', display: 'grid', placeItems: 'center', padding: 24, minWidth: 0 }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 720, maxHeight: '100%' }}>
          <defs>
            <linearGradient id="arc" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient>
          </defs>
          <motion.path d={outline} fill="none" stroke="#3f3f46" strokeWidth={1} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 2.2, ease }} />
          {dots.map((d, i) => {
            const [x, y] = project(d[0], d[1], W, H)
            const on = (i * 7919) % 13 < 4 && ((i * 31) % 100) < (stage >= 1 ? 100 : (nSrc / SOURCES.length) * 100)
            return <motion.circle key={i} cx={x} cy={y} r={on ? 2.1 : 1.5} initial={{ opacity: 0 }} animate={{ opacity: on ? 0.95 : 0.55, fill: on ? '#ffffff' : '#5b5b63' }}
              transition={{ delay: stage === 0 && !on ? Math.hypot(x - hx, y - hy) / 900 : 0, duration: 0.5 }} />
          })}
          {/* sources flowing in from the edges during stage 0 */}
          {stage === 0 && Array.from({ length: 18 }, (_, k) => {
            const a = (k / 18) * Math.PI * 2, r = 380
            return <motion.circle key={k} r={3} fill="#c4b5fd" initial={{ cx: hx + Math.cos(a) * r, cy: hy + Math.sin(a) * r, opacity: 0 }}
              animate={{ cx: hx, cy: hy, opacity: [0, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: k * 0.09, ease: 'easeIn' }} />
          })}
          {stage >= 1 && PLACES.links.filter(p => !['Gurugram', 'New Delhi', 'Bengaluru'].includes(p.name)).map((p, i) => {
            const [x, y] = project(p.lon, p.lat, W, H)
            const mx = (x + hx) / 2 + (y - hy) * 0.18, my = (y + hy) / 2 - (x - hx) * 0.18
            const mi = memberAt(p.name)
            const showLabel = mi < 0 && ['Tender', 'Policy'].includes(p.kind)
            return (
              <g key={p.name}>
                <motion.path d={`M ${hx} ${hy} Q ${mx} ${my} ${x} ${y}`} fill="none" stroke="url(#arc)" strokeWidth={1.1} strokeOpacity={0.75}
                  initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: i * 0.1, duration: 0.9, ease }} />
                {mi >= 0 ? (
                  <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.1 + 0.7, ...spring }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                    <g transform={`translate(${x} ${y})`}>
                      <rect x={-15} y={-15} width={30} height={30} rx={8} fill="#0b3d91" stroke="#fff" strokeWidth={1.2} />
                      <text textAnchor="middle" y={4} style={{ font: '600 10.5px var(--display)', fill: '#fff' }}>{initials(MEMBERS[mi].co)}</text>
                    </g>
                  </motion.g>
                ) : (
                  <motion.circle cx={x} cy={y} r={4} fill="#fff" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 + 0.8, ...spring }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                )}
                {showLabel && <motion.text x={x + 9} y={y + 3} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 + 1 }} style={{ font: '500 10px var(--mono)', fill: '#a1a1aa' }}>{p.kind}</motion.text>}
              </g>
            )
          })}
          {stage >= 1 && <>
            <motion.path d={`M ${hx} ${hy} C ${hx - 200} ${hy - 160}, ${-40} ${hy - 200}, ${-60} ${hy - 120}`} fill="none" stroke="#8b5cf6" strokeWidth={1.2} strokeDasharray="3 4"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.4, duration: 1.2 }} />
            <motion.text x={6} y={hy - 132} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} style={{ font: '500 10px var(--mono)', fill: '#c4b5fd' }}>EU buyers →</motion.text>
          </>}
          {[0, 1, 2].map(k => (
            <motion.circle key={k} cx={hx} cy={hy} r={6} fill="none" stroke="#fff" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 6, opacity: 0 }}
              transition={{ duration: 2.4, repeat: Infinity, delay: k * 0.8 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
          ))}
          <circle cx={hx} cy={hy} r={6} fill="#fff" />
          <text x={hx + 12} y={hy - 10} style={{ font: '600 12px var(--text)', fill: '#fff' }}>You · Faridabad</text>
        </svg>

        {/* tender alerts */}
        <div className="rm-tenders" style={{ position: 'absolute', left: 24, bottom: 24, display: 'flex', flexDirection: 'column', gap: 8, width: 300 }}>
          <AnimatePresence>
            {TENDERS.slice(0, tenders).map(t => (
              <motion.div key={t.org} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
                style={{ background: 'rgba(24,24,27,0.88)', backdropFilter: 'blur(10px)', border: '1px solid #27272a', borderRadius: 12, padding: '10px 12px', display: 'flex', gap: 10 }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: '#27272a', display: 'grid', placeItems: 'center', flex: 'none' }}><Gavel size={14} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ fontSize: 10.5, color: '#c4b5fd', fontFamily: 'var(--mono)' }}>NEW TENDER MATCH · {t.due}</span>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{t.what}</span>
                  <span style={{ fontSize: 12, color: '#a1a1aa' }}>{t.org} · {t.val}</span>
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* ---------- panel ---------- */}
      <div className="rm-panel" style={{ borderLeft: '1px solid #1f1f22', padding: 32, display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Gather', 'Match', 'Curate', 'Ready'].map((l, i) => (
            <span key={l} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ height: 2, borderRadius: 2, background: i < stage ? '#fff' : i === stage ? '#8b5cf6' : '#27272a', transition: 'background .4s' }} />
              <span className="meta" style={{ fontSize: 10, color: i <= stage ? '#d4d4d8' : '#52525b' }}>{l}</span>
            </span>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.div key="s0" exit={{ opacity: 0, y: -8 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.01em' }}>Collecting what matters to your company</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontFamily: 'var(--display)', fontWeight: 300, fontSize: 56, lineHeight: 1 }}>{lit}</span>
                <span style={{ color: '#a1a1aa' }}>of 112 sources read</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maskImage: 'linear-gradient(#000 70%, transparent)' }}>
                <AnimatePresence initial={false}>
                  {SOURCES.slice(0, nSrc).slice(-9).reverse().map(n => (
                    <motion.div key={n} layout initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#d4d4d8' }}>
                      <Check size={13} color="#4ade80" /> {n}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.01em' }}>Finding 5 people you can talk to</div>
              <div style={{ fontSize: 13, color: '#a1a1aa', marginTop: -10 }}>Buyers, suppliers and peers in forging, from CII's business network</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {MEMBERS.slice(0, 5).map((m, i) => <FindRow key={m.name} m={m} i={i} />)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[{ n: 27, l: 'open tenders' }, { n: 14, l: 'policies to watch' }, { n: 9, l: 'events this quarter' }, { n: 6, l: 'advisors' }].map((c, i) => (
                  <motion.div key={c.l} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 + i * 0.12 }} style={{ border: '1px solid #27272a', borderRadius: 12, padding: '10px 12px' }}>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 300, fontSize: 26 }}><NumberRoll to={c.n} /></div>
                    <div style={{ fontSize: 12, color: '#a1a1aa' }}>{c.l}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.01em' }}>Curating your personalised timeline</div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#a1a1aa', marginBottom: 8 }}>
                  <TextSwap text={pct < 0.3 ? 'Ranking 27 tenders by fit…' : pct < 0.6 ? 'Reading 14 policies for your HS codes…' : pct < 0.85 ? 'Picking the right people to meet…' : 'Scheduling your first week…'} />
                  <span style={{ fontFamily: 'var(--mono)' }}>about {Math.max(1, Math.ceil((1 - pct) * T.CURATE_MS / 1000))}s</span>
                </div>
                <div style={{ height: 3, background: '#27272a', borderRadius: 3, overflow: 'hidden' }}>
                  <motion.div animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.2 }} style={{ height: '100%', background: 'linear-gradient(90deg,#fff,#8b5cf6)' }} />
                </div>
              </div>
              <WhileYouWait />
              <button onClick={() => setStage(3)} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#71717a', fontSize: 12.5, cursor: 'pointer', padding: 0 }}>Skip the wait</button>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.01em' }}>Your personalised timeline is ready</div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {TIMELINE.map((e, i) => (
                  <motion.div key={e.t} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12, duration: 0.45, ease }}
                    style={{ display: 'grid', gridTemplateColumns: '64px 22px 1fr', gap: 10, paddingBottom: 14, position: 'relative' }}>
                    <span className="meta" style={{ fontSize: 10.5, color: '#a1a1aa', paddingTop: 3 }}>{e.when}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ width: 22, height: 22, borderRadius: '50%', border: '1px solid #3f3f46', display: 'grid', placeItems: 'center', background: i === 0 ? '#fff' : 'transparent', color: i === 0 ? '#0b0b0c' : '#d4d4d8' }}><e.icon size={11} /></span>
                      {i < TIMELINE.length - 1 && <span style={{ flex: 1, width: 1, background: '#27272a', marginTop: 4 }} />}
                    </span>
                    <span><div style={{ fontSize: 14, fontWeight: 500 }}>{e.t}</div><div style={{ fontSize: 12.5, color: '#a1a1aa', lineHeight: 1.45 }}>{e.d}</div></span>
                  </motion.div>
                ))}
              </div>
              <button className="btn" style={{ background: '#fff', color: '#0a0a0a', height: 46, marginTop: 'auto' }} onClick={() => setMe(true)}>See how members see you <ArrowRight size={15} /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>{me && <MyProfileReveal onDone={onDone} />}</AnimatePresence>
    </motion.div>
  )
}

/* something to do for 25 seconds */
function WhileYouWait() {
  const [tab, setTab] = useState<'game' | 'fact'>('game')
  const [r, setR] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [f, setF] = useState(0)
  useEffect(() => { if (tab !== 'fact') return; const id = setInterval(() => setF(x => (x + 1) % FACTS.length), 6000); return () => clearInterval(id) }, [tab])
  const done = r >= ROUNDS.length
  const choose = (i: number) => {
    if (pick !== null) return
    setPick(i); if (i === ROUNDS[r].a) setScore(s => s + 1)
    setTimeout(() => { setPick(null); setR(x => x + 1) }, 1100)
  }
  return (
    <div style={{ border: '1px solid #27272a', borderRadius: 14, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: '#111113' }}>
      <div style={{ display: 'flex', gap: 4, background: '#18181b', borderRadius: 9, padding: 3, alignSelf: 'flex-start' }}>
        {([['game', Gamepad2, 'Quick game'], ['fact', Lightbulb, 'Did you know']] as const).map(([k, I, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ position: 'relative', height: 26, padding: '0 10px', border: 'none', background: 'transparent', color: tab === k ? '#fff' : '#71717a', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            {tab === k && <motion.span layoutId="wyw" transition={spring} style={{ position: 'absolute', inset: 0, background: '#27272a', borderRadius: 7 }} />}
            <span style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}><I size={12} /> {l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {tab === 'game' ? (
          done ? (
            <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontSize: 14, lineHeight: 1.5 }}>
              You got <b>{score} of {ROUNDS.length}</b>. {score >= 3 ? 'You know your HS codes. I will still double-check them in every answer.' : 'HS codes are tricky. That is why I check them for you on every shipment.'}
              <div><button onClick={() => { setR(0); setScore(0) }} style={{ marginTop: 8, background: 'none', border: 'none', color: '#c4b5fd', fontSize: 12.5, cursor: 'pointer', padding: 0 }}>Play again</button></div>
            </motion.div>
          ) : (
            <motion.div key={'r' + r} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: '#a1a1aa' }}>Which HS chapter does this belong to?</span>
                <span style={{ fontSize: 11, color: '#71717a', fontFamily: 'var(--mono)' }}>{r + 1}/{ROUNDS.length} · score {score}</span>
              </div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 22 }}>{ROUNDS[r].item}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ROUNDS[r].opts.map((o, i) => {
                  const right = pick !== null && i === ROUNDS[r].a, wrong = pick === i && i !== ROUNDS[r].a
                  return (
                    <motion.button key={o} onClick={() => choose(i)} whileHover={{ x: pick === null ? 2 : 0 }} animate={wrong ? { x: [0, -5, 5, -3, 0] } : {}}
                      style={{ textAlign: 'left', height: 36, padding: '0 12px', borderRadius: 9, cursor: 'pointer', fontSize: 13,
                        border: '1px solid ' + (right ? '#4ade80' : wrong ? '#f87171' : '#27272a'), background: right ? 'rgba(74,222,128,.12)' : wrong ? 'rgba(248,113,113,.12)' : '#18181b', color: '#e4e4e7' }}>
                      {o}
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          )
        ) : (
          <motion.div key={'f' + f} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} style={{ fontFamily: 'var(--display)', fontSize: 18, lineHeight: 1.45, minHeight: 120 }}>
            {FACTS[f]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FindRow({ m, i }: { m: typeof MEMBERS[number]; i: number }) {
  const [found, setFound] = useState(false)
  useEffect(() => { const t = setTimeout(() => setFound(true), 900 + i * 700); return () => clearTimeout(t) }, [i])
  return (
    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.7, duration: 0.45, ease }} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {found ? <CompanyMark co={m.co} size={36} dark /> : <span style={{ width: 36, height: 36, borderRadius: 10, border: '1px dashed #3f3f46', display: 'grid', placeItems: 'center' }}><span className="spin" style={{ width: 12, height: 12, borderRadius: '50%', border: '1.5px solid #52525b', borderTopColor: '#fff', display: 'block' }} /></span>}
      <span style={{ flex: 1, minWidth: 0 }}>
        {found ? <><div style={{ fontSize: 14, fontWeight: 500 }}>{m.name} <span style={{ fontSize: 9.5, letterSpacing: '0.06em', color: '#4ade80', fontWeight: 600, marginLeft: 4 }}>✓ VERIFIED</span></div><div style={{ fontSize: 12, color: '#a1a1aa' }}>{m.title} · {m.co} · {m.at}</div><div style={{ fontSize: 12, color: '#d4d4d8', marginTop: 3, lineHeight: 1.4 }}>{person(m).why}</div></>
          : <div style={{ fontSize: 13, color: '#71717a' }}>Looking for a {m.role.split(' · ')[0].toLowerCase()} in {m.role.split(' · ')[1]}…</div>}
      </span>
    </motion.div>
  )
}
