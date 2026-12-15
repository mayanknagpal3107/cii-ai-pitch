import json, os
R='/home/claude/cii-deck/project'
P='https://claude.ai/artifact/UkujViHJWqCnaVUzUfMG36'
slides={}
def S(id, body, notes, dark=False, extra=''):
    cls='slide dark' if dark else 'slide'
    slides[id]=f'<section id="{id}" class="{cls}" data-transition="fade" hidden{extra}>\n{body}\n<aside>{notes}</aside>\n</section>\n'
def top(kicker, title, sub=None):
    s=f'<div class="head"><p class="kicker">{kicker}</p><h2 class="t">{title}</h2>'
    if sub: s+=f'<p class="sub">{sub}</p>'
    return s+'</div>'
def foot(n):
    return f'<div class="foot"><p class="fl">CII AI · Product vision and 2027 direction</p><p class="fl">{n}</p></div>'

# 1 cover
S('cover', f'''<div class="beamline"></div>
<div class="cv">
<p class="kicker">Proposal for the Confederation of Indian Industry · 15 December 2026</p>
<h1 class="hero">From a chatbot to every member's <span class="grad">growth co-pilot</span></h1>
<p class="lead">CII AI, redesigned around the member: a personal home, expert advisors, the CII network, and a platform CII controls.</p>
</div>
<div class="foot"><p class="fl">Problems · Findings · Experience · Trust · Roadmap</p><p class="fl">Clickable prototype included</p></div>''',
'Open with the one-line idea: CII AI should stop being a chat box members have to find, and become a co-pilot that knows their business and connects them to CII. We will go problem first, then show the clickable prototype.')

# 2 framework
items=[('01','What you told us','The problems heard in the room'),('02','What we found','Design, technology and execution'),('03','The base experience','What a member meets today'),('04','What 2026 expects','How people now use AI'),('05','The proposed experience','Walkthrough of the prototype'),('06','Trust and architecture','Secure, modular, CII controlled'),('07','2027 roadmap','A discussion, not a fixed plan'),('08','Why it wins','Return, reach and security')]
cells=''.join(f'<div class="fw" style="--i:{i}"><p class="num">{a}</p><p class="fwt">{b}</p><p class="fws">{c}</p></div>' for i,(a,b,c) in enumerate(items))
S('framework', top('How we will walk through this','A problem-first story in eight steps')+f'<div class="grid4">{cells}</div>'+foot('02'),
'We follow the framework CII can test us against: their problems first, our findings through three lenses, the base experience, what users expect in 2026, then the proposed product, trust, roadmap and why it wins.')

# 3 heard
S('heard', top('01 · What you told us','Three problems were heard in the room')+'''<div class="row3">
<div class="card" style="--i:0"><p class="cn">Hidden</p><p class="ct">Members cannot find it, and those who do meet an empty chat box with no guidance.</p></div>
<div class="card" style="--i:1"><p class="cn">Gated</p><p class="ct">Security and access rules are unclear for members, guests and the internal team.</p></div>
<div class="card" style="--i:2"><p class="cn">Unclear value</p><p class="ct">Plans and pricing do not explain what a member gets for paying.</p></div>
</div>
<div class="band"><p class="bl">CII's own priority order</p><p class="bv">Accuracy <span class="m">›</span> Speed <span class="m">›</span> Security <span class="m">›</span> Admin control</p></div>
<div class="band"><p class="bl">Gaps the team named</p><p class="bv2">No quality tracking · no reply tracking on Connect · no memory across chats · web only · no agents</p></div>'''+foot('03'),
'Repeat their words back. Eshita set accuracy and intent first, then speed, security and control of admin operations. The team itself named the gaps on the second line.')

# 4 findings
def col(t,items,i):
    li=''.join(f'<li>{x}</li>' for x in items)
    return f'<div class="lens" style="--i:{i}"><p class="lt">{t}</p><ul class="ll">{li}</ul></div>'
S('findings', top('02 · What we found','We used the platform as a member would. Three lenses.')+'<div class="row3">'+
col('Design',['Blank chat as the home page','No follow-up prompts','Long text answers, few sources shown','Same screen for every member','Plans hidden behind the paywall'],0)+
col('Technology',['High latency from live MyCII fetches','One model, no routing','No answer quality tracking','No memory across chats','PII masking only in Intelscribe'],1)+
col('Execution',['No channels beyond the web app','No release rhythm members can feel','Connect requests sent with no follow-up','Admin cannot tune sources or models','No adoption funnel to steer by'],2)+
'</div>'+foot('04'),
'These are findings from using ciiai.cii.in ourselves and from the 8 December briefing. Keep it factual and generous: the platform is a working proof of concept, and the content behind it is the real asset.')

# 5 base
steps=[('Log in','Find the link, sign in'),('Empty box','Guess what to ask'),('Wait','Several seconds per answer'),('Read','A long paragraph'),('Dead end','No next step, start again')]
fl=''.join(f'<div class="st" style="--i:{i}"><p class="stn">{i+1}</p><p class="stt">{a}</p><p class="sts">{b}</p></div>' for i,(a,b) in enumerate(steps))
S('base', top('03 · The base experience','Today a member does all the work')+f'<div class="flow">{fl}</div>'+
'''<div class="quote"><p class="q">The knowledge is excellent. The experience asks the member to know what to ask, wait, and act alone.</p></div>'''+foot('05'),
'Walk the five steps of the current journey. The point: the intelligence sits behind an empty box. Members have to do the work of asking, interpreting and acting.')

# 6 evolution
ev=[('2022','Chat box','Ask a question, get text'),('2023','Chat with files','Upload a PDF, ask about it'),('2024','Voice and vision','Talk, show a photo'),('2025','Assistants and agents','It remembers and does tasks'),('2026','Personal software','Widgets, shortcuts, my own home')]
tl=''.join(f'<div class="ev" style="--i:{i}"><p class="evy">{y}</p><div class="dot"></div><p class="evt">{a}</p><p class="evs">{b}</p></div>' for i,(y,a,b) in enumerate(ev))
S('evolution', top('04 · What 2026 expects','How people use AI has moved beyond the chat box')+f'<div class="tlw"><div class="tline"></div><div class="tl">{tl}</div></div>'+
'''<div class="band"><p class="bl">In India especially</p><p class="bv2">Voice notes and Hinglish first · WhatsApp as the default interface · assistants that act, not just answer</p></div>'''+foot('06'),
'Members already use ChatGPT, Gemini and WhatsApp daily. Their bar is set there. In India voice and WhatsApp lead. In 2026 people expect AI to remember them, act for them and live in widgets and shortcuts, not only in a chat tab.')

# 7 expect
ex=[('Voice first','Speak in Hindi or English, see a live transcript'),('Knows me','My company, products and goals, with consent'),('My home','Widgets I choose, arranged my way'),('Answers that act','Reports, slides and intros, not paragraphs'),('Everywhere','WhatsApp, Chrome, phone widgets'),('Experts on call','Advisors for policy, tenders, network, growth')]
ec=''.join(f'<div class="ex" style="--i:{i}"><p class="ext">{a}</p><p class="exs">{b}</p></div>' for i,(a,b) in enumerate(ex))
S('expect', top('04 · What 2026 expects','What a member now expects from an AI product')+f'<div class="grid3">{ec}</div>'+foot('07'),
'Six expectations. Each maps to something in the prototype, which we show next.')

# 8 statement dark
S('statement', '''<div class="cv">
<p class="kicker kd">05 · The proposed experience</p>
<h1 class="hero hd">Not a better chatbot. A <span class="grad">growth co-pilot</span> that knows your business, and the CII network behind it.</h1>
<div class="prio"><p class="pl">Our build priority</p><p class="pv">Speed <span class="m">›</span> Relevance <span class="m">›</span> Roadmap <span class="m">›</span> Design</p></div>
</div>''',
'The pivot of the talk. Pause here. Then state the priority order: speed first, because every second of wait loses a member; relevance second; a visible roadmap third; design ties it together.', dark=True)

# 9 experience map
scr=[('0','Onboarding','Confirms what CII knows, fills a business brain, maps the member into the CII network'),('1','Today','A personal home of widgets the member can rearrange'),('2','Ask','Thinking, sources, live tariff maths, follow-ups, voice'),('3','Advisors','Six experts, a marketplace, skills and triggers'),('4','Connect','Matched people, drafted intros, reply tracking'),('5','Everywhere','WhatsApp, Chrome extension, widgets, MyCII'),('6','Membership','Guest to Intelligence, clear value per tier'),('7','Control room','Model router, source weights, quality')]
sc=''.join(f'<div class="sc" style="--i:{i}"><p class="sck">{k}</p><div class="scb"><p class="sct">{a}</p><p class="scs">{b}</p></div></div>' for i,(k,a,b) in enumerate(scr))
S('experience', top('05 · The proposed experience','Eight screens, one journey', f'Open the <a href="{P}">clickable prototype</a>. Number keys jump between screens; the Now, Q2, Q4 switch shows how it grows.')+f'<div class="grid2">{sc}</div>'+foot('09'),
'Switch to the prototype here. Suggested path: Onboarding (let the map play), Today (customise), Ask (ask the US tariff and CBAM question, then a follow-up and voice mode), Connect, Everywhere, Membership, Control room. Use the horizon switch to show Q2 and Q4.')

# 10 advisors
adv=[('CII AI','The base assistant','#0A0A0A'),('Setu','Networking: who in CII can help','#3B82F6'),('Saathi','Mentor: goals, nudges, check-ins','#10B981'),('Niti','Policy: notifications and impact','#8B5CF6'),('Nivida','Tenders: find, fit, pre-fill','#F59E0B'),('Vyapar','Business: markets, exports, finance','#D6312B')]
ac=''.join(f'<div class="adv" style="--i:{i}"><div class="av" style="background:{c}"></div><div><p class="avt">{a}</p><p class="avs">{b}</p></div></div>' for i,(a,b,c) in enumerate(adv))
S('advisors', top('05 · Advisors','Six advisors instead of one generic bot', 'Each has its own sources, skills and icon. A marketplace adds task bots, such as CBAM readiness.')+f'<div class="grid3">{ac}</div>'+
'''<div class="band"><p class="bl">Members can add</p><p class="bv2">Skills · reminders · triggers, for example "When a new QCO touches HS 7326, brief me on WhatsApp"</p></div>'''+foot('10'),
'Names are suggestions and easy to swap: Setu means bridge, Saathi companion, Niti policy, Nivida tender, Vyapar trade. The marketplace is inspired by the Grok marketplace: task bots members can switch on.')

# 11 chat
ch=[('Thinking you can see','Steps stream as it works, with a moving advisor icon'),('Sources inline','Every claim cites a CII report, notification or tender'),('Generative UI','Answers become calculators, reports, slides and profile cards'),('Follow-ups','Three smart next questions after every answer'),('Voice and text','Hindi or English, with continuous transcription'),('Memory','It remembers the business across chats, with consent')]
cc=''.join(f'<div class="ex" style="--i:{i}"><p class="ext">{a}</p><p class="exs">{b}</p></div>' for i,(a,b) in enumerate(ch))
S('chat', top('05 · The answer, redesigned','Same question as today. A much smarter answer.', 'Example from the platform: "How will US tariffs and CBAM affect my auto component exports?"')+f'<div class="grid3">{cc}</div>'+foot('11'),
'In the prototype the same real question returns an answer with the duty worked out for the member\'s HS codes, a CBAM scope check, sources, and follow-ups that build a report or slides. Rates shown are modelled for the prototype.')

# 12 reach
rc=[('WhatsApp and Telegram','Ask by voice note, get briefs and alerts'),('Chrome extension','Understands the tab you are on, such as a tender page'),('Phone widgets','Due dates, alerts and one-tap ask on iOS and Android'),('MyCII and CII sites','Embed advisors into events, reports and member pages'),('Email, Drive, Calendar','Connectors and MCP plugins pull in the member\'s context'),('Mobile app','The same home, in the pocket')]
rcc=''.join(f'<div class="ex" style="--i:{i}"><p class="ext">{a}</p><p class="exs">{b}</p></div>' for i,(a,b) in enumerate(rc))
S('reach', top('05 · Everywhere','Meet members where they already are', 'Each surface is a module: it can stand alone, connect to the others, or be switched off.')+f'<div class="grid3">{rcc}</div>'+foot('12'),
'This answers the WhatsApp question raised in the briefing. Channels grow by quarter: WhatsApp and widgets in Q2, the Chrome extension and embeds after.')

# 13 plans
pl=[('Guest','Free','Try the base assistant, public sources, 10 questions a month'),('Plus','₹1,499 / mo','All advisors, memory, reports, WhatsApp'),('Connect','₹3,999 / mo','Plus Setu intros, reply tracking, events'),('Intelligence','₹9,999 / mo','Plus market reports, agents and a mentor')]
pc=''.join(f'<div class="pl{" hi" if i==2 else ""}" style="--i:{i}"><p class="pn">{a}</p><p class="pp">{b}</p><p class="ps">{c}</p></div>' for i,(a,b,c) in enumerate(pl))
S('plans', top('05 · Membership','Value a member can see before paying', 'Entitlements are still to be defined with CII. Prices are placeholders.')+f'<div class="grid4p">{pc}</div>'+foot('13'),
'This addresses unclear pricing. A guest tier lets non-members feel the value. Each tier adds advisors and actions, not just more tokens. Prices are placeholders for discussion.')

# 14 trust
tr=[('Data rights','Members see, export and delete what CII AI knows'),('Consent timeline','Every use of data shown in an activity feed'),('Admin governance','Roles, tiers and source access set by CII'),('PII remover','Names and sensitive data masked before any model'),('Fresh content','Sources cleaned, scored and refreshed on a schedule'),('Observability','Quality, latency and cost tracked per answer')]
tc=''.join(f'<div class="ex" style="--i:{i}"><p class="ext">{a}</p><p class="exs">{b}</p></div>' for i,(a,b) in enumerate(tr))
S('trust', top('06 · Trust','Trust is the foundation, not a feature')+f'<div class="grid3">{tc}</div>'+foot('14'),
'Competitors will lead on security. We cover it, but framed for members and CII: members own their data, CII controls the platform, and every answer is measured.')

# 15 architecture
def box(t,s,cls=''):
    return f'<div class="ab {cls}"><p class="abt">{t}</p><p class="abs">{s}</p></div>'
S('architecture', top('06 · Architecture','Secure, modular and model-agnostic')+
'<div class="arch">'+
'<div class="ar">'+box('Channels','Web · WhatsApp · Chrome · widgets · MyCII')+'</div>'+
'<div class="ar">'+box('Gateway','Sign-in, member tiers, rate limits, consent','k')+'</div>'+
'<div class="ar3">'+box('Advisors and skills','Orchestrator, memory, triggers')+box('Retrieval','Source registry with weights and freshness')+box('Model router','Gemini · Claude · sovereign local LLM')+'</div>'+
'<div class="ar">'+box('Guardrails and observability','PII masking · evals · latency and cost tracing · audit log','k')+'</div>'+
'</div>'+foot('15'),
'One slide of architecture, as agreed. Key points: every channel enters through one gateway; models are swappable per task, with sensitive work such as Intelscribe kept on the local model; sources are weighted by CII admins; every answer is traced and scored. Each module can be deployed and secured on its own.')

# 16 roadmap
rm=[('Now','Q1 2027',['New home and onboarding','Smarter answers with sources','Control room v1']),('Next','Q2 2027',['WhatsApp and widgets','Advisors and marketplace','Connect reply tracking']),('Then','Q3 2027',['Chrome extension','Skills and triggers','Market reports']),('Later','Q4 2027',['Agents that act','Ecosystem embeds','Sovereign model option'])]
rmc=''.join(f'<div class="rm" style="--i:{i}"><p class="rmk">{a}</p><p class="rmq">{b}</p><ul class="ll">{"".join(f"<li>{x}</li>" for x in l)}</ul></div>' for i,(a,b,l) in enumerate(rm))
S('roadmap', top('07 · 2027 roadmap','Something new for members every month', 'A starting point for discussion, not a committed schedule.')+f'<div class="grid4">{rmc}</div>'+foot('16'),
'Nadeem asked for continuous releases through 2027. Frame it as monthly visible releases grouped by quarter. Stress that this is a discussion draft.')

# 17 strategy
stg=[('How we differ','A co-pilot built on CII\'s own knowledge and network, which no general AI has'),('Why members return','A daily brief, alerts on their HS codes and tenders, and goals Saathi follows up'),('Triggers','Policy changes, tender deadlines, event invites and intro replies bring them back'),('Across CII','Advisors embed in MyCII, events, reports and the website'),('As a widget','Home screen, WhatsApp and Chrome put CII one tap away'),('Safer by design','Separate modules mean smaller blast radius, clear access and per-module audit')]
sg=''.join(f'<div class="ex" style="--i:{i}"><p class="ext">{a}</p><p class="exs">{b}</p></div>' for i,(a,b) in enumerate(stg))
S('strategy', top('08 · Why it wins','Built to be used every week, and to grow with CII')+f'<div class="grid3">{sg}</div>'+foot('17'),
'The closing argument. General AI tools are free; CII wins on what only CII has: its knowledge, its policy access and its network. Habit comes from triggers that matter to the member. Modularity means CII can roll it into every surface and secure each part on its own.')

# 18 next
S('next', '''<div class="cv">
<p class="kicker kd">Next steps</p>
<h1 class="hero hd">Let's shape the first release together.</h1>
<div class="nx"><p class="nxi">1 · Agree member tiers and entitlements</p><p class="nxi">2 · Review the admin and data flows with your team</p><p class="nxi">3 · Confirm the Q1 scope, timeline and commercials</p></div>
</div>''',
'Close with three concrete next steps and invite their questions. Other business can follow here.', dark=True)

order=list(slides.keys())
for k,v in slides.items():
    open(f'{R}/slides/{k}.html','w').write(v)
fonts='https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap'
deck={"v":5,"createdOnFiles":{"v":1,"at":"2026-12-14T15:20:00Z"},"lists":"css","format":{"v":1,"shared":["project/deck.css"]},
"title":"CII AI: product vision and 2027 direction","cover":"cover","order":order,
"sections":{"s0":{"description":"Opening and framework","start":"cover"},"s1":{"description":"What CII told us and what we found","start":"heard"},"s2":{"description":"How people use AI in 2026","start":"evolution"},"s3":{"description":"The proposed experience","start":"statement"},"s4":{"description":"Trust, architecture and roadmap","start":"trust"},"s5":{"description":"Why it wins and next steps","start":"strategy"}},
"faces":{"intertight":{"family":"Inter Tight","href":fonts},"inter":{"family":"Inter","href":fonts},"mono":{"family":"JetBrains Mono","href":fonts}},"designSystems":[]}
json.dump(deck,open(f'{R}/deck.json','w'),indent=1,ensure_ascii=False)
print(order)
