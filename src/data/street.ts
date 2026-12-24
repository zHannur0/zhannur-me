// Stops of the 3D street (src/scripts/street.ts), oldest job first, then side projects, then an empty lot.
// Everything is derived from `experience` and `projects` in site.ts: edit the facts there.
// Only the looks (colour, which mock-up hangs on the roof) live here.
import type { Node } from '../components/react/MockNode';
import { contactHref, experience, projects } from './site';
import mocks from './mocks.json';
import { projectMocks } from './projectMocks';

export type RoomId = 'kami' | 'zerde' | 'edu' | 'fams' | 'mynnanbir' | 'shaqyru';
export type Prop = 'crane' | 'tables' | 'shapes' | 'flag' | 'globe' | 'tree';
export type Stop = {
  kind: 'job' | 'truck' | 'lot';
  name: string;
  years: string;
  floors: number; // one per calendar year
  current: boolean;
  tile: string;
  ink: string;
  mock?: Node;
  prop?: Prop;
  room?: RoomId; // has a door you can walk through
};
export type StopInfo = Stop & { role: string; description?: string; note?: string; tags: string[]; href?: string; linkLabel?: string };

const looks: Record<string, { tile: string; ink: string; mock?: string; project?: string; prop?: Prop }> = {
  'Globerce Capital': { tile: '#14694A', ink: '#E6F2EC', mock: 'glob', prop: 'crane' },
  Akvelon: { tile: '#9BE89B', ink: '#111827', mock: 'akv', prop: 'globe' },
  'ZERDE AI': { tile: '#EDEDEA', ink: '#111111', mock: 'zerde', project: 'zerde', prop: 'shapes' },
  'Kami Group': { tile: '#E8572A', ink: '#FFFFFF', mock: 'kami', project: 'kami', prop: 'tables' },
  'Digis AV': { tile: '#2B59C3', ink: '#FFFFFF', mock: 'digis', prop: 'flag' },
  'nFactorial School': { tile: '#FF8FA3', ink: '#111111', prop: 'tree' },
  'Edukey Courses': { tile: '#FF4A00', ink: '#111111', mock: 'edu', project: 'edu' },
  'SDU Technopark': { tile: '#F2C94C', ink: '#111111', prop: 'tree' },
};

type RoomText = {
  title: string;
  actions: { id: string; label: string; toggle?: boolean }[]; // ids are handled in src/scripts/rooms/<room>.ts
  story: { label: string; text: string }[];
};
const emptyStory = () => ['The problem', 'What I built', 'The hardest part'].map((label) => ({ label, text: '' }));

/** Rooms behind the "open" doors. `story` is shown under the demo; empty lines are not rendered.
 *  TODO: replace emptyStory() with your own words, they are what proves the work. */
export const rooms: Record<RoomId, RoomText> = {
  kami: { title: 'From tap to table', story: emptyStory(), actions: [
    { id: 'pizza', label: 'Order pizza' }, { id: 'burger', label: 'Order burger' }, { id: 'coffee', label: 'Order coffee' }, { id: 'delivery', label: 'Delivery', toggle: true }] },
  zerde: { title: 'The lesson machine', story: emptyStory(), actions: [
    { id: 'photosynthesis', label: 'Photosynthesis' }, { id: 'fractions', label: 'Fractions' }, { id: 'volcanoes', label: 'Volcanoes' }] },
  edu: { title: 'A page you play', story: emptyStory(), actions: [
    { id: 'jump', label: 'Jump' }, { id: 'restart', label: 'Start over' }] },
  fams: { title: 'Who has paid?', story: emptyStory(), actions: [
    { id: 'split', label: 'Split the bill' }, { id: 'pay', label: 'One pays' }, { id: 'remind', label: 'Remind the rest' }] },
  mynnanbir: { title: 'Rare answers win', story: emptyStory(), actions: [
    { id: 'a0', label: 'бешбармақ' }, { id: 'a1', label: 'қуырдақ' }, { id: 'a2', label: 'сірне' }, { id: 'again', label: 'Play again' }] },
  shaqyru: { title: 'Build an invitation', story: emptyStory(), actions: [
    { id: 'photo', label: 'Photo' }, { id: 'video', label: 'Video' }, { id: 'date', label: 'Date' }, { id: 'map', label: 'Map' }, { id: 'send', label: 'Send to guests' }] },
};
const roomOf = (projectId?: string) => (projectId && projectId in rooms ? (projectId as RoomId) : undefined);

const mockOf = (id?: string): Node | undefined => (id ? ((mocks as Record<string, Node>)[id] ?? projectMocks[id]) : undefined);

/** "2024 — 2026" → 3, "2026 — Now" → years up to the build date, "2024" → 1 */
const yearsTouched = (years: string) => {
  const from = Number(years.match(/\d{4}/)?.[0]);
  const to = /now/i.test(years) ? new Date().getFullYear() : Number(years.match(/\d{4}/g)?.at(-1));
  return Math.max(1, to - from + 1);
};

const jobs: StopInfo[] = [...experience].reverse().map((j) => {
  const look = looks[j.company] ?? { tile: '#8A8A88', ink: '#111111' };
  const project = projects.find((p) => p.id === look.project);
  return {
    kind: 'job', name: j.company, years: j.years, floors: yearsTouched(j.years), current: !!j.current,
    tile: look.tile, ink: look.ink, mock: mockOf(look.mock), prop: look.prop, room: roomOf(look.project),
    role: j.role, description: j.description ?? project?.description, note: j.note?.label, tags: j.tags,
    href: project?.href, linkLabel: project && `Open ${project.title}`,
  };
});

const trucks: StopInfo[] = projects
  .filter((p) => p.client === 'Personal project')
  .map((p) => ({
    kind: 'truck', name: p.title, years: p.years, floors: 1, current: false,
    tile: p.tile, ink: p.ink, mock: mockOf(p.id), room: roomOf(p.id),
    role: p.client, description: p.description, tags: [], href: p.href, linkLabel: `Open ${p.title}`,
  }));

const lot: StopInfo = {
  kind: 'lot', name: 'Your company?', years: '', floors: 0, current: false, tile: '#4ADE80', ink: '#062B16',
  role: 'Next building on the street', description: 'This lot is still empty. Tell me what you are building.', tags: [],
  href: contactHref, linkLabel: 'Let’s talk',
};

export const stops: StopInfo[] = [...jobs, ...trucks, lot];
/** Where the stickman lands: the newest job. */
export const startStop = jobs.length - 1;
