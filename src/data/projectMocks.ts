// Hand-made mock-ups for the "Selected work" cells that are not drawn in Pencil.
// Same node format as mocks.json (see scripts/extract-mocks.py); every mock is 180 × 120.
import type { Node } from '../components/react/MockNode';

const rect = (x: number, y: number, w: number, h: number, fill: string, r?: number): Node => ({ t: 'rectangle', x, y, w, h, fill, r });
const text = (x: number, y: number, s: string, fill: string, size = 6.5, font: 'mono' | 'sans' = 'mono'): Node => ({ t: 'text', x, y, text: s, fill, size, font });
const mock = (fill: string, children: Node[]): Node => ({ t: 'frame', w: 180, h: 120, r: 3, fill, auto: false, children });

/* fams: family members around the plan owner, each with a payment status (like the real landing page) */
const fams = (() => {
  const person = (x: number, y: number, initials: string, bg: string, fg: string, status: string, sbg: string, sfg: string): Node[] => [
    { t: 'frame', x, y, w: 30, h: 30, r: 15, fill: bg, stroke: '#FFFFFF', sw: 2, center: true, children: [text(0, 0, initials, fg, 9, 'sans')] },
    {
      t: 'frame', x: x - 10, y: y + 31, w: 50, h: 12, center: true,
      children: [{ t: 'frame', r: 6, fill: sbg, pad: [2, 5], auto: true, children: [text(0, 0, status, sfg, 5.5, 'sans')] }],
    },
  ];
  return mock('#F5F5F7', [
    ...person(26, 12, 'MA', '#EBD9FB', '#5B2A86', '✓ paid', '#DCF5E3', '#1E7A3C'),
    ...person(124, 12, 'TI', '#EBD9FB', '#5B2A86', 'checking', '#FFF1D6', '#9A6200'),
    ...person(30, 64, 'KA', '#EBD9FB', '#5B2A86', '2 450 ₸', '#FDE2E2', '#B42318'),
    ...person(120, 64, 'AR', '#D6E6FF', '#1E4E8C', 'soon', '#ECECEE', '#444444'),
    { t: 'frame', x: 66, y: 34, w: 48, h: 48, r: 24, fill: '#FBD5E0', stroke: '#FFFFFF', sw: 2, center: true, children: [text(0, 0, 'AI', '#8B1A3A', 14, 'sans')] },
  ]);
})();

/* Mynnanbir: today's question and answers; the rarer the answer, the more points */
const mynnanbir = (() => {
  const row = (y: number, answer: string, pts: string, rare = false): Node[] => [
    rect(14, y, 152, 16, rare ? '#FEC50C' : '#FFFFFFE6', 4),
    text(22, y + 5, answer, '#062B33', 6.5, 'sans'),
    { t: 'frame', x: 136, y: y + 3, w: 24, h: 10, r: 5, fill: rare ? '#062B33' : '#00AFCA26', center: true, children: [text(0, 0, pts, rare ? '#FEC50C' : '#00728A', 5.5)] },
  ];
  return mock('#00AFCA', [
    text(14, 10, 'day 127 · 3 / 5', '#FFFFFFB3', 5.5),
    text(14, 22, 'Ұлттық тағамды ата', '#FFFFFF', 9, 'sans'),
    ...row(42, 'бешбармақ', '+1'),
    ...row(62, 'қуырдақ', '+6'),
    ...row(82, 'сірне', '+40', true),
  ]);
})();

/* Edukey Code: pixel-art landing with coins, an XP bar and a big pixel button */
const edu = (() => {
  const coin = (x: number, y: number): Node => ({ t: 'frame', x, y, w: 12, h: 12, r: 6, fill: '#FFD43B', stroke: '#C99A00', sw: 1.5, auto: false, children: [rect(4.5, 3, 1.5, 6, '#FFF3B0')] });
  return mock('#FFF6D6', [
    { t: 'frame', x: 14, y: 14, w: 64, h: 40, fill: '#FFB627', stroke: '#111111', sw: 2, auto: false,
      children: [rect(4, 4, 52, 28, '#E4E0F0'), rect(10, 12, 40, 3, '#111111'), rect(14, 19, 32, 3, '#11111166')] },
    coin(96, 18), coin(112, 26), coin(128, 18),
    text(96, 42, 'XP 1 250', '#111111', 6.5),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect(96 + i * 9, 52, 7, 5, i < 5 ? '#2BB673' : '#1111111F')),
    { t: 'frame', x: 14, y: 72, w: 152, h: 30, fill: '#FF4A00', stroke: '#111111', sw: 2, center: true, children: [text(0, 0, 'ҚАРАУ', '#FFD400', 12)] },
  ]);
})();

/* Shaqyru: an invitation page next to the builder's block list */
const shaqyru = (() => {
  const block = (y: number, label: string, on = false): Node => ({
    t: 'frame', x: 104, y, w: 62, h: 15, r: 4, fill: on ? '#7A4E2D' : '#FFFFFF', auto: true, pad: [0, 6], gap: 4,
    children: [rect(0, 0, 5, 5, on ? '#F4D9B8' : '#C9A27E', 1), text(0, 0, label, on ? '#FFF4E8' : '#5A3E2B', 6)],
  });
  return mock('#F4ECE4', [
    { t: 'frame', x: 16, y: 10, w: 76, h: 112, r: 8, fill: '#FFFFFF', auto: false,
      children: [
        rect(6, 6, 64, 42, '#C9A27E', 5),
        { t: 'icon', icon: 'play', x: 32, y: 21, w: 12, h: 12, fill: '#FFFFFF' },
        { t: 'frame', x: 0, y: 54, w: 76, h: 12, center: true, children: [text(0, 0, 'Шақыру', '#5A3E2B', 9, 'sans')] },
        { t: 'frame', x: 0, y: 68, w: 76, h: 8, center: true, children: [text(0, 0, '12 · 09 · 18:00', '#5A3E2B99', 5.5)] },
        rect(14, 84, 48, 12, '#7A4E2D', 6),
      ] },
    block(18, 'photo'), block(37, 'video', true), block(56, 'map'), block(75, 'RSVP'),
  ]);
})();

export const projectMocks: Record<string, Node> = { fams, mynnanbir, edu, shaqyru };
