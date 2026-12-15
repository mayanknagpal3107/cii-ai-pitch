import json, math, os
R='/home/claude/deck2/project'
IMG={'home':'6abfd23b1768d3aa345864458d7d155b','chat':'9e10ca0a36023f1f56209e0b58940076','today':'0be037b68e31fce147630c2a696f0ecd','ask':'a26d937bd098651b206e5ef5a38b5f76','connect':'8e7570750744e32e7376e869c32e5446','every':'5a255fe53067ce4f1eff2b69e9ac93c3','adv':'0cdd5b3cb93b51e135ab2a6986698d88','control':'242d50bef18df408a292f3b6af78fbc9','onb':'5e634c4d9d6bb33853163844ba53215f'}
img=lambda k:f'/_blob/{IMG[k]}'
PROTO='https://claude.ai/artifact/UkujViHJWqCnaVUzUfMG36'
slides={}; order=[]
def S(id, body, notes):
    order.append(id)
    slides[id]=f'<section id="{id}" class="s" data-transition="fade">\n{body}\n<aside>{notes}</aside>\n</section>\n'
def head(label,title,sub=None):
    return f'<div class="hd"><p class="lb">{label}</p><h2 class="h">{title}</h2>'+(f'<p class="sb">{sub}</p>' if sub else '')+'</div>'
def foot(src=''):
    return f'<div class="ft"><p class="fl">CII AI proposal</p>'+(f'<p class="fl">{src}</p>' if src else '')+'</div>'

def orb(size=520, step=24):
    R0=size/2-10; c=size/2; out=[]
    n=0
    y=c-R0
    while y<=c+R0+1:
        x=c-R0
        while x<=c+R0+1:
            d=math.hypot(x-c,y-c)
            if d<=R0:
                r=round(max(1.6, 6.2*(1-(d/R0)**2)**0.5),2)
                delay=round(1.6*d/R0,2)
                out.append(f'<circle cx="{round(x,1)}" cy="{round(y,1)}" r="{r}" fill="#0A0A0A"><animate attributeName="r" values="{r};{round(r*1.45,2)};{r}" dur="2.4s" begin="{delay}s" repeatCount="indefinite"/></circle>')
                n+=1
            x+=step
        y+=step
    return f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" role="img" aria-label="CII AI assistant figure, a sphere of softly pulsing dots">'+''.join(out)+'</svg>'

def svgicon(kind, col='#0A0A0A'):
    p={'tag':'<path d="M6 6h14l20 20-14 14L6 20z" fill="none" stroke="COL" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="14" r="2.5" fill="COL"/>',
       'hand':'<path d="M8 10h28M8 20h28M8 30h18" stroke="COL" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="31" r="5" fill="none" stroke="COL" stroke-width="3"/>',
       'compass':'<circle cx="22" cy="22" r="16" fill="none" stroke="COL" stroke-width="3"/><path d="M28 16l-4 10-8 2 4-10z" fill="COL"/>',
       'clock':'<circle cx="22" cy="22" r="16" fill="none" stroke="COL" stroke-width="3"/><path d="M22 13v10l7 4" stroke="COL" stroke-width="3" fill="none" stroke-linecap="round"/>'}[kind]
    return '<svg width="44" height="44" viewBox="0 0 44 44">'+p.replace('COL',col)+'</svg>'

# 1 cover
S('cover', f'''<div class="cv">
<div class="cvl">
<p class="lb">Proposal for the Confederation of Indian Industry · December 2026</p>
<h1 class="t1">CII AI: from answers to outcomes</h1>
<p class="ld">The next version of CII's AI platform for members and the CII team.</p>
</div>
<div class="cvr">{orb(560,32)}</div>
</div>''','Open simply. One line: CII AI today answers questions; the next version should deliver outcomes for members.')

# 2 agenda
ag=['The problem','Before and after','How AI use has changed','What others are doing','Our point of view','The experience','Plans, architecture and roadmap']
S('agenda', head('Agenda','What we will cover')+'<div class="ag">'+''.join(f'<div class="agi"><p class="agn">{i+1}</p><p class="agt">{t}</p></div>' for i,t in enumerate(ag))+'</div>'+foot(),'Seven parts. Problem first, then the shift, then our proposal and the plan.')

# 3 problems
pr=[('clock','Slow','Answers take several seconds. Live MyCII lookups add more wait.'),('compass','No point of view','It waits for a question. It never tells a member what matters this week.'),('hand','The member does the work','Find it, think of a question, read a long answer, then act alone.'),('tag','Pricing is unclear, not self-serve','Prices are not shown on the website. Members cannot sign up and pay on their own.')]
S('problem', head('1 · The problem','Today\'s platform has four problems')+'<div class="g4">'+''.join(f'<div class="pc" style="--i:{i}"><div class="ic">{svgicon(k)}</div><p class="pt">{t}</p><p class="pd">{d}</p></div>' for i,(k,t,d) in enumerate(pr))+'</div>'+foot('Source: our review of ciiai.cii.in and the 8 Dec 2026 briefing'),
'Keep it plain. Speed was CII\'s own second priority. The point of view and the work the member must do are the core design problem. Pricing came up in the room.')

# 4 evidence screenshots
S('today-shots', head('1 · The problem','What a member sees today')+f'''<div class="two">
<div class="shot"><img src="{img('home')}" alt="Current CII AI home page showing activity counters, a credits counter and a shelf of videos" style="width:800px;height:454px;object-fit:cover;border-radius:16px"><p class="cap">Home is a video shelf and a credit counter.</p></div>
<div class="shot"><img src="{img('chat')}" alt="Current CII AI new chat screen with an empty question box" style="width:800px;height:454px;object-fit:cover;border-radius:16px"><p class="cap">Ask starts from an empty box. No suggestions, no follow-ups.</p></div>
</div>'''+foot('Screenshots of ciiai.cii.in, December 2026. Personal details blurred.'),
'Real screenshots from the live platform. The knowledge behind it is strong; the experience puts all the effort on the member.')

# 5 pricing
slabs=[7700,12300,17000,23200,30900,38600,46300,61700,88200,114700,174200,206900,266200,314600,363000]
mx=max(slabs)
bars=''.join(f'<div class="bar" style="height:{max(6,round(380*v/mx))}px"></div>' for v in slabs)
S('pricing', head('1 · The problem','Pricing takes effort to understand')+f'''<div class="pr">
<div class="prl"><div class="bars">{bars}</div><p class="cap">Annual subscription for a primary member: 15 turnover slabs, from ₹7,700 to ₹3,63,000</p></div>
<div class="prr">
<p class="pi"><b>Entrance fee</b> by company size, ₹3,300 to ₹22,100</p>
<p class="pi"><b>Subscription</b> by turnover, 15 slabs</p>
<p class="pi"><b>GST</b> of 18% on top</p>
<p class="pi"><b>Extra regions</b> add 15%, divisions ₹10,000 to ₹25,000</p>
<p class="pi"><b>CII AI plans</b> are not on the website. They show only after login.</p>
<p class="pi"><b>Not self-serve:</b> no way to compare, sign up and pay online. Long term, it must be.</p>
</div></div>'''+foot('Source: CII Membership Dossier 2026; ciiai.cii.in public pages'),
'A member has to read a PDF dossier to work out membership, and cannot see AI plans before signing in. The ask: one page that shows what each plan gives, before login.')

# 6 before / after
before=['Find the link','Log in','Think of a question','Wait','Read a long answer','Copy it out','Follow up alone']
after=['Open WhatsApp or the app','See what matters today, already prepared','Approve the next step']
chips=lambda L,cls:''.join(f'<div class="ch {cls}" style="--i:{i}"><p class="cht">{t}</p></div>'+('<x-shape kind="arrow-right" class="arr"></x-shape>' if i<len(L)-1 else '') for i,t in enumerate(L))
S('before-after', head('2 · Before and after','From doing all the work to deciding')+f'''<div class="ba">
<div class="bar2"><p class="bal">Before</p><div class="row">{chips(before,'g')}</div><p class="bas">7 steps. The member does all of them.</p></div>
<div class="bar2"><p class="bal blue">After</p><div class="row">{chips(after,'b')}</div><p class="bas">3 steps. CII AI brings a point of view; the member decides.</p></div>
</div>'''+foot(),
'The heart of the pitch. Today the member pulls; tomorrow CII AI pushes what matters, prepared, and the member approves.')

# 7 shift
tl=[('2022','Chat box','Ask, get text'),('2023','Files','Upload a PDF, ask about it'),('2024','Voice','Talk instead of type'),('2025','Assistants','It remembers and does tasks'),('2026','Personal software','Widgets, shortcuts, my own home')]
S('shift', head('3 · How AI use has changed','People now expect AI to know them and act for them')+'<div class="tlw"><div class="tln"></div><div class="tl">'+''.join(f'<div class="tli" style="--i:{i}"><div class="tld"></div><p class="tly">{y}</p><p class="tlt">{a}</p><p class="tls">{b}</p></div>' for i,(y,a,b) in enumerate(tl))+'</div></div>'+
'''<div class="stats"><div class="st"><p class="sn">100M</p><p class="sd">weekly ChatGPT users in India, its second-largest market (Feb 2026)</p></div><div class="st"><p class="sn">#2</p><p class="sd">India is the second-largest market for the voice app Wispr Flow (May 2026)</p></div></div>'''+foot('Sources: Digit, 16 Feb 2026; TechCrunch, 9 May 2026'),
'Members already use ChatGPT and Gemini daily, and increasingly by voice. Their bar is set there.')

# 8 quote
S('quote', '''<div class="qw"><p class="qm">“</p><p class="qt">India is the ultimate stress test for voice AI.</p><p class="qa">Neil Shah, Vice President of Research, Counterpoint Research</p><p class="qs">Quoted in TechCrunch, 9 May 2026</p></div>''',
'Voice is not a feature for India, it is the front door. CII AI should be voice-first, in Hindi and English.')

# 9 governments
gv=[('India','IndiaAI Mission',['₹10,372 crore over five years','38,000 GPUs at a subsidised ₹65 an hour','Bhashini: 20 Indian languages, 350+ models']),('United States','USAi by GSA, August 2025',['Shared, secure AI for every federal agency, free to try','Chat, code and document summaries','Dashboards track use and guide adoption']),('Singapore','Pair for public officers',['About 80% of 150,000 officers have used it','20,000+ custom bots built by teams','AI literacy course for every officer'])]
S('governments', head('4 · What others are doing','Governments are putting AI in front of people')+'<div class="g3">'+''.join(f'<div class="gc" style="--i:{i}"><p class="gcn">{c}</p><p class="gct">{t}</p><ul class="ul">'+''.join(f'<li>{x}</li>' for x in L)+'</ul></div>' for i,(c,t,L) in enumerate(gv))+'</div>'+
'<div class="qline"><p class="ql">“USAi isn\'t just another tool, it\'s infrastructure for America\'s AI future.” <span class="qlb">David Shive, CIO, US General Services Administration</span></p></div>'+foot('Sources: PIB, 30 Dec 2025; GSA, 14 Aug 2025; Singapore MDDI, 6 Nov 2025'),
'The common thread: shared platforms, many task-specific bots, and measurement of use. CII can do the same for industry.')

# 10 msme
S('msme', head('4 · What others are doing','Indian MSMEs are ready for this')+'''<div class="g3n">
<div class="nb"><p class="nbn">57%</p><p class="nbd">of MSMEs see AI as core to growth</p></div>
<div class="nb"><p class="nbn">25%</p><p class="nbd">have already put AI into their operations</p></div>
<div class="nb"><p class="nbn">$490bn</p><p class="nbd">of value AI could unlock for Indian MSMEs</p></div>
</div>'''+foot('Sources: Vi Business MSME Growth Insights Study 2026; Google and India SME Forum, July 2026'),
'Demand is there. The gap is a trusted, simple tool built for their business. CII is that trusted brand.')

# 11 pov
pv=[('Lightning','Fast','First words in under a second. Answers that do not wait on slow lookups.'),('Lightbulb','Has a view','Tells each member what matters this week, for their products and region.'),('CheckCircle','Does the work','Drafts the report, the intro, the tender form. The member approves.')]
S('pov', head('5 · Our point of view','CII AI should come to the member with a view, not wait for a question')+'<div class="g3">'+''.join(f'<div class="pc" style="--i:{i}"><div class="ic"><x-icon name="{n}" class="xi"></x-icon></div><p class="pt">{t}</p><p class="pd">{d}</p></div>' for i,(n,t,d) in enumerate(pv))+'</div>'+foot(),
'Three principles, in the order CII ranked them: speed, relevance, then the experience that makes members come back.')

# 12 assistant
sk=[('Chat','Answers','Questions with sources'),('Users','Network','The right people in CII'),('GraduationCap','Mentor','Goals and check-ins'),('Book','Policy','Rules, schemes, compliance'),('Search','Tenders','Find, fit, pre-fill'),('Chart','Business','Markets, exports, reports')]
S('assistant', head('5 · Our point of view','One assistant. Skills, not characters.')+f'''<div class="asw"><div class="aso">{orb(440,28)}</div><div class="asl">'''+''.join(f'<div class="ski" style="--i:{i}"><x-icon name="{n}" class="xs"></x-icon><p class="skn">{a}</p><p class="skd">{b}</p></div>' for i,(n,a,b) in enumerate(sk))+'''</div></div><p class="note">Members never learn new names or logos. The same assistant switches skill as the question needs.</p>'''+foot(),
'Following feedback: no named characters. One calm, animated figure, like the dots in ChatGPT voice mode, and plain skill names.')

# 13-16 experience screens
def exp(id,title,k,alt,pts,notes):
    S(id, head('6 · The experience',title)+f'<div class="ex"><img src="{img(k)}" alt="{alt}" style="width:1180px;height:737px;object-fit:cover;border-radius:16px"><div class="exl">'+''.join(f'<div class="exi" style="--i:{i}"><p class="exn">{i+1}</p><p class="ext">{p}</p></div>' for i,p in enumerate(pts))+'</div></div>'+foot(f'Clickable prototype: <a href="{PROTO}">open it</a>. Sample member and data.'),notes)
exp('exp-today','A home that opens with what matters','today','Prototype Today screen with a policy change card, a tender countdown, new buyers, an event and EU demand',['A brief for this member, every morning','Policy, tenders, buyers and events in one view','Each card has a next step','Members arrange it their way'],'Show this live in the prototype. Point out that nothing here needed a question.')
exp('exp-ask','Answers that do the maths and the next step','ask','Prototype Ask screen showing a US duty calculator and a CBAM checklist with reminders',['Same question members ask today','Duty worked out for their own products','A checklist with dates and reminders','Sources cited; follow-ups and voice ready'],'Same real question as the live platform: US tariffs and CBAM for auto components. The answer is a working tool, not a paragraph.')
exp('exp-connect','Introductions that get replies','connect','Prototype Connect screen showing three scored matches and an introductions tracker',['Three strong matches, not 23 contacts','Why each one fits, with a score','Intro drafted for approval','Replies tracked, follow-up nudged'],'The current platform returns a long list with no location filter and no reply tracking.')
exp('exp-everywhere','One assistant, wherever members are','every','Prototype screen showing WhatsApp chat, a Chrome extension panel, phone widgets and CII ecosystem embeds',['WhatsApp, with voice notes','A browser helper that reads the page','Home-screen widgets','Inside MyCII, events and publications'],'Each surface is a module. It can ship alone or switch off.')

# 17 plans
pl=[('Every member','Included with CII membership',['Answers with sources','Morning brief','Policy alerts']),('Plus','For growing businesses',['Everything in Every member','Introductions and reply tracking','Reports and WhatsApp']),('Pro','For exporters and suppliers',['Everything in Plus','Tender pre-fill','Market reports and agents'])]
S('plans', head('7 · Plans','Simpler plans, fully self-serve')+'<div class="g3">'+''.join(f'<div class="plc{" hl" if i==1 else ""}" style="--i:{i}"><p class="pln">{n}</p><p class="plw">{w}</p><ul class="ul">'+''.join(f'<li>{x}</li>' for x in L)+'</ul></div>' for i,(n,w,L) in enumerate(pl))+'</div><p class="note">On the website, before login: compare, sign up and pay online. Prices and entitlements to agree with CII.</p>'+foot(),
'A proposal for discussion: three plans, readable in ten seconds, shown on the public site.')

# 18 architecture placeholder
S('architecture', head('7 · Architecture','Secure technical architecture')+'''<div class="ph"><p class="pht">Placeholder</p><p class="phd">The secure, modular architecture will be added here: one gateway for every channel, a model router, guardrails, the CII source registry and observability.</p></div>'''+foot(),
'Placeholder. To be filled with the architecture diagram.')

# 19 roadmap
rm=[('Q1 2027','Foundations',['New home and onboarding','Faster answers with sources','Control room v1']),('Q2 2027','Reach',['WhatsApp and widgets','Skills and marketplace','Reply tracking']),('Q3 2027','Depth',['Browser helper','Reminders and triggers','Market reports']),('Q4 2027','Agents',['Tender pre-fill','Embeds across CII','Local model option'])]
S('roadmap', head('7 · Roadmap','2027: something new for members every month', 'A starting point for discussion, not a committed schedule.')+'<div class="rmw"><div class="rml"></div><div class="rmg">'+''.join(f'<div class="rmi" style="--i:{i}"><div class="rmd"></div><p class="rmq">{q}</p><p class="rmt">{t}</p><ul class="ul sm">'+''.join(f'<li>{x}</li>' for x in L)+'</ul></div>' for i,(q,t,L) in enumerate(rm))+'</div></div>'+'<div class="ticks">'+''.join(f'<p class="tk">{m}</p>' for m in ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])+'</div>'+foot(),
'Monthly visible releases grouped into four quarters. Nadeem asked for continuous releases through 2027.')

# 20 why
wy=[('Clock','Triggers','Policy changes, tender deadlines, intro replies and event invites bring members back.'),('Star','Habit','A morning brief worth opening, on the channel each member prefers.'),('Globe','Reach','Widgets, WhatsApp and embeds put CII AI inside MyCII, events and publications.'),('Lock','Safer by design','Separate modules: smaller risk, clear access, an audit trail per module.')]
S('why', head('Why it wins','Why members will come back')+'<div class="g4">'+''.join(f'<div class="pc" style="--i:{i}"><div class="ic"><x-icon name="{n}" class="xi"></x-icon></div><p class="pt">{t}</p><p class="pd">{d}</p></div>' for i,(n,t,d) in enumerate(wy))+'</div><p class="note">General AI is free. CII wins with what only CII has: its knowledge, its policy access and its network.</p>'+foot(),
'Closing argument: differentiation, return triggers, reach across the CII ecosystem, and security through modular design.')

# 21 references
refs=[('PIB backgrounder on IndiaAI Mission, 30 Dec 2025','https://pib.gov.in/PressReleasePage.aspx?PRID=2209737'),('GSA launches USAi, 14 Aug 2025','https://www.gsa.gov/about-us/newsroom/news-releases/gsa-launches-usai-to-advance-white-house-americas-ai-action-plan-08142025'),('Singapore MDDI on AI tools in the public service, 6 Nov 2025','https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-progress-of-adopting-ai-tools-within-public-service/'),('TechCrunch: voice AI in India, 9 May 2026','https://techcrunch.com/2026/05/09/voice-ai-in-india-is-hard-wispr-flow-is-betting-on-it-anyway/'),('Digit: India has 100M weekly ChatGPT users, 16 Feb 2026','https://www.digit.in/news/general/india-has-100-mn-weekly-chatgpt-users-says-sam-altman.html'),('Vi Business MSME Growth Insights Study 2026 (via CXOToday)','https://cxotoday.com/daily-news/over-57-of-msmes-view-ai-as-a-vital-scale-driver-25-already-deploy-ai-tools/'),('Google and India SME Forum report, July 2026','https://www.exchange4media.com/digital-news/ai-adoption-by-msmes-likely-to-unlock-over-490-bn-google-india-sme-forum-report-156151.html'),('CII Membership Dossier 2026','https://www.cii.in/pdf/MembershipDossier2026.pdf')]
S('references', head('References','Sources')+'<div class="rf">'+''.join(f'<p class="rfi"><a href="{u}">{t}</a></p>' for t,u in refs)+'</div>'+foot(),'All figures in the deck come from these sources.')

# 22 next
S('next', '''<div class="cv"><div class="cvl"><p class="lb">Next steps</p><h1 class="t1">Let's shape the first release together</h1>
<div class="nx"><p class="nxi">1. Agree plans and what each includes</p><p class="nxi">2. Review admin and data flows with your team</p><p class="nxi">3. Confirm Q1 scope, timeline and commercials</p></div></div>
<div class="cvr">'''+orb(440,28)+'</div></div>','Close with three concrete next steps. Thank them and take questions.')

for k,v in slides.items(): open(f'{R}/slides/{k}.html','w').write(v)
print(order)
json.dump(order,open('/home/claude/deck2/order.json','w'))
