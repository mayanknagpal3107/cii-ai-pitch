import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Monitor, X } from 'lucide-react'
import { useNarrow } from './kit'

/** Phone-only notice (Mayank, 17 Dec): the mobile version is not optimised yet. Dismissed once per visit. */
const KEY = 'cii-mobile-notice'
export default function MobileNotice() {
  const narrow = useNarrow(860)
  const [shown, setShown] = useState(false)
  useEffect(() => { if (narrow && !sessionStorage.getItem(KEY)) { const id = setTimeout(() => setShown(true), 1200); return () => clearTimeout(id) } setShown(false) }, [narrow])
  const close = () => { sessionStorage.setItem(KEY, '1'); setShown(false) }
  return (
    <AnimatePresence>{shown && (
      <motion.div className="m-notice" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
        <span className="m-notice-ic"><Monitor size={15} /></span>
        <span style={{ flex: 1 }}><b style={{ fontWeight: 500 }}>Mobile version not optimised yet.</b> Some screens may look off on a phone. For the full experience, open CII AI on a laptop or desktop.</span>
        <button className="m-notice-x" aria-label="Dismiss notice" onClick={close}><X size={15} /></button>
      </motion.div>
    )}</AnimatePresence>
  )
}
