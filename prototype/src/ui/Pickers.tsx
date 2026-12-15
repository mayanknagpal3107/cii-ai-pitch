import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Search, ChevronRight, X, Check, Sparkles } from 'lucide-react'
import { ease } from './kit'
import { HS_TREE, HS_FLAT, HS_COUNT, hsFind } from './profileOptions'

const pill = (on: boolean): React.CSSProperties => ({
  display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 12px', borderRadius: 999, fontSize: 13, fontWeight: 500, cursor: 'pointer',
  border: '1px solid ' + (on ? 'var(--ink)' : 'var(--line)'), background: on ? 'var(--ink)' : 'var(--panel)', color: on ? '#fff' : 'var(--ink)', whiteSpace: 'nowrap',
})
const inputStyle: React.CSSProperties = { flex: 1, border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: 13.5, height: 34 }

function SearchBox({ q, setQ, placeholder }: { q: string; setQ: (s: string) => void; placeholder: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 10, padding: '0 10px', background: 'var(--bg)' }}>
      <Search size={14} color="var(--mute)" />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={placeholder} style={inputStyle} />
      {q && <button onClick={() => setQ('')} aria-label="Clear search" style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex', padding: 0 }}><X size={13} /></button>}
    </div>
  )
}

/* ---------- HS codes: suggestions, search, browse by chapter ---------- */
export function HsPicker({ value, onChange, suggested }: { value: string[]; onChange: (v: string[]) => void; suggested: string[] }) {
  const [q, setQ] = useState('')
  const [browse, setBrowse] = useState(false)
  const [open, setOpen] = useState<string | null>('73')
  const toggle = (c: string) => onChange(value.includes(c) ? value.filter(x => x !== c) : [...value, c])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^hs\s*/, '')
    if (!s) return []
    return HS_FLAT.filter(h => h.code.replace('.', '').startsWith(s.replace('.', '')) || h.name.toLowerCase().includes(s) || (h.kw || '').includes(s) || h.chName.toLowerCase().includes(s)).slice(0, 6)
  }, [q])
  const Row = ({ code, name, sub }: { code: string; name: string; sub?: string }) => {
    const on = value.includes(code)
    return (
      <button onClick={() => toggle(code)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', padding: '8px 10px', border: 'none', borderRadius: 8, background: on ? 'var(--sunk)' : 'transparent', cursor: 'pointer', font: 'inherit' }}>
        <span style={{ width: 16, height: 16, borderRadius: 5, border: '1.5px solid ' + (on ? 'var(--ink)' : 'var(--line)'), background: on ? 'var(--ink)' : 'transparent', display: 'grid', placeItems: 'center', flex: 'none' }}>{on && <Check size={10} color="#fff" />}</span>
        <span style={{ font: '500 12px var(--mono)', minWidth: 58 }}>{code}</span>
        <span style={{ fontSize: 13, flex: 1 }}>{name}</span>
        {sub && <span className="meta" style={{ fontSize: 10.5 }}>{sub}</span>}
      </button>
    )
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="meta" style={{ fontSize: 10.5, display: 'flex', alignItems: 'center', gap: 6 }}><Sparkles size={11} /> SUGGESTED FROM YOUR SECTOR · TAP TO ADD</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[...suggested, ...value.filter(c => !suggested.includes(c))].map(c => { const h = hsFind(c)!; const on = value.includes(c); return (
            <button key={c} onClick={() => toggle(c)} style={pill(on)}>{on ? <Check size={12} /> : '+'} <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, opacity: 0.8 }}>{c}</span> {h.name.split(' of ')[0]}</button>
          ) })}
        </div>
      </div>
      <SearchBox q={q} setQ={setQ} placeholder={`Search ${HS_COUNT} HS codes, or describe what you make (try "crankshaft")`} />
      <AnimatePresence>
        {q && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column' }}>
            {results.length ? results.map(h => <Row key={h.code} code={h.code} name={h.name} sub={'Ch ' + h.ch} />)
              : <div className="muted" style={{ fontSize: 13, padding: '6px 10px' }}>No match in this sample. CII AI will find it from your description later.</div>}
          </motion.div>
        )}
      </AnimatePresence>
      {!q && (
        <button className="meta" onClick={() => setBrowse(b => !b)} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 4, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>
          <motion.span animate={{ rotate: browse ? 90 : 0 }} style={{ display: 'flex' }}><ChevronRight size={12} /></motion.span> Browse by chapter
        </button>
      )}
      <AnimatePresence>
        {browse && !q && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease }}
            style={{ overflow: 'hidden' }}>
            <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid var(--line-2)', borderRadius: 10, padding: 4 }}>
              {HS_TREE.map(c => (
                <div key={c.ch}>
                  <button onClick={() => setOpen(o => o === c.ch ? null : c.ch)} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 8px', border: 'none', background: 'none', cursor: 'pointer', font: 'inherit', textAlign: 'left' }}>
                    <motion.span animate={{ rotate: open === c.ch ? 90 : 0 }} style={{ display: 'flex' }}><ChevronRight size={12} /></motion.span>
                    <span style={{ font: '600 12px var(--mono)' }}>{c.ch}</span><span style={{ fontSize: 13 }}>{c.name}</span>
                    {c.items.some(i => value.includes(i.code)) && <span className="chip green" style={{ height: 18, fontSize: 10, marginLeft: 'auto' }}>{c.items.filter(i => value.includes(i.code)).length}</span>}
                  </button>
                  {open === c.ch && <div style={{ paddingLeft: 20 }}>{c.items.map(i => <Row key={i.code} code={i.code} name={i.name} />)}</div>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- long option lists: 3 suggestions, search, browse all ---------- */
export function SearchChips({ options, suggested, value, onChange, placeholder }: { options: string[]; suggested: string[]; value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter(x => x !== o) : [...value, o])
  const shown = q.trim() ? options.filter(o => o.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 10) : all ? options : [...new Set([...suggested, ...value])]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxHeight: all && !q ? 200 : undefined, overflowY: all && !q ? 'auto' : undefined }}>
        {shown.map(o => <button key={o} onClick={() => toggle(o)} style={pill(value.includes(o))}>{value.includes(o) ? <Check size={12} /> : '+'} {o}</button>)}
        {q && !shown.length && <span className="muted" style={{ fontSize: 13 }}>No match</span>}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ flex: 1 }}><SearchBox q={q} setQ={setQ} placeholder={placeholder} /></div>
        {!q && <button className="meta" onClick={() => setAll(a => !a)} style={{ border: 'none', background: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}>{all ? 'Show fewer' : `Browse all ${options.length}`}</button>}
      </div>
    </div>
  )
}
