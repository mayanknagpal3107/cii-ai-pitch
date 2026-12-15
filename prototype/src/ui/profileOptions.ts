/* Options mirror the live ciiai.cii.in profile page (Areas of Interest, Sectors of interests, B2B Networking Area).
   HS data is a small, hand-checked sample of the 18,000+ code tree, enough for the prototype. */

export type HsChapter = { ch: string; name: string; items: { code: string; name: string; kw?: string }[] }

export const HS_TREE: HsChapter[] = [
  { ch: '09', name: 'Coffee, tea, mate and spices', items: [
    { code: '0902', name: 'Tea' }, { code: '0904', name: 'Pepper; dried capsicum', kw: 'chilli' },
  ] },
  { ch: '10', name: 'Cereals', items: [{ code: '1006', name: 'Rice', kw: 'basmati' }] },
  { ch: '29', name: 'Organic chemicals', items: [{ code: '2941', name: 'Antibiotics' }] },
  { ch: '30', name: 'Pharmaceutical products', items: [{ code: '3004', name: 'Medicaments in measured doses', kw: 'tablets medicine pharma' }] },
  { ch: '39', name: 'Plastics and articles thereof', items: [{ code: '3926', name: 'Other articles of plastics', kw: 'moulded' }] },
  { ch: '40', name: 'Rubber and articles thereof', items: [{ code: '4016', name: 'Other articles of vulcanised rubber', kw: 'gasket seal' }] },
  { ch: '52', name: 'Cotton', items: [{ code: '5208', name: 'Woven fabrics of cotton', kw: 'textile' }] },
  { ch: '61', name: 'Apparel, knitted or crocheted', items: [{ code: '6109', name: 'T-shirts, singlets and vests', kw: 'garment textile' }] },
  { ch: '62', name: 'Apparel, not knitted', items: [{ code: '6203', name: "Men's suits, jackets and trousers", kw: 'garment textile' }] },
  { ch: '71', name: 'Precious stones, metals and jewellery', items: [{ code: '7113', name: 'Articles of jewellery', kw: 'gold silver' }] },
  { ch: '72', name: 'Iron and steel', items: [
    { code: '7207', name: 'Semi-finished products of iron or non-alloy steel', kw: 'billet bloom' },
    { code: '7214', name: 'Bars and rods of iron or non-alloy steel, forged or hot-rolled', kw: 'forging bar' },
    { code: '7228', name: 'Bars and rods of other alloy steel', kw: 'alloy bar' },
  ] },
  { ch: '73', name: 'Articles of iron or steel', items: [
    { code: '7304', name: 'Seamless tubes and pipes of iron or steel', kw: 'pipe' },
    { code: '7307.91', name: 'Flanges of iron or steel', kw: 'pipe fitting' },
    { code: '7318', name: 'Screws, bolts, nuts and washers', kw: 'fastener' },
    { code: '7320', name: 'Springs of iron or steel' },
    { code: '7325', name: 'Other cast articles of iron or steel', kw: 'casting foundry' },
    { code: '7326.19', name: 'Forged or stamped articles of iron or steel', kw: 'forging forged stamped' },
  ] },
  { ch: '76', name: 'Aluminium and articles thereof', items: [
    { code: '7601', name: 'Unwrought aluminium' }, { code: '7616', name: 'Other articles of aluminium', kw: 'die casting' },
  ] },
  { ch: '84', name: 'Machinery and mechanical appliances', items: [
    { code: '8409', name: 'Parts for engines', kw: 'piston engine' },
    { code: '8413', name: 'Pumps for liquids' },
    { code: '8481', name: 'Taps, cocks and valves', kw: 'valve' },
    { code: '8482', name: 'Ball or roller bearings', kw: 'bearing' },
    { code: '8483.10', name: 'Transmission shafts and cranks', kw: 'crankshaft camshaft shaft' },
    { code: '8483.40', name: 'Gears, gearing and gear boxes', kw: 'gear gearbox' },
  ] },
  { ch: '85', name: 'Electrical machinery and equipment', items: [
    { code: '8501', name: 'Electric motors and generators', kw: 'motor' },
    { code: '8504', name: 'Transformers and static converters' },
    { code: '8544', name: 'Insulated wire and cable', kw: 'cable' },
  ] },
  { ch: '86', name: 'Railway locomotives and rolling stock', items: [{ code: '8607', name: 'Parts of railway locomotives or rolling stock', kw: 'railway coupler' }] },
  { ch: '87', name: 'Vehicles other than railway', items: [
    { code: '8708.99', name: 'Other parts and accessories of motor vehicles', kw: 'auto parts automotive' },
    { code: '8708.40', name: 'Gear boxes for motor vehicles', kw: 'auto gearbox' },
    { code: '8714', name: 'Parts of motorcycles and cycles', kw: 'two wheeler' },
  ] },
  { ch: '94', name: 'Furniture', items: [{ code: '9403', name: 'Other furniture and parts' }] },
  { ch: '99', name: 'Services (SAC codes)', items: [
    { code: '998313', name: 'IT consulting and support services', kw: 'software' },
    { code: '998314', name: 'IT design and development services', kw: 'software' },
  ] },
]
export const HS_FLAT = HS_TREE.flatMap(c => c.items.map(i => ({ ...i, ch: c.ch, chName: c.name })))
export const hsFind = (code: string) => HS_FLAT.find(h => h.code === code)
export const HS_COUNT = '18,000+'

export const AREAS = [
  'Academic', 'Chief Data Officer', 'Corporate Social Responsibility (CSR)', 'CSR / Sustainable Development', 'Customer Support / Service',
  'Digital, IT and Data', 'Diplomat', 'Finance', 'Government Official', 'Human Resources (HR)', 'Leadership / Strategy / Management',
  'Legal Professional', 'Marketing & Corporate Communication', 'Media', 'Medical Professional', 'Operations', 'Politician',
  'Quality Management', 'Sales & Business Development', 'Supply Chain / Procurement / Sourcing', 'Technology R&D and Innovation',
]

export const SECTORS = [
  'Aerospace', 'Affirmative Action', 'Agriculture', 'Artificial Intelligence', 'Arts, Heritage & Culture', 'ASCON', 'Auto Components', 'Automobiles',
  'Banking', 'Bio Fuels', 'Bioenergy', 'Biotechnology', 'Business Process Outsourcing', 'Capital Goods', 'Capital Market', 'Chemicals', 'Civil Aviation',
  'Climate Change', 'Competition law', 'Competitiveness', 'Corporate Governance', 'COVID-19', 'CSR & Community Development', 'Cyber Security', 'Defence',
  'Design', 'Disaster Management', 'Dispute Resolution', 'Drugs & Pharmaceuticals', 'Ease of Doing Business', 'Economic Affairs', 'Education', 'Electronics',
  'Energy', 'Energy Security', 'Engineering', 'Environment', 'Exports & Imports', 'External Relations', 'Family Business', 'Financial Services', 'FMCG',
  'Food Processing', 'Gems and Jewellery', 'Green Energy', 'Green Hydrogen', 'Green Mobility', 'Health and Wellness', 'Healthcare', 'Housing',
  'Human Resource Development', 'Hydrocarbons', 'ICTE Manufacturing', 'Industrial Relations', 'Industry - NGO Partnerships',
  'Information & Communication Technology', 'Infrastructure', 'Innovation', 'Insolvency & Bankruptcy', 'Insurance', 'Intellectual Property Rights',
  'Internal Services', 'International', 'International Trade Policy', 'IT enabled Services & e-Commerce', 'Judicial Reforms', 'Knowledge Management',
  'Leather and Leather Products', 'Legal Services', 'Life Sciences', 'Logistics', 'Manufacturing', 'Media & Entertainment',
  'Micro, Medium & Small Scale Industry', 'Mining', 'MNC', 'Mutual Funds', 'Office Automation & Imaging', 'Oil and Gas', 'Others', 'Plastics', 'Power',
  'Public Health', 'Public Policy', 'Public Sector Enterprises', 'Publishing', 'Railways', 'Real Estate', 'Regulatory Affairs', 'Renewable Energy',
  'Research & Development', 'Retail', 'Roads & Highways', 'Rural Development', 'Safety and Security', 'Services', 'Skills Development', 'Social Development',
  'Space', 'Special Abilities', 'Sports', 'StartUps', 'Steel & Non-Ferrous Metals', 'Strategy & Policy Co-ordination', 'Surface Transport', 'Sustainability',
  'Taxation', 'Technology', 'Telecom & Broadband', 'Textiles & Apparel', 'Total Quality Management', 'Tourism & Hospitality', 'Transport',
  'Urban Development', 'Waste Management', 'Water', 'Women Empowerment',
]

export const NETWORKING = ['Looking for a marketing channel partner', 'Looking for a technology solution', 'Looking for a supplier']

/* suggestions for the sample persona (forging MSME, MD) */
export const SUGGEST = {
  hs: ['7326.19', '7307.91', '8708.99'],
  sectors: ['Auto Components', 'Steel & Non-Ferrous Metals', 'Exports & Imports'],
  areas: ['Leadership / Strategy / Management', 'Sales & Business Development', 'Supply Chain / Procurement / Sourcing'],
  networking: ['Looking for a marketing channel partner', 'Looking for a supplier'],
}
