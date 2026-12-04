// All your personal info lives here: edit this file to update the site.
export const site = {
  name: 'Zhannurkhan A.',
  fullName: 'Zhannurkhan Arystambek',
  title: 'Zhannurkhan Arystambek · Software engineer',
  description: 'Zhannurkhan Arystambek, software engineer in Almaty. I build web products people use, from architecture to release.',
  email: 'zhannurkhan04@gmail.com',
  github: 'https://github.com/zHannur0',
  telegram: 'https://t.me/arstmbk',
  linkedin: '', // TODO: your LinkedIn profile URL
  cv: '', // TODO: put your CV in public/ (e.g. public/cv.pdf) and set '/cv.pdf'
  location: 'Almaty, GMT+5',
};

export const contactHref = '/#contact';

export const nav = [
  { label: 'Work', href: '/#projects' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

export const hero = {
  line1: 'Software engineer.',
  line2: 'I build products people use.',
};

/** Captions on the hero snapshot cards. Keys are card slots in src/data/hero-cards.json;
 *  kami, zerde, digis and glob use the hand-made visuals in src/data/heroVisuals.ts. */
export const heroCards: Record<string, { company: string; year: string; metric: string; note?: string; href?: string }> = {
  kami: { company: 'LeetCode', year: '200+ problems', metric: 'Problem solver' },
  zerde: { company: 'Systems', year: 'end to end', metric: 'Architecture' },
  akv: { company: 'Clean code', year: 'daily', metric: 'Code reviews' },
  digis: { company: 'Delivery', year: 'every PR', metric: 'Deploy & CI/CD' },
  glob: { company: 'Experience', year: '2022–now', metric: '4 years' },
  stack: { company: 'Stack', year: 'daily', metric: 'React + Node', note: 'and FastAPI when Python fits' },
  gh: { company: 'GitHub', year: 'always', metric: '@zHannur0', note: 'side projects live here', href: site.github },
};

// Story paragraph. Each inner array is one line on desktop (matches the design's line breaks).
export const story: string[] = [
  'I build products people use every day.',
  'Software developer and product-minded',
  'engineer. I work from business problem',
  'to production code, not just from',
  'ticket to ticket.',
];

export const companies = [
  { name: 'Globerce Capital', weight: 500 },
  { name: 'Akvelon', weight: 600 },
  { name: 'ZERDE AI', weight: 700 },
  { name: 'Kami Group', weight: 500 },
  { name: 'Digis AV', weight: 600 },
  { name: 'nFactorial', weight: 500 },
  { name: 'SDU Technopark', weight: 400 },
  { name: 'Edukey', weight: 600 },
];

export type Job = {
  company: string;
  years: string;
  role: string;
  description?: string;
  tags: string[];
  current?: boolean;
  note?: { label: string; bg: string; fg: string }; // margin note chip
};

export const experience: Job[] = [
  { company: 'Globerce Capital', years: '2026 — Now', role: 'Software Developer', current: true,
    description: 'Building two products end to end: architecture, technical decisions and code quality.',
    tags: ['architecture', 'frontend', 'backend'] },
  { company: 'Akvelon', years: '2026', role: 'Software Developer',
    description: 'Code reviews and product development for international clients.',
    tags: ['code review', 'product development'] },
  { company: 'ZERDE AI', years: '2025 — Now', role: 'Product Owner', current: true,
    description: 'AI tools that generate video, slides, games and lesson materials for educators.',
    tags: ['product', 'frontend', 'growth'],
    note: { label: '100+ clients', bg: '#EDEDEA', fg: '#111111' } },
  { company: 'Kami Group', years: '2024 — 2026', role: 'Software Developer',
    description: 'Online menus, orders, payments, delivery and maps that work on every device.',
    tags: ['menus', 'orders', 'payments', 'maps'],
    note: { label: '4,000+ venues', bg: '#E8572A', fg: '#FFFFFF' } },
  { company: 'Digis AV', years: '2024', role: 'Software Engineer',
    description: 'Frontend of a nationwide school platform: dashboards, school maps, games.',
    tags: ['dashboards', 'school maps', 'edu games'],
    note: { label: 'used daily, nationwide', bg: '#2B59C3', fg: '#FFFFFF' } },
  { company: 'nFactorial School', years: '2023 — 2024', role: 'Software Developer & Mentor', tags: ['development', 'mentoring'] },
  { company: 'Edukey Courses', years: '2023 — 2024', role: 'Software Developer', tags: ['development'] },
  { company: 'SDU Technopark', years: '2022 — 2023', role: 'Intern Software Developer & Mentor', tags: ['internship', 'mentoring'] },
];

export const education = { label: 'EDUCATION', big: 'SDU ’25', sub: 'BSc Information Systems · GPA 3.56' };

export type Service = { title: string; description: string; tags: string[] };

// "What I do" accordion. Only #1 has copy in the design; #2–#4 are drafts. TODO: review/rewrite.
export const services: Service[] = [
  { title: 'Project architecture',
    description: 'How the code is organized, how data moves through it and how it will grow, decided early so the project stays easy to change.',
    tags: ['structure', 'data flow', 'typescript', 'next.js'] },
  { title: 'End-to-end features',
    description: 'From database to interface: NestJS and FastAPI backends, Postgres, and the UI that ships with them.',
    tags: ['nestjs', 'fastapi', 'postgres', 'docker'] },
  { title: 'Performance',
    description: 'Fast on slow phones and busy networks: rendering strategy, caching and measuring what users actually feel.',
    tags: ['web vitals', 'ssr', 'caching'] },
  { title: 'Product thinking',
    description: 'I start from the business problem: scope, metrics and trade-offs before the first line of code.',
    tags: ['discovery', 'metrics', 'growth'] },
];

export const dailyDrivers = { label: 'DAILY DRIVERS', big: 'TS · React', sub: 'NestJS · FastAPI · Docker' };

export type Project = {
  id: string; // mock-up key in mocks.json (from Pencil) or projectMocks.ts (hand-made)
  title: string;
  client: string;
  years: string;
  description: string;
  tile: string; // cell colour on hover
  ink: string; // text colour on top of the tile
  href?: string; // opens in a new tab
};

// "Selected work" grid. TODO: years for fams, Mynnanbir, Edukey Code and Shaqyru; Shaqyru link.
export const projects: Project[] = [
  { id: 'kami', title: 'Online Menu', client: 'Kami Group', years: '2024–26', tile: '#E8572A', ink: '#FFFFFF',
    description: 'QR menus with orders, payments and delivery for 4,000+ venues.', href: 'https://promo.kamiqr.com/' },
  { id: 'zerde', title: 'ZERDE AI', client: 'Product Owner', years: '2025–', tile: '#EDEDEA', ink: '#111111',
    description: 'Generates lessons, slides, videos and games for educators.', href: 'https://zerde.ai/' },
  { id: 'fams', title: 'fams', client: 'Personal project', years: '', tile: '#E9D5FF', ink: '#111111',
    description: 'Share a family subscription and split the bill: see who paid, remind the rest.', href: 'https://www.myfams.online/' },
  { id: 'mynnanbir', title: 'Mynnanbir', client: 'Personal project', years: '', tile: '#00AFCA', ink: '#062B33',
    description: 'A daily quiz in Kazakh. The rarer your answer, the more points it gets.', href: 'https://mynnanbir.fun/' },
  { id: 'edu', title: 'Edukey Code', client: 'Edukey', years: '', tile: '#FF4A00', ink: '#111111',
    description: 'A landing page for a coding school that plays like a pixel game.', href: 'https://landing-edu.vercel.app/' },
  { id: 'shaqyru', title: 'Shaqyru', client: 'Personal project', years: '', tile: '#7A4E2D', ink: '#FFF4E8',
    description: 'An invitation site builder: photos, video, the date and the map on one page.' },
];

// Contact section
export const contactFacts = ['reply within 24h', site.location, 'open to product work'];
