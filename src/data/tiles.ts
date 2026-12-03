// Hero work tiles. Positions/sizes come straight from the Pencil frames
// (desktop frame 1440x900, mobile frame 390x844).
export type Tile = {
  id: string;
  bg: string;
  fg: string; // base text colour (label/sub use alpha variants)
  label: string;
  big?: string;
  sub?: string;
  code?: string[];
  x: number; y: number; w: number; h: number; size: number;
};

const ink = '#111111';
const white = '#FFFFFF';

export const desktopTiles: Tile[] = [
  { id: 'kami', bg: '#E8572A', fg: white, label: 'KAMI GROUP — ONLINE MENU', big: '10,000+', sub: 'restaurants on one menu engine', x: 136, y: 54, w: 232, h: 130, size: 29 },
  { id: 'zerde', bg: '#EDEDEA', fg: ink, label: 'ZERDE AI', big: '100+ educators', sub: 'AI lessons, video & games', x: 596, y: 36, w: 220, h: 124, size: 27 },
  { id: 'code', bg: '#111827', fg: '#E5E7EB', label: '~/ship.ts', code: ['const ship = async (idea) =>', '  await build(idea)', '    .then(sell)'], x: 1039, y: 62, w: 236, h: 130, size: 12 },
  { id: 'digis', bg: '#2B59C3', fg: white, label: 'DIGIS AV', big: '1 nation', sub: 'school platform, used daily', x: 36, y: 330, w: 136, h: 170, size: 30 },
  { id: 'glob', bg: '#0F3D2E', fg: '#E6F2EC', label: 'GLOBERCE CAPITAL', big: '2 products', sub: 'frontend lead', x: 1196, y: 362, w: 196, h: 110, size: 24 },
  { id: 'stack', bg: '#F2C94C', fg: ink, label: 'STACK', big: 'React · Next.js', sub: 'NestJS · FastAPI · Postgres', x: 140, y: 612, w: 244, h: 126, size: 28 },
  { id: 'gh', bg: '#FF8FA3', fg: ink, label: 'GITHUB', big: '@zHannur0', sub: 'side projects & experiments', x: 1030, y: 606, w: 236, h: 132, size: 29 },
];

export const mobileTiles: Tile[] = [
  { id: 'kami', bg: '#E8572A', fg: white, label: 'KAMI GROUP', big: '10,000+', sub: 'restaurants on one menu', x: 16, y: 64, w: 150, h: 92, size: 19 },
  { id: 'zerde', bg: '#EDEDEA', fg: ink, label: 'ZERDE AI', big: '100+ educators', sub: 'AI lessons & games', x: 204, y: 34, w: 162, h: 90, size: 19 },
  { id: 'digis', bg: '#2B59C3', fg: white, label: 'DIGIS AV', big: '1 nation', sub: 'school platform', x: -30, y: 212, w: 116, h: 132, size: 19 },
  { id: 'glob', bg: '#0F3D2E', fg: '#E6F2EC', label: 'GLOBERCE', big: '2 products', sub: 'frontend lead', x: 262, y: 196, w: 150, h: 84, size: 19 },
  { id: 'stack', bg: '#F2C94C', fg: ink, label: 'STACK', big: 'React · Next.js', sub: 'NestJS · FastAPI', x: 20, y: 592, w: 164, h: 90, size: 19 },
  { id: 'gh', bg: '#FF8FA3', fg: ink, label: 'GITHUB', big: '@zHannur0', sub: 'side projects', x: 214, y: 628, w: 156, h: 92, size: 19 },
];
