/**
 * English version of the texts in site.ts, same shape. Italian stays the main language:
 * when something changes there, change it here too (the types catch missing fields).
 * Client company names stay out on purpose, as in the Italian version.
 */
import * as it from './site';
import type { Job, Project, ProjectGroup, UI } from './site';

export const site: typeof it.site = {
  ...it.site,
  description:
    'Damian Tateo, full-stack .NET developer and AI engineer based in Bari, Italy. Enterprise software, microservice architectures, web applications and AI-powered products.',
  location: 'Bari, Italy · available for remote work',
};

export const nav: typeof it.nav = [
  { href: '#chi-sono', label: 'About', i: 1 },
  { href: '#servizi', label: 'Services', i: 2 },
  { href: '#focus-ai', label: 'AI', i: 3 },
  { href: '#percorso', label: 'Experience', i: 4 },
  { href: '#stack', label: 'Stack', i: 5 },
  { href: '#progetti', label: 'Projects', i: 6 },
  { href: '#cv', label: 'CV', i: 7 },
];

export const dots: typeof it.dots = [
  { href: '#top', label: 'Top' },
  { href: '#chi-sono', label: 'About' },
  { href: '#servizi', label: 'Services' },
  { href: '#focus-ai', label: 'AI focus' },
  { href: '#percorso', label: 'Experience' },
  { href: '#stack', label: 'Stack' },
  { href: '#progetti', label: 'Projects' },
  { href: '#cv', label: 'Résumé' },
  { href: '#contatti', label: 'Contact' },
];

export const cv: typeof it.cv = [
  { id: 'moderno', title: 'Modern', text: 'Two pages in columns, the easiest to read.' },
  { id: 'europass', title: 'Europass', text: 'The European format, with every role in full.' },
  { id: 'ats', title: 'For companies', text: 'A single column, built for applicant tracking systems.' },
];

export const manifesto: typeof it.manifesto = {
  pre: 'I build software that is',
  words: ['solid,', 'scalable,', 'smart.'],
  gloss: [
    'Code quality and a clear architecture come first: reviews, refactoring, no shortcuts you end up paying for later.',
    'Microservices, asynchronous messaging, solid API contracts. The product grows one service at a time, without rewriting everything.',
    'LLMs and agents inside the product, AI tools inside the process. Where they really help, not because it’s trendy.',
  ],
};

export const sectors: typeof it.sectors = [
  ['Manufacturing', 'Banking', 'ATM', 'Rental', 'Retail'],
  ['CRM', 'HR', 'Energy', 'Network marketing'],
];

export const services: typeof it.services = [
  {
    title: 'Full-stack web development',
    text: 'Modern web applications, from the API to the interface: .NET back end, Angular 22 or React front end, relational and document databases.',
  },
  {
    title: 'Microservice architectures and APIs',
    text: 'Independent services talking to each other, each with a clear job and solid API contracts. Designed to scale.',
  },
  {
    title: 'AI integration in products',
    text: 'LLMs, agents and AI-assisted workflows, to add intelligent features and speed up development.',
  },
  {
    title: 'Technical consulting and team leading',
    text: 'Code reviews, refactoring, mentoring junior developers and running the work with Agile methods.',
  },
];

export const ai: typeof it.ai = {
  title: 'Building software in the age of artificial intelligence.',
  lead: 'AI comes in at two points: in the products I build and in the way I build them.',
  groups: [
    {
      title: 'In the product',
      items: [
        { h: 'AI-powered products', p: 'LLMs and agents built into real applications, for features that weren’t possible before.' },
        { h: 'Prompt engineering', p: 'Reliable prompts and flows for generative models in production.' },
      ],
    },
    {
      title: 'In the process',
      items: [
        { h: 'AI-assisted workflow', p: 'AI tools every day, to speed up development, code reviews and documentation.' },
        { h: 'Smart automation', p: 'Pipelines and scripts that mix deterministic logic and AI, to give the team its time back.' },
      ],
    },
  ],
};

export const jobs: Job[] = [
  {
    year: '2017',
    period: 'Aug → Sep 2017',
    where: ['Web agency, London'],
    title: 'Web & CMS Intern',
    text: 'My first websites for client companies, with WordPress and Magento e-commerce.',
    tags: 'WordPress · Magento · PHP · HTML · CSS',
  },
  {
    year: '2018',
    period: 'Oct 2018 → Sep 2023',
    where: ['CRM and HR · On site'],
    title: 'Full-Stack Developer & Team Leader',
    text: 'ASP.NET MVC websites, Web APIs and production releases; evolution of an in-house CRM and an HR product. Team leader of five junior developers. Three consulting assignments started from here.',
    tags: 'C# · ASP.NET MVC · SQL · Entity Framework · Azure DevOps',
  },
  {
    year: '2019',
    period: 'Jan 2019 → Mar 2020',
    where: ['Banking, ATM · On site'],
    badge: 'consulenza',
    title: 'ATM Client Software Delivery',
    text: 'Client software on ATMs and cash recyclers, log analysis and production tickets nationwide.',
    tags: 'Client software · Log analysis · Production',
  },
  {
    year: '2020',
    period: 'Mar 2020 → Apr 2022',
    where: ['Banking · Remote / hybrid'],
    badge: 'consulenza',
    title: '.NET Back-End Developer',
    text: 'Web APIs and ASP.NET WebForms pages for a banking portal, reports and application maintenance in production.',
    tags: '.NET · Web API · ASP.NET WebForms',
  },
  {
    year: '2022',
    period: 'May 2022 → Sep 2023',
    where: ['Rental · Fully remote'],
    badge: 'consulenza',
    title: '.NET Full-Stack Developer',
    text: 'Web APIs and web pages for a rental product, integration with an external ERP, ticketing and application maintenance.',
    tags: '.NET · Web API · ERP integration',
  },
  {
    year: '2023',
    period: 'Oct 2023 → May 2026',
    where: ['Manufacturing · Fully remote'],
    title: '.NET Full-Stack Developer',
    text: 'Back-end APIs across several services talking to each other, .NET 10 microservices with SQL and NoSQL, Angular 22 front end. Code reviews, performance work and mentoring of junior developers.',
    tags: '.NET 10 · Angular 22 · SQL Server · MongoDB · GraphQL · RabbitMQ · Docker',
  },
  {
    year: '2026',
    period: 'Jun 2026 → present',
    where: ['Enterprise software / CRM · Hybrid'],
    badge: 'adesso',
    title: '.NET Senior Full-Stack Developer',
    text: 'Full-stack development in an Agile team on an advanced CRM used across the whole of Italy, with the latest AI tools (Cursor, Claude Code).',
    tags: 'C# · .NET · Angular 22 · TypeScript · AI / LLM · SQL Server · Clean Architecture',
  },
];

export const education: typeof it.education = [
  { when: '2025, ongoing', current: true, title: 'BSc (Hons) in Computer Engineering & Artificial Intelligence', where: 'EPICODE Institute of Technology' },
  { when: '2021', title: 'Smart Working Plan, Family Friendly Innovation', where: 'Apulia Region' },
  { when: '2018', title: 'Technical high school diploma in Computer Science, 100/100', where: 'ITT Luigi Dell’Erba, Castellana Grotte' },
  { when: '2018', title: 'Cambridge English Certificate, B2 level', where: 'ITT Luigi Dell’Erba' },
];

export const stack: typeof it.stack = [
  { name: 'Data', main: ['SQL Server', 'MongoDB'], rest: ['EF Core', 'Dapper', 'LINQ', 'GraphQL'] },
  { name: 'Languages', main: ['C#', 'TypeScript'], rest: ['JavaScript', 'SQL', 'HTML', 'CSS', 'VB.NET', 'C++'] },
  { name: 'Frameworks & UI', main: ['.NET 10', 'Angular 22'], rest: ['ASP.NET', 'React', 'Razor', 'Bootstrap', 'jQuery'] },
  { name: 'Architecture', main: ['Microservices', 'Agile / Scrum'], rest: ['REST APIs', 'messaging with RabbitMQ'] },
  { name: 'DevOps & tooling', main: [], rest: ['Docker', 'Azure DevOps', 'Git', 'Postman', 'Jira', 'Visual Studio'] },
  { name: 'AI', main: ['AI-assisted development'], rest: ['LLM integration', 'prompt engineering', 'agents and automation'] },
];

export const projectGroups: ProjectGroup[] = [
  { id: 'clienti', kicker: 'Work', title: ['For', 'clients'], tag: 'For a client', text: 'Products in production, used every day by real people.' },
  { id: 'personali', kicker: 'Personal', title: ['Independent', 'projects'], tag: 'Independent', text: 'I design, build and ship them on my own, in my spare time. No client, no team: just ideas I wanted to exist.' },
];

/** Same projects, same order and same images as the Italian list: only the texts change. */
const projectTexts: Record<string, Pick<Project, 'text' | 'tags'> & { status?: string; alt?: string; links?: string[] }> = {
  InsideAuto: {
    text: 'Showcase website and online platform for renting and selling cars and scooters, with luggage storage booking. Full-stack development and the whole DevOps release process.',
    tags: 'Web app · Full-stack · Booking · DevOps',
    alt: 'InsideAuto: the home page, with scooter rental in Monopoli and the booking buttons',
  },
  VistaApp: {
    text: 'Web app for vision tests and visual training with red/blue glasses, supporting amblyopia therapy. In production with real users: games and books calibrated on each person’s colours, an area for doctors, a Pro subscription with online payments, five languages.',
    tags: 'Web app · React · Supabase · Stripe',
    alt: 'VistaApp: the admin dashboard and the Tests, Books and Games pages, stacked on top of each other',
  },
  Ideal: {
    text: 'An open source desktop IDE for .NET developers: worktrees, editor, Azure and SQL in one place, plus a mobile client (Ideal-eco), downloadable from the website, to keep working from your phone.',
    tags: 'Open source · TypeScript · Desktop IDE · Mobile client',
    alt: 'Ideal: the editor with the file tree and code open',
    links: ['Ideal on GitHub', 'Website'],
  },
  Trillo: {
    text: 'A lightweight team messaging app: chats, calls and video calls end-to-end encrypted with MLS, files, polls, voice messages and a meeting calendar. Runs on Windows 11 and Linux, and on the phone as a web app.',
    tags: 'Rust · Slint · E2E encryption · WebAssembly',
    status: 'Version 0.8',
    alt: 'Trillo: a group chat with a file, a voice message and a poll, and the next meeting widgets on the right',
    links: ['Trillo on GitHub', 'Download'],
  },
  EpicFeed: {
    text: 'Takes the data from the Epicode student platform and turns it into a TikTok-style feed.',
    tags: 'TypeScript · Parser',
    alt: 'EpicFeed: four screens of the app, bite-sized feed, questions, review and profile',
    links: ['EpicFeed on GitHub', 'Demo'],
  },
};

export const projects: Project[] = it.projects.map((p) => {
  const t = projectTexts[p.name];
  if (!t) return p; // not translated yet: the Italian text is better than nothing
  return {
    ...p,
    text: t.text,
    tags: t.tags,
    status: t.status ? { ...p.status, label: t.status } : p.status,
    shot: p.shot && t.alt ? { ...p.shot, alt: t.alt } : p.shot,
    links: p.links.map((l, i) => (t.links?.[i] ? { ...l, label: t.links[i] } : l)),
  };
});

export const ui: UI = {
  lang: 'en',
  locale: 'en_US',
  switchTo: { href: '/', code: 'IT', label: 'Leggi il sito in italiano', lang: 'it' },
  navAria: 'Navigation',
  brandTop: 'Portfolio',
  backToTop: 'Back to top',
  dockAria: 'Quick navigation',
  dotsAria: 'Scenes',
  themeAria: 'Switch between light and dark theme',
  contact: 'Contact',
  hero: {
    leadPre: 'For over',
    leadPost: 'years I’ve been designing and building enterprise software: microservice architectures, complex web applications and products powered by artificial intelligence.',
    cta1: 'Let’s work together',
    cta2: 'See the projects',
    cta3: 'Download my CV',
    cue: 'Scroll: the tiles fall into place',
  },
  bio: {
    big: 'I’m a full-stack developer with a solid .NET background and a growing focus on artificial intelligence inside software products.',
    photoAlt: 'Portrait of Damian Tateo, with glasses, a white shirt and a dark jacket',
    paras: [
      'I’ve worked in agile teams on complex products, across back end, front end, relational and NoSQL databases, microservices and DevOps.',
      'I care about code quality, a clear architecture and working well with the team, because good software needs both.',
    ],
    sectorsLabel: 'Industries I’ve worked in',
    stats: ['years on enterprise products', 'different industries, from banking to energy', 'consulting assignments, in banking and rental', 'Italy, available for remote work'],
  },
  services: { kicker: 'Services', sub: 'What I can do for your company, from the idea to the production release.' },
  ai: { kicker: 'AI focus' },
  path: { kicker: 'Experience', subPost: 'years on real products, working with enterprise clients.', consulting: 'Consulting', now: 'Now' },
  education: { kicker: 'Education' },
  stack: { kicker: 'Stack', sub: 'From the database to the interface, up to AI. Read it from the bottom.', note: 'Highlighted: what I use every day.' },
  projects: { kicker: 'Projects', sub: 'Client work and my own projects, built on my own.', one: 'project', many: 'projects' },
  cv: { kicker: 'Résumé', brand: 'Résumé', title: 'My CV, in the format you prefer.', sub: 'In Italian and English, as PDF.', it: 'Italiano', en: 'English', aria: 'Download the CV' },
  contacts: {
    title: 'Let’s work together.',
    lead: 'Got a project, a product to build or a team to strengthen? Write to me: I reply within 24 hours.',
    copy: 'Copy email',
    copied: 'Email copied',
    copyFail: 'Select the address and copy it',
    footerRole: 'Full-Stack & AI Developer',
    madeWith: 'Made with Astro and Three.js',
  },
  knowsAbout: ['.NET', 'C#', 'Angular 22', 'TypeScript', 'Microservices', 'Artificial intelligence', 'LLM'],
  yearWords: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
};
