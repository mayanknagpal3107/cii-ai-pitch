/* Sample data for the admin portal. Every person and company here is fictional. */
import type { Health } from './ui'

export type SourceType = 'Website' | 'API' | 'App' | 'Upload' | 'Database' | 'Feed' | 'Video'
export type Source = {
  id: string; name: string; kind: 'Internal' | 'External'; type: SourceType; where: string; method: string
  every: string; last: string; next: string; docs: number; pri: 1 | 2 | 3 | 4 | 5; h: Health; on: boolean
  fresh: string; mask?: boolean; owner: string; runs: number[]; note?: string
}

const R = (ok = 1, n = 24) => Array.from({ length: n }, (_, i) => (ok === 0 && i > n - 3 ? 0 : ok === 2 && i % 7 === 3 ? 0.55 : 0.75 + ((i * 37) % 25) / 100))

export const SOURCES: Source[] = [
  { id: 'km', name: 'Knowledge Management', kind: 'Internal', type: 'Database', where: 'CII KM repository (reports, publications)', method: 'Database sync', every: 'Daily, 02:00', last: '6 h ago', next: 'in 18 h', docs: 18420, pri: 5, h: 'ok', on: true, fresh: 'Keep all; prefer last 3 years', owner: 'Knowledge Management team', runs: R() },
  { id: 'intel', name: 'Intelscribe', kind: 'Internal', type: 'Upload', where: 'Event audio uploaded by CII staff', method: 'Upload → transcribe → mask', every: 'On upload', last: '1 h ago', next: 'on next upload', docs: 2960, pri: 4, h: 'ok', on: true, fresh: 'Keep all; dated by event', mask: true, owner: 'Events team', runs: R() },
  { id: 'pa', name: 'Policy Advocacy', kind: 'Internal', type: 'Database', where: 'Representations, policy notes, talking points', method: 'Database sync', every: 'Every 6 h', last: '2 h ago', next: 'in 4 h', docs: 3215, pri: 5, h: 'ok', on: true, fresh: 'Prefer newest; flag older than 18 months', mask: true, owner: 'Policy team', runs: R() },
  { id: 'tend', name: 'Tenders (MyCII)', kind: 'Internal', type: 'API', where: 'MyCII tenders service', method: 'API pull', every: 'Every 15 min', last: '52 min ago', next: 'retrying in 3 min', docs: 41880, pri: 4, h: 'warn', on: true, fresh: 'Drop after closing date', owner: 'MyCII team', runs: R(2), note: 'MyCII API slow (p95 4.1 s). Last 3 pulls timed out and were retried.' },
  { id: 'gov', name: 'Government notifications', kind: 'Internal', type: 'Website', where: 'eGazette, DGFT, CBIC, BIS, MSME', method: 'Scrape + PDF read', every: 'Every 30 min', last: '9 min ago', next: 'in 21 min', docs: 12904, pri: 5, h: 'ok', on: true, fresh: 'Newest wins; superseded notices hidden', owner: 'Policy team', runs: R() },
  { id: 'ins', name: 'Insights videos', kind: 'Internal', type: 'Video', where: 'Uploaded in Admin › Content', method: 'Speech-to-text + on-screen text', every: 'On upload', last: 'Yesterday', next: 'on next upload', docs: 18, pri: 3, h: 'ok', on: true, fresh: 'Keep all', owner: 'Insights team', runs: R() },
  { id: 'b2b', name: 'CII Business Network', kind: 'Internal', type: 'API', where: 'MyCII member directory, B2B profiles', method: 'API pull', every: 'Hourly', last: '24 min ago', next: 'in 36 min', docs: 9240, pri: 4, h: 'ok', on: true, fresh: 'Live; hide inactive members', mask: true, owner: 'Membership team', runs: R() },
  { id: 'ev', name: 'CII Events', kind: 'Internal', type: 'API', where: 'CII events calendar', method: 'API pull', every: 'Every 6 h', last: '3 h ago', next: 'in 3 h', docs: 612, pri: 3, h: 'ok', on: true, fresh: 'Drop after event date', owner: 'Events team', runs: R() },
  { id: 'dgft', name: 'DGFT trade notices', kind: 'External', type: 'Website', where: 'dgft.gov.in', method: 'Scrape', every: 'Hourly', last: '31 min ago', next: 'in 29 min', docs: 4310, pri: 5, h: 'ok', on: true, fresh: 'Newest wins', owner: 'Policy team', runs: R() },
  { id: 'gaz', name: 'eGazette of India', kind: 'External', type: 'Website', where: 'egazette.gov.in', method: 'Scrape + PDF read', every: 'Every 2 h', last: '6 h ago', next: 'paused after 3 failures', docs: 7702, pri: 5, h: 'down', on: true, fresh: 'Newest wins', owner: 'Policy team', runs: R(0), note: 'Page layout changed on 14 Dec. 0 documents found in the last 3 runs. Selector needs updating.' },
  { id: 'cbic', name: 'CBIC circulars', kind: 'External', type: 'Website', where: 'cbic.gov.in', method: 'Scrape', every: 'Hourly', last: '44 min ago', next: 'in 16 min', docs: 5120, pri: 4, h: 'ok', on: true, fresh: 'Newest wins', owner: 'Policy team', runs: R() },
  { id: 'bis', name: 'BIS quality control orders', kind: 'External', type: 'Website', where: 'bis.gov.in', method: 'Scrape', every: 'Daily', last: '20 h ago', next: 'in 4 h', docs: 690, pri: 4, h: 'ok', on: true, fresh: 'Newest wins', owner: 'Policy team', runs: R() },
  { id: 'gem', name: 'GeM bids', kind: 'External', type: 'API', where: 'gem.gov.in', method: 'API pull', every: 'Every 30 min', last: '12 min ago', next: 'in 18 min', docs: 23110, pri: 4, h: 'ok', on: true, fresh: 'Drop after closing date', owner: 'MyCII team', runs: R() },
  { id: 'pib', name: 'PIB press releases', kind: 'External', type: 'Feed', where: 'pib.gov.in RSS', method: 'Feed', every: 'Every 15 min', last: '4 min ago', next: 'in 11 min', docs: 9860, pri: 3, h: 'ok', on: true, fresh: 'Keep 24 months', owner: 'Policy team', runs: R() },
  { id: 'cbam', name: 'EU CBAM guidance', kind: 'External', type: 'Website', where: 'taxation-customs.ec.europa.eu', method: 'Scrape', every: 'Weekly', last: '3 days ago', next: 'in 4 days', docs: 146, pri: 3, h: 'ok', on: true, fresh: 'Newest wins', owner: 'International team', runs: R() },
  { id: 'mycii-app', name: 'MyCII app content', kind: 'External', type: 'App', where: 'MyCII app (Android, iOS) public feed', method: 'App content API', every: 'Every 6 h', last: '5 h ago', next: 'in 1 h', docs: 1340, pri: 2, h: 'ok', on: true, fresh: 'Keep 12 months', owner: 'Digital team', runs: R() },
  { id: 'wbidc', name: 'WBIDC policies', kind: 'External', type: 'Website', where: 'wbidc.com', method: 'Scrape', every: 'Weekly', last: '12 days ago', next: 'paused', docs: 88, pri: 2, h: 'paused', on: false, fresh: 'Newest wins', owner: 'Eastern Region', runs: R() },
  { id: 'news', name: 'Allowed news and research sites', kind: 'External', type: 'Website', where: '14 domains on the allowlist', method: 'Live web search (allowlist only)', every: 'Live, per question', last: 'Live', next: 'Live', docs: 0, pri: 1, h: 'ok', on: true, fresh: 'Marked as unverified in answers', owner: 'CII AI team', runs: R() },
]

export type Api = { id: string; name: string; cat: string; dir: 'In' | 'Out' | 'Both'; h: Health; p95: number; err: number; calls: number; last: string; note?: string; spark: number[]; plan?: boolean }
const S = (b: number, j = 1) => Array.from({ length: 16 }, (_, i) => b + Math.round(Math.sin(i * 1.3 + b) * b * 0.18 * j) + (j > 2 && i > 12 ? b * 1.6 : 0))
export const APIS: Api[] = [
  { id: 'mycii', name: 'MyCII (CAM portal)', cat: 'CII systems', dir: 'Both', h: 'warn', p95: 4100, err: 2.8, calls: 18420, last: '52 min ago', note: 'Slow responses since 13:10. Answers fall back to cached member data.', spark: S(900, 3) },
  { id: 'members', name: 'Membership directory', cat: 'CII systems', dir: 'In', h: 'ok', p95: 310, err: 0.1, calls: 1240, last: '3 min ago', note: 'Validates membership numbers before company seats switch on', spark: S(300) },
  { id: 'bedrock', name: 'Amazon Bedrock', cat: 'AI', dir: 'Out', h: 'ok', p95: 2300, err: 0.2, calls: 62110, last: 'Live', note: 'Mumbai region (ap-south-1)', spark: S(2200) },
  { id: 'search', name: 'Vector search (OpenSearch)', cat: 'AI', dir: 'Out', h: 'ok', p95: 140, err: 0, calls: 88400, last: 'Live', spark: S(130) },
  { id: 'razorpay', name: 'Razorpay', cat: 'Payments', dir: 'Both', h: 'ok', p95: 620, err: 0.4, calls: 312, last: '18 min ago', note: 'Webhooks: 41 payments, 3 failed mandates today', spark: S(600) },
  { id: 'ses', name: 'Email (Amazon SES)', cat: 'Messaging', dir: 'Out', h: 'ok', p95: 210, err: 0.3, calls: 4620, last: '1 min ago', note: 'ask@ciiai.in inbound + intros + digests', spark: S(200) },
  { id: 'wa', name: 'WhatsApp Business', cat: 'Messaging', dir: 'Both', h: 'ok', p95: 480, err: 0.6, calls: 9310, last: 'Live', note: 'Access token expires in 9 days', spark: S(460) },
  { id: 'tg', name: 'Telegram bot', cat: 'Messaging', dir: 'Both', h: 'ok', p95: 260, err: 0.1, calls: 1180, last: 'Live', spark: S(250) },
  { id: 'otp', name: 'SMS OTP gateway', cat: 'Sign-in', dir: 'Out', h: 'ok', p95: 1900, err: 1.1, calls: 2240, last: '1 min ago', spark: S(1800) },
  { id: 'google', name: 'Google sign-in', cat: 'Sign-in', dir: 'In', h: 'ok', p95: 380, err: 0, calls: 860, last: '2 min ago', spark: S(380) },
  { id: 'linkedin', name: 'LinkedIn sign-in', cat: 'Sign-in', dir: 'In', h: 'ok', p95: 540, err: 0.2, calls: 410, last: '9 min ago', spark: S(520) },
  { id: 'gem', name: 'GeM', cat: 'Data', dir: 'In', h: 'ok', p95: 890, err: 0.5, calls: 48, last: '12 min ago', spark: S(880) },
  { id: 'gdrive', name: 'Google Drive', cat: 'Member connectors', dir: 'In', h: 'ok', p95: 430, err: 0.1, calls: 620, last: '6 min ago', spark: S(420) },
  { id: 'm365', name: 'Microsoft 365', cat: 'Member connectors', dir: 'In', h: 'ok', p95: 510, err: 0.2, calls: 380, last: '11 min ago', spark: S(500) },
  { id: 'tally', name: 'Tally', cat: 'Member connectors', dir: 'In', h: 'paused', p95: 0, err: 0, calls: 0, last: 'Not started', note: 'Planned for Q2 2027 with the Intelligence plan', spark: S(10), plan: true },
]

export const SERVICES: { n: string; d: string; h: Health; up: number; ms: number; bad?: number[]; warn?: number[] }[] = [
  { n: 'Member app (web)', d: 'ciiai.cii.in', h: 'ok', up: 99.98, ms: 180 },
  { n: 'Answer engine', d: 'Retrieval, ranking, answer writing', h: 'ok', up: 99.94, ms: 3800, warn: [41] },
  { n: 'Model gateway', d: 'Amazon Bedrock, Mumbai', h: 'ok', up: 99.97, ms: 2300 },
  { n: 'Vector search', d: 'OpenSearch, 1.2 M passages', h: 'ok', up: 100, ms: 140 },
  { n: 'Ingestion workers', d: '18 sources, 312 runs today', h: 'warn', up: 99.2, ms: 0, warn: [57, 58, 59], bad: [22] },
  { n: 'PII masking', d: 'Self-hosted model, India region', h: 'ok', up: 99.99, ms: 420 },
  { n: 'Messaging', d: 'Email, WhatsApp, Telegram', h: 'ok', up: 99.95, ms: 300 },
  { n: 'Sign-in', d: 'OTP, Google, LinkedIn', h: 'ok', up: 99.9, ms: 1900, bad: [12] },
]

export const MODELS = [
  { id: 'sonnet', n: 'Claude Sonnet', by: 'Anthropic', where: 'Bedrock', in: 0.25, out: 1.25, note: 'Best answers, reasoning, Hindi' },
  { id: 'haiku', n: 'Claude Haiku', by: 'Anthropic', where: 'Bedrock', in: 0.08, out: 0.4, note: 'Fast and cheap' },
  { id: 'nova', n: 'Amazon Nova Pro', by: 'Amazon', where: 'Bedrock', in: 0.07, out: 0.27, note: 'Low cost, multimodal' },
  { id: 'llama', n: 'Meta Llama', by: 'Meta', where: 'Bedrock', in: 0.06, out: 0.08, note: 'Open weights' },
  { id: 'mistral', n: 'Mistral Large', by: 'Mistral', where: 'Bedrock', in: 0.17, out: 0.5, note: 'Open weights, EU' },
  { id: 'local', n: 'Sovereign model', by: 'Self-hosted', where: 'India region', in: 0, out: 0, note: 'Masks PII; can answer sensitive sources' },
  { id: 'gemini', n: 'Gemini Flash (today)', by: 'Google', where: 'External API', in: 0.03, out: 0.21, note: 'Current POC model, being retired' },
] as const

export const TASKS = [
  { t: 'Member answers', d: 'Ask CII AI and all advisors', m: 'sonnet', fb: 'nova' },
  { t: 'B2B matchmaking', d: 'Network advisor, who to meet and why', m: 'sonnet', fb: 'haiku' },
  { t: 'Sensitive sources', d: 'Intelscribe, Policy Advocacy, member data', m: 'local', fb: 'local' },
  { t: 'Chat titles and memory', d: 'Conversation titles, compression', m: 'haiku', fb: 'nova' },
  { t: 'Ingestion', d: 'Summaries, tags, sector mapping of new documents', m: 'nova', fb: 'llama' },
  { t: 'Quality checks', d: 'Grades a sample of answers every hour', m: 'sonnet', fb: 'mistral' },
]

export const PROMPTS = [
  ['Answer composition', 'Answers', 'v7', 'v7', '12 Dec'], ['B2B matchmaking agent', 'Network', 'v3', 'v2', '11 Dec'], ['B2B external grounding', 'Network', 'v1', 'v1', '2 Dec'],
  ['Conversation compression', 'Memory', 'v6', 'v6', '28 Nov'], ['Conversation title', 'Memory', 'v5', 'v3', '9 Dec'], ['Guardrails: politics and religion', 'Safety', 'v4', 'v4', '20 Nov'],
] as const

export const COMPANIES = [
  { n: 'Gupta Precision Forgings', city: 'Faridabad', no: 'NR/48213', m: 'ok' as Health, plan: 'Connect', seats: 20, used: 12, admin: 'Rakesh Gupta', tok: 64 },
  { n: 'Shakti Polymers', city: 'Pune', no: 'WR/22871', m: 'ok' as Health, plan: 'Plus', seats: 10, used: 9, admin: 'Neha Kulkarni', tok: 81 },
  { n: 'Meridian Textiles', city: 'Tiruppur', no: 'SR/30544', m: 'ok' as Health, plan: 'Connect', seats: 25, used: 11, admin: 'Karthik Raman', tok: 22 },
  { n: 'Konark Agro Foods', city: 'Guwahati', no: 'ER/11902', m: 'ok' as Health, plan: 'Plus', seats: 5, used: 5, admin: 'Bidisha Das', tok: 97 },
  { n: 'Vasudha Solar Components', city: 'Ahmedabad', no: 'WR/40177', m: 'warn' as Health, plan: 'Connect', seats: 15, used: 3, admin: 'Hardik Shah', tok: 8 },
  { n: 'Northstar Castings', city: 'Ludhiana', no: 'NR/19364', m: 'down' as Health, plan: 'Plus', seats: 8, used: 8, admin: 'Gurpreet Sandhu', tok: 0 },
]

export const PEOPLE = [
  { n: 'Rakesh Gupta', c: 'Gupta Precision Forgings', plan: 'Connect', via: 'Company', tok: 14_20_000, cap: 20_00_000, cost: 118, last: 'Today' },
  { n: 'Bidisha Das', c: 'Konark Agro Foods', plan: 'Plus', via: 'Company', tok: 9_70_000, cap: 10_00_000, cost: 64, last: 'Today' },
  { n: 'Sameer Joshi', c: 'Joshi Auto Parts', plan: 'Connect', via: 'Direct', tok: 18_90_000, cap: 20_00_000, cost: 152, last: 'Today' },
  { n: 'Lata Menon', c: 'Coastline Seafoods', plan: 'Plus', via: 'Direct', tok: 4_10_000, cap: 10_00_000, cost: 29, last: 'Yesterday' },
  { n: 'Imran Qureshi', c: 'Qureshi Leather Works', plan: 'Connect', via: 'Direct', tok: 7_80_000, cap: 20_00_000, cost: 61, last: '2 days ago' },
  { n: 'Neha Kulkarni', c: 'Shakti Polymers', plan: 'Plus', via: 'Company', tok: 6_30_000, cap: 10_00_000, cost: 44, last: 'Today' },
]

export const ADMINS = [
  { n: 'Ananya Rao', role: 'Admin', perms: ['All pages'], on: true },
  { n: 'Vikram Mehta', role: 'Admin', perms: ['All pages'], on: true },
  { n: 'Farah Siddiqui', role: 'Sub-admin', perms: ['Content', 'Consent', 'Prompts'], on: true },
  { n: 'Arjun Nair', role: 'Sub-admin', perms: ['Data sources', 'Integrations'], on: true },
  { n: 'Meera Pillai', role: 'Sub-admin', perms: ['Members', 'Plans and revenue'], on: false },
]

export const PERMS = ['Overview', 'Platform', 'Models', 'Data sources', 'Integrations', 'Plans and revenue', 'Members', 'Companies', 'Content', 'Consent', 'Prompts', 'Bot review']
