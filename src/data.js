/* ============ Community Content Manager — mock data ============ */

// Loungers-style café-bar sites across the estate (260+). Grouped by region —
// mirrors the old regional-manager structure. Each has its own identity + audience.
export const LOUNGES = [
  // South West
  { id: 'curio',    name: 'Curio Lounge',    town: 'Frome',            audience: 4210, color: '#C0392B', region: 'South West' },
  { id: 'alcampo',  name: 'Alcampo Lounge',  town: 'Portishead',       audience: 3880, color: '#1F8A5B', region: 'South West' },
  { id: 'sostanza', name: 'Sostanza Lounge', town: 'Bristol',          audience: 5140, color: '#2A6FA8', region: 'South West' },
  { id: 'porto',    name: 'Portivo Lounge',  town: 'Weston-s-Mare',    audience: 3120, color: '#A6541E', region: 'South West' },
  { id: 'verano',   name: 'Verano Lounge',   town: 'Cheltenham',       audience: 3460, color: '#D98A1F', region: 'South West' },
  { id: 'mancino',  name: 'Mancino Lounge',  town: 'Bath',             audience: 4490, color: '#8E44AD', region: 'South West' },
  { id: 'suvella',  name: 'Suvella Lounge',  town: 'Cribbs Causeway',  audience: 5320, color: '#16A085', region: 'South West' },
  { id: 'habanero', name: 'Habanero Lounge', town: 'Bridgwater',       audience: 2740, color: '#D35400', region: 'South West' },
  // South East & London
  { id: 'lupita',   name: 'Lupita Lounge',   town: 'Walthamstow',      audience: 4675, color: '#B83280', region: 'South East & London' },
  { id: 'delfino',  name: 'Delfino Lounge',  town: 'Brighton',         audience: 5010, color: '#2980B9', region: 'South East & London' },
  { id: 'mona',     name: 'Mona Lounge',     town: 'Romford',          audience: 3290, color: '#27AE60', region: 'South East & London' },
  { id: 'calmo',    name: 'Calmo Lounge',    town: 'Kingston',         audience: 3870, color: '#C0399B', region: 'South East & London' },
  { id: 'vinello',  name: 'Vinello Lounge',  town: 'St Albans',        audience: 3015, color: '#7F8C2A', region: 'South East & London' },
  // Wales
  { id: 'coreto',   name: 'Coreto Lounge',   town: 'Penarth',          audience: 2990, color: '#6C4AB6', region: 'Wales' },
  { id: 'cabana',   name: 'Cabana Lounge',   town: 'Swansea',          audience: 3450, color: '#1ABC9C', region: 'Wales' },
  { id: 'tramonto', name: 'Tramonto Lounge', town: 'Newport',          audience: 2880, color: '#E67E22', region: 'Wales' },
  { id: 'solana',   name: 'Solana Lounge',   town: 'Cardiff',          audience: 4960, color: '#D81B60', region: 'Wales' },
  // Midlands
  { id: 'bablu',    name: 'Bablu Lounge',    town: 'Stafford',         audience: 2615, color: '#0E7C86', region: 'Midlands' },
  { id: 'capello',  name: 'Capello Lounge',  town: 'Solihull',         audience: 4120, color: '#5D6D7E', region: 'Midlands' },
  { id: 'otono',    name: 'Otono Lounge',    town: 'Leicester',        audience: 3760, color: '#A04000', region: 'Midlands' },
  { id: 'brava',    name: 'Brava Lounge',    town: 'Derby',            audience: 3030, color: '#884EA0', region: 'Midlands' },
  // North
  { id: 'fortuna',  name: 'Fortuna Lounge',  town: 'Harrogate',        audience: 3540, color: '#2E86C1', region: 'North' },
  { id: 'maramba',  name: 'Maramba Lounge',  town: 'Lytham',           audience: 2990, color: '#117A65', region: 'North' },
  { id: 'corazon',  name: 'Corazon Lounge',  town: 'Sheffield',        audience: 4480, color: '#CB4335', region: 'North' },
];

export const REGION_ORDER = ['South West', 'South East & London', 'Wales', 'Midlands', 'North'];

// Total estate size (sites beyond the demo dataset exist in the real platform).
export const ESTATE_TOTAL = 265;

// The set of sites THIS user manages (multi-location user configuration).
// Persisted to localStorage; defaults to a South West cluster.
export const DEFAULT_MY_SITES = ['curio', 'alcampo', 'sostanza', 'porto', 'verano', 'mancino', 'suvella', 'habanero'];

// Creative templates the central team has published for sites to populate.
export const TEMPLATES = {
  loungeaid: {
    id: 'loungeaid',
    name: 'LoungeAid charity appeal',
    desc: 'Rally your regulars behind the LoungeAid partner charity with a donation drive.',
    kicker: 'LoungeAid',
    accent: '#EC00FF',
    art: 'linear-gradient(135deg, #ec00ff 0%, #8d00d4 70%, #34004d 100%)',
    badgeBg: '#F8E6FE', badgeFg: '#8d00d4',
    showRaised: false, raisedLabel: 'Our target',
    ctaDefault: 'Donate to LoungeAid',
    heroNote: 'LoungeAid hero image',
  },
  recap: {
    id: 'recap',
    name: 'Local charity event recap',
    desc: 'Celebrate a fundraiser you’ve already held and show regulars the difference they made.',
    kicker: 'In your community',
    accent: '#54922A',
    art: 'linear-gradient(135deg, #8EC94F 0%, #54922A 60%, #2F5C15 100%)',
    badgeBg: '#E4F2D7', badgeFg: '#54922A',
    showRaised: true, raisedLabel: 'Raised together',
    ctaDefault: 'See the photos',
    heroNote: 'Event photo',
  },
};

export const TEMPLATE_LIST = [
  TEMPLATES.loungeaid,
  TEMPLATES.recap,
  { id: 'xmas', name: 'Festive at the Lounge', desc: 'Christmas opening hours, party bookings and the festive menu.', soon: true, art: 'linear-gradient(135deg,#1F5C3D,#0E3322)' },
  { id: 'course', name: 'Community course or class', desc: 'Promote a workshop — wreath making, life drawing, supper clubs.', soon: true, art: 'linear-gradient(135deg,#C77D3A,#8A4F1C)' },
];

// Field definitions per template (fixed fields + character limits, per brief)
export const FIELDS = {
  loungeaid: [
    { key: 'headline',  label: 'Appeal headline',     type: 'text',     max: 55,  required: true,  help: 'Keep it punchy — this is the email’s main heading.', ph: 'Help us hit our LoungeAid target' },
    { key: 'body',      label: 'What you’re doing',    type: 'textarea', max: 320, required: true,  ai: true, help: 'A short paragraph regulars will read in the email.', ph: 'Tell people about your fundraiser and why it matters…' },
    { key: 'eventDate', label: 'Date & time',          type: 'datetime', max: 0,   required: false, help: 'Optional — add if there’s a specific event.' },
    { key: 'ctaText',   label: 'Button text',          type: 'text',     max: 24,  required: true,  half: true },
    { key: 'ctaUrl',    label: 'Button link',          type: 'url',      max: 120, required: true,  half: true, ph: 'https://…' },
  ],
  recap: [
    { key: 'headline',  label: 'Event headline',       type: 'text',     max: 55,  required: true,  help: 'e.g. “Our charity quiz raised the roof”.', ph: 'A huge thank you from Curio Lounge' },
    { key: 'body',      label: 'Tell the story',       type: 'textarea', max: 320, required: true,  ai: true, help: 'What you did, who it was for, how it went.', ph: 'Describe the event and the difference it made…' },
    { key: 'raised',    label: 'Amount raised (£)',    type: 'number',   max: 0,   required: false, half: true, ph: '0' },
    { key: 'eventDate', label: 'Event date',           type: 'datetime', max: 0,   required: false, half: true },
    { key: 'ctaText',   label: 'Button text',          type: 'text',     max: 24,  required: true,  half: true },
    { key: 'ctaUrl',    label: 'Button link',          type: 'url',      max: 120, required: true,  half: true, ph: 'https://…' },
  ],
};

// AI "polish" — canned improved copy keyed by template
export function aiPolish(template, draft, lounge) {
  const name = lounge ? lounge.name : 'the Lounge';
  if (template === 'recap') {
    return `What a night. Thanks to everyone who packed out ${name}, we smashed our fundraising goal for our local charity partner. From the raffle to the bake sale, every penny you spent went straight to a cause close to our community’s heart.\n\nWe couldn’t have done it without our regulars — so from all of us behind the bar, thank you.`;
  }
  return `We’re backing LoungeAid again this year, and we’d love you to be part of it. Every coffee, every cocktail and every kind donation at ${name} helps us reach our target for this year’s partner charity.\n\nPop in, round up your bill, or give what you can online — together we go further.`;
}

// Existing submissions (the live queue across lounges)
function daysAgo(n) {
  const d = new Date('2026-06-04T10:00:00');
  d.setDate(d.getDate() - n);
  return d;
}
export const SUBMISSIONS = [
  {
    id: 'cc-1042', lounge: 'curio', template: 'recap',
    headline: 'You helped us raise £3,240 for Frome Food Bank',
    body: 'Our spring quiz night was one for the books. Forty teams, a fiercely contested music round, and a raffle that just kept giving — all in aid of Frome Food Bank. Thank you to everyone who came down and dug deep.',
    raised: '3240', ctaText: 'See the photos', ctaUrl: 'https://thelounges.co.uk/curio',
    eventDate: '2026-05-18T19:30', images: [{ ph: 'Quiz night, Curio Lounge' }],
    status: 'review', aiPolished: true, submittedBy: 'Megan Hill', submittedAt: daysAgo(1),
  },
  {
    id: 'cc-1040', lounge: 'curio', template: 'loungeaid',
    headline: 'Curio is backing LoungeAid — give what you can',
    body: 'This summer we’re raising as much as we can for this year’s LoungeAid partner charity. Round up your bill, drop a little in the tin, or donate online — every bit counts.',
    ctaText: 'Donate to LoungeAid', ctaUrl: 'https://thelounges.co.uk/loungeaid',
    eventDate: '', images: [], status: 'approved', aiPolished: false, submittedBy: 'Megan Hill', submittedAt: daysAgo(5),
    scheduledFor: 'Mon 8 Jun, 09:00',
  },
  {
    id: 'cc-1038', lounge: 'curio', template: 'recap',
    headline: 'Frome turned out for our spring fun day',
    body: 'Face painting, a tombola and far too much cake — our spring fun day brought the whole neighbourhood together for a brilliant cause.',
    raised: '1180', ctaText: 'See the photos', ctaUrl: 'https://thelounges.co.uk/curio',
    eventDate: '2026-04-12T11:00', images: [{ ph: 'Spring fun day, Curio Lounge' }],
    status: 'live', aiPolished: true, submittedBy: 'Megan Hill', submittedAt: daysAgo(20),
    scheduledFor: 'Sent Mon 21 Apr, 09:00', sent: 4180,
  },
  {
    id: 'cc-1043', lounge: 'curio', template: 'recap',
    headline: '',
    body: 'Notes from the charity football match — need to confirm final total with the team before this goes anywhere.',
    raised: '', ctaText: '', ctaUrl: '', eventDate: '', images: [], status: 'draft',
    aiPolished: false, submittedBy: 'Megan Hill', submittedAt: daysAgo(0),
  },
  {
    id: 'cc-1041', lounge: 'alcampo', lounges: ['alcampo', 'porto', 'habanero'], template: 'loungeaid',
    headline: 'Round up for LoungeAid this summer',
    body: 'We’re proud to be backing LoungeAid again. Add a little to your bill or donate online and help us reach our Portishead target for this year’s partner charity.',
    ctaText: 'Donate to LoungeAid', ctaUrl: 'https://thelounges.co.uk/loungeaid',
    eventDate: '', images: [], status: 'review', aiPolished: false, submittedBy: 'Tom Reeves', submittedAt: daysAgo(2),
  },
  {
    id: 'cc-1039', lounge: 'lupita', template: 'recap',
    headline: 'Our bake sale raised £870 for the local hospice',
    body: 'Cakes were baked, tea was poured, and the community turned out in force. Every slice sold went to St Joseph’s Hospice. We’re so proud of what we did together.',
    raised: '870', ctaText: 'Read more', ctaUrl: 'https://thelounges.co.uk/lupita',
    eventDate: '2026-05-30T11:00', images: [{ ph: 'Bake sale, Lupita Lounge' }],
    status: 'changes', aiPolished: true, submittedBy: 'Priya Shah', submittedAt: daysAgo(3),
    note: 'Lovely story! Please add the hospice’s correct registered name and double-check the total with your area manager before we schedule.',
  },
  {
    id: 'cc-1036', lounge: 'sostanza', template: 'loungeaid',
    headline: 'Help Sostanza hit £5,000 for LoungeAid',
    body: 'We’re halfway to our biggest LoungeAid total yet. Every donation, big or small, makes a real difference to this year’s partner charity. Thank you Bristol.',
    ctaText: 'Donate now', ctaUrl: 'https://thelounges.co.uk/loungeaid',
    eventDate: '', images: [], status: 'approved', aiPolished: true, submittedBy: 'Daniel Okafor', submittedAt: daysAgo(4),
    scheduledFor: 'Wed 10 Jun, 09:00',
  },
  {
    id: 'cc-1031', lounge: 'verano', template: 'recap',
    headline: 'Thank you for a record-breaking charity night',
    body: 'Our biggest fundraiser yet raised an incredible amount for Cheltenham’s young carers. The atmosphere was electric and your generosity was off the scale.',
    raised: '4115', ctaText: 'See highlights', ctaUrl: 'https://thelounges.co.uk/verano',
    eventDate: '2026-04-22T19:00', images: [{ ph: 'Charity night, Verano Lounge' }],
    status: 'live', aiPolished: false, submittedBy: 'Sarah Lloyd', submittedAt: daysAgo(9),
    scheduledFor: 'Sent Fri 30 May, 09:00', sent: 3460,
  },
];

export const STATUS_META = {
  draft:    { label: 'Draft',            cls: 'draft' },
  review:   { label: 'In review',        cls: 'review' },
  changes:  { label: 'Changes requested',cls: 'changes' },
  approved: { label: 'Approved',         cls: 'approved' },
  live:     { label: 'Sent',             cls: 'live' },
};

export function fmtDate(d) {
  if (!d) return '';
  const dd = (typeof d === 'string') ? new Date(d) : d;
  if (isNaN(dd)) return '';
  return dd.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function fmtEventDate(s) {
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d)) return '';
  const date = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' });
  const hasTime = /T\d/.test(s) && !/T00:00/.test(s);
  if (!hasTime) return date;
  return date + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}
export function loungeById(id) { return LOUNGES.find(l => l.id === id); }
export function initials(name) { return name.replace(/ Lounge$/, '').slice(0, 2).toUpperCase(); }
// Normalise a submission to a list of target lounge ids (supports single or multi).
export function targetLounges(s) { return (s.lounges && s.lounges.length) ? s.lounges : (s.lounge ? [s.lounge] : []); }
export function sumAudience(ids) { return ids.reduce((a, id) => { const l = loungeById(id); return a + (l ? l.audience : 0); }, 0); }
