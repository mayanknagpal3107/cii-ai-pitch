import type { AdvisorId } from './advisors'

/* sample chats for the persona; titles echo real questions members ask on the current portal */
export type Chat = { id: string; title: string; who: AdvisorId; last: string; when: string; group: 'Today' | 'Yesterday' | 'This week' | 'Earlier'; pinned?: boolean; unread?: boolean; status?: 'running' | 'needs-you' | 'waiting'; sub?: string }
export const CHATS: Chat[] = [
  { id: 'c1', title: 'US tariffs and CBAM for auto components', who: 'cii', last: 'Here is your 6-step plan, with the CBAM report due 31 Jan.', when: '9:05 AM', group: 'Today', pinned: true, status: 'running', sub: 'Drafting CBAM brief · 2 of 3' },
  { id: 'c2', title: 'BIS QCO for forged flanges', who: 'niti', last: 'Start certification this week to make 1 March.', when: '8:40 AM', group: 'Today', pinned: true, unread: true, status: 'needs-you', sub: 'Approve the compliance plan' },
  { id: 'c3', title: 'Railway coupler tender, ₹2.4 Cr', who: 'nivida', last: 'Draft bid is ready. 2 documents need your signature.', when: '8:12 AM', group: 'Today', unread: true, status: 'running', sub: 'Pre-filling bid · 14 of 17' },
  { id: 'c4', title: 'Pune precision component buyers', who: 'setu', last: 'Anita Kulkarni accepted your intro.', when: 'Yesterday', group: 'Yesterday', pinned: true, status: 'waiting', sub: 'Waiting on Anita Kulkarni' },
  { id: 'c5', title: 'Haryana forging unit schemes', who: 'niti', last: 'You qualify for 2 of 5 schemes.', when: 'Yesterday', group: 'Yesterday' },
  { id: 'c6', title: 'Friday check-in: Q1 goals', who: 'saathi', last: 'You are 2 of 3 goals on track.', when: 'Fri', group: 'This week' },
  { id: 'c7', title: 'Delhi forging and casting simulation', who: 'setu', last: '3 members in NCR work on casting simulation.', when: 'Thu', group: 'This week' },
  { id: 'c8', title: 'Germany vs Italy for flanges', who: 'vyapar', last: 'Market report ready: Germany first, Italy next.', when: 'Wed', group: 'This week' },
  { id: 'c9', title: 'CII events in Delhi NCR', who: 'cii', last: '4 events in the next 30 days match you.', when: '8 Dec', group: 'Earlier' },
  { id: 'c10', title: 'Export readiness score', who: 'vyapar', last: 'Score 72/100. Packaging and docs are the gaps.', when: '5 Dec', group: 'Earlier' },
]

/** Small status mark used in the sidebar and chat list. */
export const STATUS_LABEL = { running: 'Working', 'needs-you': 'Needs you', waiting: 'Waiting on someone' } as const
