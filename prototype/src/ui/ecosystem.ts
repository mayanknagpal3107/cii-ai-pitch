import { Puzzle, Smartphone, MessageCircle, Send, Mail, Globe, LayoutGrid } from 'lucide-react'

/** Placeholder address for the pitch. Replace with the real one CII sets up. */
export const CII_EMAIL = 'ask@ciiai.in'

export const SURFACES = [
  { id: 'ext', I: Puzzle, t: 'CII Chrome extension', d: 'Pre-fills tenders and forms with your profile. Save or track any page, and get CII\'s point of view on it, right beside the page.', a: 'See it work', route: 'extension' as const },
  { id: 'app', I: Smartphone, t: 'CII app for iOS and Android', d: 'Talk in Hindi or English, Home screen widgets for tenders and deadlines, and alerts that matter.', a: 'Get the app' },
  { id: 'wa', I: MessageCircle, t: 'WhatsApp', d: 'Chat, voice notes, your morning brief and a weekly digest of your interests.', a: 'Connected', on: true },
  { id: 'tg', I: Send, t: 'Telegram', d: 'The same CII AI and digest, if your team prefers Telegram.', a: 'Connect' },
  { id: 'mail', I: Mail, t: 'Email CII AI', d: 'Email or forward anything, with attachments. CII AI replies when it has the context.', a: 'Open inbox', route: 'inbox' as const },
  { id: 'web', I: Globe, t: 'CII web app', d: 'ciiai.cii.in, the same account and chats in any browser.', a: 'Open', href: 'https://ciiai.cii.in' },
]
/** CII AI is built into other CII apps too (illustrative). */
export const INSIDE = [
  { I: LayoutGrid, t: 'MyCII', d: 'Ask about your membership, dues and benefits' },
  { I: LayoutGrid, t: 'CII Events', d: 'Who to meet at an event, and a recap after' },
  { I: LayoutGrid, t: 'CII Knowledge', d: 'Ask any report a question' },
]
