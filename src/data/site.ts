// All your personal info lives here: edit this file to update the site.
export const site = {
  name: 'Zhannurkhan A.',
  fullName: 'Zhannurkhan Arystambek',
  title: 'Zhannurkhan A. · Software engineer',
  description: 'Software engineer. I help you sell your product.',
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
  line2: 'I help you sell your product.',
};

// Story paragraph. Each inner array is one line on desktop (matches the design's line breaks).
export const story: string[] = [
  'I build products people use every day.',
  'Software developer and product-minded',
  'engineer. I’ve shipped software for 10,000+',
  'restaurants, a nationwide school platform',
  'and AI tools for educators. I work from',
  'business problem to production code,',
  'not just from ticket to ticket.',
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
    description: 'Lead frontend for two products: architecture, technical direction and code quality.',
    tags: ['architecture', 'frontend', 'backend'] },
  { company: 'Akvelon', years: '2026', role: 'Software Developer',
    description: 'Code reviews and product work impacting global operations (under NDA).',
    tags: ['code review', 'product development'] },
  { company: 'ZERDE AI', years: '2025 — Now', role: 'Product Owner', current: true,
    description: 'AI tools that generate video, slides, games and lesson materials for educators.',
    tags: ['product', 'frontend', 'growth'],
    note: { label: '100+ clients', bg: '#EDEDEA', fg: '#111111' } },
  { company: 'Kami Group', years: '2024 — 2026', role: 'Software Developer',
    description: 'Online menus, orders, payments, delivery and maps that work on every device.',
    tags: ['menus', 'orders', 'payments', 'maps'],
    note: { label: '10,000+ venues', bg: '#E8572A', fg: '#FFFFFF' } },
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
  { title: 'Frontend architecture',
    description: 'React, Next.js and TypeScript apps built to scale and stay maintainable.',
    tags: ['react', 'next.js', 'typescript', 'redux'] },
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
  id: 'kami' | 'zerde' | 'digis' | 'glob' | 'akv' | 'gh'; // mock-up key in mocks.json
  title: string;
  client: string;
  years: string;
  description: string;
  tile: string; // cell colour on hover
  ink: string; // text colour on top of the tile
  href?: string; // TODO: project / repo links
};

// "Selected work" grid. Online Menu and ZERDE copy come from the design; the rest are drafts. TODO: review.
export const projects: Project[] = [
  { id: 'kami', title: 'Online Menu', client: 'Kami Group', years: '2024–26', tile: '#E8572A', ink: '#FFFFFF',
    description: 'Menus, orders, payments and delivery for 10,000+ venues.' },
  { id: 'zerde', title: 'ZERDE AI', client: 'Product Owner', years: '2025–', tile: '#EDEDEA', ink: '#111111',
    description: 'Generates lessons, slides, videos and games for educators.' },
  { id: 'digis', title: 'School Platform', client: 'Digis AV', years: '2024', tile: '#2B59C3', ink: '#FFFFFF',
    description: 'Dashboards, school maps and games, used daily nationwide.' },
  { id: 'glob', title: 'Two Products', client: 'Globerce Capital', years: '2026–', tile: '#0F3D2E', ink: '#E6F2EC',
    description: 'Frontend lead on two fintech products. Details under NDA.' },
  { id: 'akv', title: 'Global Ops', client: 'Akvelon', years: '2026', tile: '#111827', ink: '#E5E7EB',
    description: 'Code reviews and product work for global operations.' },
  { id: 'gh', title: 'Side Projects', client: 'github.com/zHannur0', years: 'ongoing', tile: '#FF8FA3', ink: '#111111',
    description: 'Experiments, tools and things I build for fun.', href: 'https://github.com/zHannur0' },
];

// Contact section
export const contactFacts = ['reply within 24h', site.location, 'open to product work'];
