/**
 * Tutti i testi del sito in un posto solo.
 * I nomi delle aziende clienti non compaiono di proposito (privacy e indicizzazione): restano solo nel CV.
 */

export const site = {
  url: 'https://damiantateo.com',
  name: 'Damian Tateo',
  role: 'Full-Stack Developer & AI Engineer',
  title: 'Damian Tateo · Full-Stack Developer & AI Engineer',
  description:
    'Damian Tateo, sviluppatore full-stack .NET e AI engineer a Bari. Software enterprise, architetture a microservizi, applicazioni web e prodotti potenziati dall’intelligenza artificiale.',
  email: 'damiantateo@gmail.com',
  location: 'Bari, Italia · disponibile in remoto',
  /** Inizio dell’esperienza professionale: gli anni sul sito si calcolano da qui. */
  careerStart: { year: 2018, month: 10 },
  linkedin: 'https://www.linkedin.com/in/damiantateo99dev',
  github: 'https://github.com/DamnedMe',
};

export const nav = [
  { href: '#chi-sono', label: 'Chi sono', i: 1 },
  { href: '#servizi', label: 'Servizi', i: 2 },
  { href: '#focus-ai', label: 'AI', i: 3 },
  { href: '#percorso', label: 'Percorso', i: 4 },
  { href: '#stack', label: 'Stack', i: 5 },
  { href: '#progetti', label: 'Progetti', i: 6 },
  { href: '#cv', label: 'CV', i: 7 },
];

export const dots = [
  { href: '#top', label: 'Inizio' },
  { href: '#chi-sono', label: 'Chi sono' },
  { href: '#servizi', label: 'Servizi' },
  { href: '#focus-ai', label: 'Focus AI' },
  { href: '#percorso', label: 'Percorso' },
  { href: '#stack', label: 'Stack' },
  { href: '#progetti', label: 'Progetti' },
  { href: '#cv', label: 'Curriculum' },
  { href: '#contatti', label: 'Contatti' },
];

/** CV scaricabili (sezione Curriculum): versioni web senza telefono, indirizzo e data di nascita. */
export const cv = [
  { id: 'moderno', title: 'Moderno', text: 'Due pagine a colonne, il più comodo da leggere.' },
  { id: 'europass', title: 'Europass', text: 'Il formato europeo, completo di ogni esperienza.' },
  { id: 'ats', title: 'Per le aziende', text: 'Una colonna sola, pensato per i sistemi di selezione automatica.' },
];
export const cvFile = (id: string, lang: string) => `/cv/damian-tateo-cv-${id}-${lang}.pdf`;

export const manifesto = {
  pre: 'Costruisco software',
  words: ['solido,', 'scalabile,', 'intelligente.'],
  gloss: [
    'Qualità del codice e chiarezza dell’architettura vengono prima di tutto: review, refactoring, niente scorciatoie che si pagano dopo.',
    'Microservizi, comunicazione asincrona, contratti API solidi. Il prodotto cresce un servizio alla volta, senza dover rifare tutto.',
    'LLM e agenti dentro il prodotto, strumenti AI dentro il processo. Dove servono davvero, non per moda.',
  ],
};

export const sectors = [
  ['Produzione', 'Banking', 'ATM', 'Noleggio', 'Retail'],
  ['CRM', 'HR', 'Energia', 'Network marketing'],
];

export const services = [
  {
    title: 'Sviluppo full-stack web',
    text: 'Applicazioni web moderne, dall’API all’interfaccia: back-end .NET, front-end Angular 22 o React, basi dati relazionali e documentali.',
  },
  {
    title: 'Architetture e API a microservizi',
    text: 'Servizi indipendenti che comunicano tra loro, ognuno con un compito preciso e contratti API solidi. Progettati per scalare.',
  },
  {
    title: 'Integrazione AI nei prodotti',
    text: 'LLM, agenti e workflow assistiti da AI, per aggiungere funzionalità intelligenti e accelerare lo sviluppo.',
  },
  {
    title: 'Consulenza tecnica e team leading',
    text: 'Code review, refactoring, mentoring degli sviluppatori junior e gestione del lavoro in metodologia Agile.',
  },
];

export const ai = {
  title: 'Sviluppo software nell’era dell’intelligenza artificiale.',
  lead: 'L’AI entra in due punti: nei prodotti che costruisco e nel modo in cui li costruisco.',
  groups: [
    {
      title: 'Nel prodotto',
      items: [
        { h: 'Prodotti potenziati da AI', p: 'LLM e agenti integrati in applicazioni reali, per funzionalità che prima non c’erano.' },
        { h: 'Prompt engineering', p: 'Prompt e flussi affidabili per modelli generativi in contesti di produzione.' },
      ],
    },
    {
      title: 'Nel processo',
      items: [
        { h: 'Workflow AI-assisted', p: 'Strumenti AI ogni giorno, per accelerare sviluppo, code review e documentazione.' },
        { h: 'Automazioni intelligenti', p: 'Pipeline e script che combinano logica deterministica e AI, per liberare tempo al team.' },
      ],
    },
  ],
};

export type Job = {
  /** Anno mostrato dal contatore (4 cifre). */
  year: string;
  period: string;
  where: string[];
  badge?: 'consulenza' | 'adesso';
  title: string;
  text: string;
  tags: string;
};

export const jobs: Job[] = [
  {
    year: '2017',
    period: 'ago → set 2017',
    where: ['Web agency, Londra'],
    title: 'Stage Web & CMS',
    text: 'I primi siti per aziende clienti, tra CMS WordPress ed e-commerce Magento.',
    tags: 'WordPress · Magento · PHP · HTML · CSS',
  },
  {
    year: '2018',
    period: 'ott 2018 → set 2023',
    where: ['CRM e HR · In sede'],
    title: 'Full-Stack Developer & Team Leader',
    text: 'Siti ASP.NET MVC, WebApi e rilasci in produzione; evoluzione di un CRM proprietario e di un software HR. Team leader di cinque sviluppatori junior. Da qui partono tre incarichi in consulenza.',
    tags: 'C# · ASP.NET MVC · SQL · Entity Framework · Azure DevOps',
  },
  {
    year: '2019',
    period: 'gen 2019 → mar 2020',
    where: ['Banking, ATM · In sede'],
    badge: 'consulenza',
    title: 'Delivery Client SW ATM',
    text: 'Software client su ATM e TCR, analisi dei log e ticket in produzione su scala nazionale.',
    tags: 'Software client · Analisi log · Produzione',
  },
  {
    year: '2020',
    period: 'mar 2020 → apr 2022',
    where: ['Banking · Remoto / ibrido'],
    badge: 'consulenza',
    title: '.NET Back-End Developer',
    text: 'WebApi e pagine ASP.NET WebForms per un portale bancario, report e attività AMS in produzione.',
    tags: '.NET · WebApi · ASP.NET WebForms',
  },
  {
    year: '2022',
    period: 'mag 2022 → set 2023',
    where: ['Noleggio · Full-remote'],
    badge: 'consulenza',
    title: '.NET Full-Stack Developer',
    text: 'WebApi e pagine web del prodotto di noleggio, integrazione con ERP esterno, ticketing e manutenzione applicativa.',
    tags: '.NET · WebApi · Integrazione ERP',
  },
  {
    year: '2023',
    period: 'ott 2023 → mag 2026',
    where: ['Settore produzione · Full-remote'],
    title: '.NET Full-Stack Developer',
    text: 'API back-end su più servizi che comunicano tra loro, microservizi .NET 10 con SQL e NoSQL, front-end Angular 22. Code review, performance e mentoring dei profili junior.',
    tags: '.NET 10 · Angular 22 · SQL Server · MongoDB · GraphQL · RabbitMQ · Docker',
  },
  {
    year: '2026',
    period: 'giu 2026 → oggi',
    where: ['Software enterprise / CRM · Ibrido'],
    badge: 'adesso',
    title: '.NET Senior Full-Stack Developer',
    text: 'Sviluppo full-stack in Agile su un CRM avanzato attivo su tutto il territorio nazionale, con gli strumenti AI più recenti (Cursor, Claude Code).',
    tags: 'C# · .NET · Angular 22 · TypeScript · AI / LLM · SQL Server · Clean Architecture',
  },
];

export const education = [
  { when: '2025, in corso', current: true, title: 'BSc (Hons) in Computer Engineering & Artificial Intelligence', where: 'EPICODE Institute of Technology' },
  { when: '2021', title: 'Piano Smart Working, Innovazione Family Friendly', where: 'Regione Puglia' },
  { when: '2018', title: 'Diploma di Perito Informatico, 100/100', where: 'ITT Luigi Dell’Erba, Castellana Grotte' },
  { when: '2018', title: 'Cambridge English Certificate, livello B2', where: 'ITT Luigi Dell’Erba' },
];

/** Gli strati dello stack, dal basso (Dati) all’alto (AI). In grassetto quello che si usa ogni giorno. */
export const stack = [
  { name: 'Dati', main: ['SQL Server', 'MongoDB'], rest: ['EF Core', 'Dapper', 'LinQ', 'GraphQL'] },
  { name: 'Linguaggi', main: ['C#', 'TypeScript'], rest: ['JavaScript', 'SQL', 'HTML', 'CSS', 'VB.NET', 'C++'] },
  { name: 'Framework & UI', main: ['.NET 10', 'Angular 22'], rest: ['ASP.NET', 'React', 'Razor', 'Bootstrap', 'jQuery'] },
  { name: 'Architettura', main: ['Microservizi', 'Agile / Scrum'], rest: ['REST API', 'messaging con RabbitMQ'] },
  { name: 'DevOps & tooling', main: [], rest: ['Docker', 'Azure DevOps', 'Git', 'Postman', 'Jira', 'Visual Studio'] },
  { name: 'AI', main: ['Sviluppo assistito da AI'], rest: ['integrazione di LLM', 'prompt engineering', 'agenti e automazioni'] },
];

export type Project = {
  name: string;
  /** Lavoro per un cliente oppure progetto personale indipendente. */
  group: 'clienti' | 'personali';
  status: { label: string; mark: 'on' | 'off' | 'o' };
  text: string;
  tags: string;
  /** Anteprima: una sola immagine oppure una per tema. */
  shot?: { src: string; alt: string; w: number; h: number } | { dark: string; light: string; alt: string; w: number; h: number };
  links: { kind: 'site' | 'github' | 'demo'; href: string; label: string }[];
  note?: string;
  placeholder?: string;
};

/** I due gruppi della sezione progetti, nell'ordine in cui compaiono. */
export type ProjectGroup = { id: Project['group']; kicker: string; title: [string, string]; tag: string; text: string };
export const projectGroups: ProjectGroup[] = [
  { id: 'clienti', kicker: 'Lavori', title: ['Per', 'clienti'], tag: 'Per un cliente', text: 'Prodotti in produzione, usati ogni giorno da utenti reali.' },
  { id: 'personali', kicker: 'Personali', title: ['Progetti', 'indipendenti'], tag: 'Indipendente', text: 'Li progetto, sviluppo e rilascio da solo, nel tempo libero. Nessun cliente, nessun team: idee che volevo esistessero.' },
];

export const projects: Project[] = [
  {
    name: 'InsideAuto',
    group: 'clienti',
    status: { label: 'Live', mark: 'on' },
    text: 'Sito vetrina e piattaforma online per il noleggio e la vendita di auto e moto, con prenotazione del deposito bagagli. Sviluppo full-stack e intero processo di rilascio DevOps.',
    tags: 'Web app · Full-stack · Booking · DevOps',
    shot: { src: '/img/prev-insideauto.webp', alt: 'InsideAuto: la home del sito, con il noleggio scooter a Monopoli e i pulsanti per prenotare', w: 1280, h: 800 },
    links: [{ kind: 'site', href: 'https://insideautorent.it/', label: 'insideautorent.it' }],
  },
  {
    name: 'VistaApp',
    group: 'clienti',
    status: { label: 'Live', mark: 'on' },
    text: 'Web app per il test della vista e il training visivo con gli occhialini rosso/blu, a supporto della terapia dell’ambliopia. In produzione con utenti reali: giochi e libri calibrati sui colori di ciascuno, area per i medici, abbonamento Pro con pagamenti online, cinque lingue.',
    tags: 'Web app · React · Supabase · Stripe',
    shot: {
      dark: '/img/prev-vistaapp-dark.webp',
      light: '/img/prev-vistaapp-light.webp',
      alt: 'VistaApp: la dashboard di amministrazione e le pagine Test, Libri e Giochi, una sopra l’altra',
      w: 1600,
      h: 1000,
    },
    links: [{ kind: 'site', href: 'https://vistaapp.it/', label: 'vistaapp.it' }],
  },
  {
    name: 'Ideal',
    group: 'personali',
    status: { label: 'Beta', mark: 'off' },
    text: 'Un IDE desktop open source per sviluppatori .NET: worktree, editor, Azure e SQL in un posto solo, più un client mobile (Ideal-eco), da scaricare dal sito, per lavorare anche dal telefono.',
    tags: 'Open source · TypeScript · IDE desktop · Client mobile',
    shot: { src: '/img/prev-ideal.webp', alt: 'Ideal: l’editor con l’albero dei file e il codice aperto', w: 1280, h: 800 },
    links: [
      { kind: 'github', href: 'https://github.com/DamnedMe/Ideal', label: 'Ideal su GitHub' },
      { kind: 'site', href: 'https://damnedme.github.io/Ideal/', label: 'Sito' },
    ],
  },
  {
    name: 'Trillo',
    group: 'personali',
    status: { label: 'Versione 0.8', mark: 'off' },
    text: 'App leggera per la messaggistica del team: chat, chiamate e videochiamate cifrate end-to-end con MLS, file, sondaggi, messaggi vocali e calendario delle riunioni. Gira su Windows 11 e Linux, e sul telefono come web app.',
    tags: 'Rust · Slint · Cifratura E2E · WebAssembly',
    shot: {
      dark: '/img/prev-trillo-dark.webp',
      light: '/img/prev-trillo-light.webp',
      alt: 'Trillo: la chat di un gruppo con file, messaggio vocale e sondaggio, e i widget della prossima riunione a destra',
      w: 1280,
      h: 800,
    },
    links: [
      { kind: 'github', href: 'https://github.com/DamnedMe/trillo', label: 'Trillo su GitHub' },
      { kind: 'site', href: 'https://github.com/DamnedMe/trillo/releases', label: 'Scarica' },
    ],
  },
  {
    name: 'EpicFeed',
    group: 'personali',
    status: { label: 'Demo online', mark: 'on' },
    text: 'Prende i dati della piattaforma studenti Epicode e li trasforma in un feed in stile TikTok.',
    tags: 'TypeScript · Parser',
    shot: {
      dark: '/img/prev-epicfeed-dark.webp',
      light: '/img/prev-epicfeed-light.webp',
      alt: 'EpicFeed: quattro schermate dell’app, feed a battute, domande, ripasso e profilo',
      w: 1400,
      h: 628,
    },
    links: [
      { kind: 'github', href: 'https://github.com/DamnedMe/EpicFeed', label: 'EpicFeed su GitHub' },
      { kind: 'demo', href: 'https://study-feed-steel.vercel.app', label: 'Demo' },
    ],
  },
];

/** Testi dell'interfaccia e frasi fuori dai dati. La versione inglese è in en.ts, con la stessa forma. */
export const ui = {
  lang: 'it',
  locale: 'it_IT',
  switchTo: { href: '/en/', code: 'EN', label: 'Read this site in English', lang: 'en' },
  navAria: 'Navigazione',
  brandTop: 'Portfolio',
  backToTop: 'Torna all’inizio',
  dockAria: 'Navigazione rapida',
  dotsAria: 'Scene',
  themeAria: 'Cambia tema chiaro o scuro',
  contact: 'Contatti',
  hero: {
    leadPre: 'Da oltre',
    leadPost: 'anni progetto e sviluppo software enterprise: architetture a microservizi, applicazioni web complesse e prodotti potenziati dall’intelligenza artificiale.',
    cta1: 'Lavoriamo insieme',
    cta2: 'Guarda i progetti',
    cta3: 'Scarica il CV',
    cue: 'Scorri: le tessere si compongono',
  },
  bio: {
    big: 'Sono uno sviluppatore full-stack con un solido background .NET e un focus crescente sull’intelligenza artificiale dentro i prodotti software.',
    photoAlt: 'Ritratto di Damian Tateo, con occhiali, camicia bianca e giacca scura',
    paras: [
      'Ho lavorato in team agili su prodotti complessi, occupandomi di back-end, front-end, basi dati relazionali e NoSQL, microservizi e DevOps.',
      'Curo la qualità del codice, la chiarezza dell’architettura e la collaborazione con il team, perché un buon software nasce da entrambe.',
    ],
    sectorsLabel: 'Settori in cui ho lavorato',
    stats: ['anni su prodotti enterprise', 'settori diversi, dal banking all’energia', 'incarichi in consulenza, tra banking e noleggio', 'Italia, disponibile in remoto'],
  },
  services: { kicker: 'Servizi', sub: 'Cosa posso fare per la tua azienda, dall’idea al rilascio in produzione.' },
  ai: { kicker: 'Focus AI' },
  path: { kicker: 'Percorso', subPost: 'anni su prodotti reali, a contatto con clienti enterprise.', consulting: 'In consulenza', now: 'Adesso' },
  education: { kicker: 'Formazione' },
  stack: { kicker: 'Stack', sub: 'Dal database all’interfaccia, fino all’AI. Si legge dal basso.', note: 'In evidenza quello che uso ogni giorno.' },
  projects: { kicker: 'Progetti', sub: 'Lavori per clienti e progetti miei, costruiti da solo.', one: 'progetto', many: 'progetti' },
  cv: { kicker: 'Curriculum', brand: 'Curriculum', title: 'Il mio CV, nel formato che preferisci.', sub: 'In italiano e in inglese, in PDF.', it: 'Italiano', en: 'English', aria: 'Scarica il CV' },
  contacts: {
    title: 'Lavoriamo insieme.',
    lead: 'Hai un progetto, un prodotto da costruire o vuoi rafforzare il tuo team? Scrivimi: rispondo entro 24 ore.',
    copy: 'Copia email',
    copied: 'Email copiata',
    copyFail: 'Seleziona l’indirizzo e copialo',
    footerRole: 'Full-Stack & AI Developer',
    madeWith: 'Fatto con Astro e Three.js',
  },
  knowsAbout: ['.NET', 'C#', 'Angular 22', 'TypeScript', 'Microservizi', 'Intelligenza artificiale', 'LLM'],
  yearWords: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove', 'venti'],
};
export type UI = typeof ui;

/** Anni compiuti dall’inizio della carriera alla data indicata (calcolati anche al momento della build). */
export function yearsOfExperience(now = new Date()): number {
  const { year, month } = site.careerStart;
  return now.getFullYear() - year - (now.getMonth() + 1 < month ? 1 : 0);
}

export function yearsInWords(n: number, words: string[], capital = false): string {
  const w = words[n] ?? String(n);
  return capital ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}
