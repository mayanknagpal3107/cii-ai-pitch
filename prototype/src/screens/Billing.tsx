import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { CreditCard, Check, Download, Printer, X, Pencil, RefreshCw, Zap, Info, ArrowRight } from 'lucide-react'
import { usePlan, inr, lakh } from '../ui/plan'
import { rise, stagger, spring, ease } from '../ui/kit'
import type { Route } from '../App'

/* Member billing: plan overview with auto-pay, plan history, top-up history and GST invoices.
   Mirrors the live portal's Billing & Payments tabs. Sample records for the sample member. */

type Tab = 'overview' | 'history' | 'topups' | 'invoices'
type Inv = { no: string; date: string; what: string; amt: number; mode: string; st: 'Paid' | 'Refunded' | 'Failed' }

const TOPUPS = [
  { date: '10 Dec 2026', tok: 5_00_000, amt: 499, left: 1_20_000, carry: 'Carries over on renewal' },
  { date: '30 Oct 2026', tok: 2_00_000, amt: 249, left: 0, carry: 'Used up' },
]
const gst = (amt: number) => { const base = amt / 1.18; return { base, cgst: (amt - base) / 2, sgst: (amt - base) / 2 } }

export default function Billing({ go }: { go?: (r: Route) => void }) {
  const pl = usePlan()
  const [tab, setTab] = useState<Tab>('overview')
  const [auto, setAuto] = useState(false)
  const [inv, setInv] = useState<Inv | null>(null)
  const [gstin, setGstin] = useState({ name: 'Gupta Precision Forgings Pvt Ltd', no: '06ABCDE1234F1Z5', addr: 'Plot 42, Sector 24, Faridabad, Haryana 121005' })
  const [editGst, setEditGst] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (t: string) => { setToast(t); setTimeout(() => setToast(null), 2800) }
  const info = pl.info
  const paid = info.m !== null && info.m > 0
  const price = info.y ?? 0

  const HIST = [
    ...(paid ? [{ date: '20 Nov 2026', what: `${info.name} · Yearly`, amt: price, st: 'Active', win: ['20 Nov 2026', '20 Nov 2027'], ref: 'pay_Q8x2…7Fd', mode: 'UPI' }] : []),
    { date: '6 Nov 2026', what: 'CII AI Plus · Monthly', amt: 750, st: 'Ended', win: ['6 Nov 2026', '20 Nov 2026'], ref: 'pay_P1m9…2Ka', mode: 'Card ····4021', note: 'Upgraded to Connect, unused days credited' },
    { date: '23 Oct 2026', what: 'CII AI Plus · 14-day trial', amt: 0, st: 'Converted', win: ['23 Oct 2026', '6 Nov 2026'], ref: 'trial', mode: 'No payment' },
  ]
  const INV: Inv[] = [
    { no: 'CIIAI/26-27/05106', date: '10 Dec 2026', what: 'Token top-up, 5 lakh', amt: 499, mode: 'UPI', st: 'Paid' },
    ...(paid ? [{ no: 'CIIAI/26-27/04812', date: '20 Nov 2026', what: `${info.name}, yearly`, amt: price, mode: 'UPI', st: 'Paid' as const }] : []),
    { no: 'CIIAI/26-27/03377', date: '6 Nov 2026', what: 'CII AI Plus, monthly', amt: 750, mode: 'Card ····4021', st: 'Paid' },
    { no: 'CIIAI/26-27/03378', date: '20 Nov 2026', what: 'Credit for unused Plus days', amt: -350, mode: 'Adjusted', st: 'Refunded' },
  ]

  return (
    <div className="page">
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
          <div style={{ flex: 1 }}>
            <h1 className="h1"><span className="gtext">Billing and invoices</span></h1>
            <p className="sub">Your plan, what you have paid for, top-ups and GST invoices.</p>
          </div>
          <button className="btn ghost sm" onClick={() => go?.('plans')}>Change plan <ArrowRight size={13} /></button>
        </motion.div>

        <motion.div variants={rise} className="seg" style={{ marginBottom: 16 }}>
          {([['overview', 'Overview'], ['history', 'Plan history'], ['topups', 'Top-ups'], ['invoices', 'Invoices']] as const).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{tab === k && <motion.span layoutId="bl-t" className="seg-pill" transition={spring} />}{l}</button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}>
            {tab === 'overview' && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
                  <div className="card" style={{ padding: 18 }}>
                    <div className="meta">Current plan</div>
                    <div style={{ fontSize: 20, fontWeight: 500, margin: '4px 0 2px' }}>{info.name}</div>
                    <div className="muted" style={{ fontSize: 13 }}>{paid ? `${inr(price)} a year` : info.m === 0 ? 'Free' : 'Price set by CII'}</div>
                  </div>
                  <div className="card" style={{ padding: 18 }}>
                    <div className="meta">Status</div>
                    <div style={{ fontSize: 20, fontWeight: 500, margin: '4px 0 2px', display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--green)' }} />Active</div>
                    <div className="muted" style={{ fontSize: 13 }}>Auto-pay {auto ? 'on · UPI' : 'off'}</div>
                  </div>
                  <div className="card" style={{ padding: 18 }}>
                    <div className="meta">{auto ? 'Next charge' : 'Plan ends'}</div>
                    <div style={{ fontSize: 20, fontWeight: 500, margin: '4px 0 2px' }}>20 Nov 2027</div>
                    <div className="muted" style={{ fontSize: 13 }}>{auto ? inr(price) + ' will be charged' : 'Renew before this date to keep your chats'}</div>
                  </div>
                </div>

                <div className="card" style={{ padding: 18, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', background: auto ? '#f3f7ff' : '#fffaf0', borderColor: auto ? '#cfdcf5' : '#f5deb0' }}>
                  <span style={{ width: 40, height: 40, borderRadius: 12, background: auto ? 'var(--cii)' : '#f59e0b', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>{auto ? <Check size={18} /> : <RefreshCw size={18} />}</span>
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ fontWeight: 500 }}>{auto ? 'Auto-pay is on' : 'Auto-pay is off'}</div>
                    <div className="muted" style={{ fontSize: 13 }}>{auto ? 'Your plan renews on 20 Nov 2027 through your UPI auto-pay mandate. You can cancel any time.' : 'Your e-mandate was cancelled. Turn auto-pay on so your plan doesn’t lapse, or pay when it is due.'}</div>
                  </div>
                  <button className={'btn sm ' + (auto ? 'ghost' : 'primary')} onClick={() => { setAuto(a => !a); say(auto ? 'Auto-pay cancelled. Your plan stays active until 20 Nov 2027.' : 'UPI auto-pay set up through Razorpay') }}>{auto ? 'Cancel auto-pay' : 'Turn on auto-pay'}</button>
                </div>

                <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 }}>
                  <div className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}><Zap size={15} color="var(--cii)" /><span style={{ fontWeight: 500, flex: 1 }}>Tokens this month</span><span className="meta">Resets 20 Dec</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{lakh(Math.min(pl.used, info.tokens))} used</span><span className="muted">of {lakh(info.tokens)}</span></div>
                    <div className="bar" style={{ height: 6, margin: '6px 0 12px' }}><motion.i initial={{ width: 0 }} animate={{ width: pl.pct * 100 + '%' }} transition={{ duration: 0.8, ease }} style={{ background: pl.pct > 0.85 ? 'var(--cii-red)' : 'var(--cii)' }} /></div>
                    {[['Weekly limit', `${Math.round(pl.weekPct * 100)}% used · resets ${pl.weekReset}`], ['Billing period', '20 Nov 2026 to 20 Nov 2027'], ['Top-up tokens left', lakh(TOPUPS[0].left)], ['Last charge attempt', auto ? 'Scheduled 20 Nov 2027' : 'Not attempted']].map(([a, b]) => (
                      <div key={a} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '7px 0', borderTop: '1px solid var(--line-2)' }}><span className="muted">{a}</span><span>{b}</span></div>
                    ))}
                  </div>
                  <div className="card" style={{ padding: 18 }}>
                    <div style={{ fontWeight: 500, marginBottom: 10 }}>Included in {info.short}</div>
                    {[`${lakh(info.tokens)} tokens a month`, info.history, info.upload, ...info.features.slice(0, 4)].map(f => (
                      <div key={f} style={{ display: 'flex', gap: 8, fontSize: 13, padding: '5px 0' }}><Check size={14} color="var(--green)" style={{ flex: 'none', marginTop: 2 }} />{f}</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'history' && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div className="stack-m" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
                  {[[inr(HIST.reduce((a, h) => a + h.amt, 0)), 'Paid for plans so far'], [String(HIST.length), 'Plan records'], [auto ? '0' : '1', 'Auto-pay mandates cancelled']].map(([v, l]) => (
                    <div key={l} className="card" style={{ padding: 18 }}><div className="big-num" style={{ fontSize: 24 }}>{v}</div><div className="meta">{l}</div></div>
                  ))}
                </div>
                <div className="card" style={{ overflow: 'hidden' }}>
                  {HIST.map((h, i) => (
                    <div key={h.date + h.what} className="stack-m" style={{ display: 'grid', gridTemplateColumns: '120px minmax(0,1.4fr) 100px 120px minmax(0,1fr)', gap: 14, padding: 16, borderTop: i ? '1px solid var(--line-2)' : 'none', alignItems: 'start' }}>
                      <span style={{ fontSize: 13 }}>{h.date}</span>
                      <span><span style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>{h.what}</span><span className="meta" style={{ display: 'block' }}>Ref {h.ref} · {h.mode}</span>{h.note && <span className="muted" style={{ fontSize: 12 }}>{h.note}</span>}</span>
                      <span style={{ fontSize: 14 }}>{h.amt ? inr(h.amt) : 'Free'}</span>
                      <span><span className={'chip ' + (h.st === 'Active' ? 'green' : 'line')} style={{ height: 22, fontSize: 11.5 }}>{h.st}</span></span>
                      <span style={{ fontSize: 12.5, borderLeft: '2px solid var(--line)', paddingLeft: 10 }}><span className="muted">From</span> {h.win[0]}<br /><span className="muted">To</span> {h.win[1]}</span>
                    </div>
                  ))}
                </div>
                <div className="muted" style={{ fontSize: 12.5, display: 'flex', gap: 8 }}><Info size={14} style={{ flex: 'none', marginTop: 2 }} /> Shows trials, billing periods, payment references, auto-pay state and changes between plans.</div>
              </div>
            )}

            {tab === 'topups' && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ fontWeight: 500 }}>Need more tokens this month?</div>
                    <div className="muted" style={{ fontSize: 13 }}>Top-ups open once this month’s {lakh(info.tokens)} run out. Unused top-up tokens carry over only when you renew.</div>
                  </div>
                  <button className="btn primary sm" disabled={pl.left > 0} title={pl.left > 0 ? `${lakh(pl.left)} tokens still left this month` : ''} onClick={() => say('Top-up of 5 lakh tokens added')}>Buy 5 lakh tokens · ₹499</button>
                </div>
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div className="adm-row adm-th" style={{ gridTemplateColumns: '120px minmax(0,1fr) 90px minmax(0,1fr)' }}><span>Date</span><span>Tokens</span><span>Paid</span><span>Left</span></div>
                  {TOPUPS.map(t => (
                    <div key={t.date} className="adm-row" style={{ gridTemplateColumns: '120px minmax(0,1fr) 90px minmax(0,1fr)' }}>
                      <span>{t.date}</span><span>{lakh(t.tok)}</span><span>{inr(t.amt)}</span><span className="muted">{t.left ? lakh(t.left) + ' · ' : ''}{t.carry}</span>
                    </div>
                  ))}
                </div>
                <div className="meta">Top-up prices here are placeholders; CII sets them.</div>
              </div>
            )}

            {tab === 'invoices' && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <CreditCard size={18} color="var(--cii)" style={{ marginTop: 2 }} />
                  <div style={{ flex: '1 1 260px', fontSize: 13 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>Invoice details</div>
                    {editGst ? (
                      <div style={{ display: 'grid', gap: 8, marginTop: 8, maxWidth: 460 }}>
                        {([['name', 'Company name'], ['no', 'GSTIN'], ['addr', 'Billing address']] as const).map(([k, l]) => (
                          <label key={k} style={{ display: 'grid', gap: 4, fontSize: 12 }}><span className="muted">{l}</span><input className="input" value={gstin[k]} onChange={e => setGstin(g => ({ ...g, [k]: e.target.value }))} style={{ height: 36, padding: '0 10px', border: '1px solid var(--line)', borderRadius: 10 }} /></label>
                        ))}
                      </div>
                    ) : <div className="muted">{gstin.name} · GSTIN {gstin.no}<br />{gstin.addr}</div>}
                  </div>
                  <button className="btn ghost sm" onClick={() => { if (editGst) say('Invoice details saved. New invoices will use them.'); setEditGst(e => !e) }}>{editGst ? 'Save' : <><Pencil size={12} /> Edit</>}</button>
                </div>
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div className="adm-row adm-th" style={{ gridTemplateColumns: '150px 100px minmax(0,1fr) 90px 80px 90px' }}><span>Invoice</span><span>Date</span><span>For</span><span>Amount</span><span>Status</span><span /></div>
                  {INV.map(v => (
                    <div key={v.no} className="adm-row" style={{ gridTemplateColumns: '150px 100px minmax(0,1fr) 90px 80px 90px' }}>
                      <span className="meta">{v.no}</span><span>{v.date}</span><span className="ell">{v.what}</span><span>{v.amt < 0 ? '−' + inr(-v.amt) : inr(v.amt)}</span>
                      <span><span className={'chip ' + (v.st === 'Paid' ? 'green' : 'line')} style={{ height: 22, fontSize: 11 }}>{v.st}</span></span>
                      <button className="btn ghost sm" onClick={() => setInv(v)}><Download size={12} /> View</button>
                    </div>
                  ))}
                </div>
                <div className="meta">Prices include 18% GST. Invoices are issued by CII; layout and numbers here are samples.</div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {createPortal(<AnimatePresence>{inv && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setInv(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(10,20,40,.3)', zIndex: 80, display: 'grid', placeItems: 'center', padding: 20 }}>
          <motion.div onClick={e => e.stopPropagation()} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} transition={spring}
            style={{ width: 620, maxWidth: '100%', maxHeight: 'calc(100vh - 40px)', overflowY: 'auto', background: '#fff', borderRadius: 18, boxShadow: '0 24px 80px rgba(0,0,0,.22)', padding: 28, position: 'relative' }}>
            <button className="icon-btn" aria-label="Close" onClick={() => setInv(null)} style={{ position: 'absolute', top: 14, right: 14 }}><X size={18} /></button>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 18 }}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, color: 'var(--cii)', fontSize: 18 }}>CII AI</div><div className="muted" style={{ fontSize: 12 }}>Confederation of Indian Industry<br />GSTIN to be added by CII</div></div>
              <div style={{ textAlign: 'right', marginRight: 30 }}><div style={{ fontWeight: 600 }}>Tax invoice</div><div className="meta">{inv.no}</div><div className="meta">{inv.date}</div></div>
            </div>
            <div style={{ fontSize: 12.5, marginBottom: 16 }}><span className="meta">Billed to</span><br /><b style={{ fontWeight: 500 }}>{gstin.name}</b><br />GSTIN {gstin.no}<br /><span className="muted">{gstin.addr}</span></div>
            {(() => {
              const a = Math.abs(inv.amt), g = gst(a), f = (n: number) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              return (
                <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden', fontSize: 13 }}>
                  <div style={{ display: 'flex', padding: '10px 14px', background: 'var(--sunk)' }}><span style={{ flex: 1 }}>Description · SAC 998431</span><span>Amount</span></div>
                  <div style={{ display: 'flex', padding: '10px 14px' }}><span style={{ flex: 1 }}>{inv.what}</span><span>{f(g.base)}</span></div>
                  <div style={{ display: 'flex', padding: '6px 14px' }} className="muted"><span style={{ flex: 1 }}>CGST 9%</span><span>{f(g.cgst)}</span></div>
                  <div style={{ display: 'flex', padding: '6px 14px' }} className="muted"><span style={{ flex: 1 }}>SGST 9%</span><span>{f(g.sgst)}</span></div>
                  <div style={{ display: 'flex', padding: '10px 14px', borderTop: '1px solid var(--line)', fontWeight: 600 }}><span style={{ flex: 1 }}>Total {inv.amt < 0 ? 'credited' : 'paid'} · {inv.mode}</span><span>{f(a)}</span></div>
                </div>
              )
            })()}
            <div className="meta" style={{ marginTop: 10 }}>Sample invoice for the pitch prototype.</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn ghost sm" onClick={() => window.print()}><Printer size={13} /> Print</button>
              <button className="btn primary sm" onClick={() => { setInv(null); say('Invoice ' + inv.no + ' downloaded as PDF') }}><Download size={13} /> Download PDF</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>, document.body)}

      {createPortal(<AnimatePresence>{toast && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={spring}
          style={{ position: 'fixed', bottom: 24, left: '50%', translate: '-50% 0', background: '#141414', color: '#fff', padding: '11px 16px', borderRadius: 12, fontSize: 13.5, zIndex: 90, display: 'flex', gap: 8, alignItems: 'center' }}>
          <Check size={14} /> {toast}
        </motion.div>
      )}</AnimatePresence>, document.body)}
    </div>
  )
}

