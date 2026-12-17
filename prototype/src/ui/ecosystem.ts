import { Puzzle, Smartphone, MessageCircle, Send, Mail, Globe, LayoutGrid, Plug } from 'lucide-react'

/** Placeholder address for the pitch. Replace with the real one CII sets up. */
export const CII_EMAIL = 'ask@ciiai.in'

export const SURFACES = [
  { id: 'ext', I: Puzzle, t: 'CII Chrome extension', x: '(Experimental feature, depends upon feasibility) · Roadmap: planned for Q3 2027', d: 'Fills tender and event forms with the details in your CII profile, never tax IDs or bank details. Save or track any page, and get CII\'s point of view on it.', a: 'See it work', route: 'extension' as const, g: 'apps' },
  { id: 'app', I: Smartphone, t: 'CII app for iOS and Android', d: 'Talk in Hindi or English, Home screen widgets for tenders and deadlines, and alerts that matter.', a: 'Get the app', route: 'mobile' as const, g: 'apps' },
  { id: 'wa', I: MessageCircle, t: 'WhatsApp', x: 'Roadmap: planned for Q2 2027', d: 'Chat, voice notes, your morning brief and a weekly digest of your interests.', a: 'Connected', on: true, route: 'mobile' as const, g: 'chat' },
  { id: 'tg', I: Send, t: 'Telegram', d: 'The same CII AI and digest, if your team prefers Telegram.', a: 'Connect', route: 'mobile' as const, g: 'chat' },
  { id: 'mail', I: Mail, t: 'Email CII AI', d: 'Email a question about CII, policy or tenders. A short text reply links you back to the same chat in CII AI.', a: 'Open inbox', route: 'inbox' as const, g: 'chat' },
  { id: 'web', I: Globe, t: 'CII web app', d: 'ciiai.cii.in, the same account and chats in any browser.', a: 'Open', href: 'https://ciiai.cii.in', g: 'apps' },
  { id: 'mcp', I: Plug, t: 'CII MCP Connector', d: 'Use CII AI inside the AI tools you already trust: Claude, ChatGPT or any MCP app, with your CII sign-in and plan.', a: 'Set up', route: 'connector' as const, g: 'ai' },
]
/** CII AI is built into other CII apps too (illustrative). */
export const INSIDE = [
  { I: LayoutGrid, t: 'MyCII', d: 'Ask about your membership, dues and benefits' },
  { I: LayoutGrid, t: 'CII Events', d: 'Who to meet at an event, and a recap after' },
  { I: LayoutGrid, t: 'CII Knowledge', d: 'Ask any report a question' },
]
