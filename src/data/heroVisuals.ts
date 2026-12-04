// Hand-made visuals for hero cards that are not drawn in Pencil (yet).
// Keyed by the card slot from hero-cards.json; they replace that slot's Pencil visual.
// Coordinates are for a 230 × 96 visual (a 240-wide card) and scale with the card.
import type { Node } from '../components/react/MockNode';

export const VISUAL_BASE = 230;

const rect = (x: number, y: number, w: number, h: number, fill: string, r?: number): Node => ({ t: 'rectangle', x, y, w, h, fill, r });
const text = (x: number, y: number, s: string, fill: string, size = 6.5, font: 'mono' | 'sans' = 'mono'): Node => ({ t: 'text', x, y, text: s, fill, size, font });

/* Solved problems list on orange (slot "kami") */
const problems = (() => {
  const level = { Easy: ['#00B8A3', '#00B8A31A'], Medium: ['#B07A00', '#FFC01E2E'], Hard: ['#EF4743', '#EF47431A'] } as const;
  const rows: [string, keyof typeof level][] = [
    ['1. Two Sum', 'Easy'], ['146. LRU Cache', 'Medium'], ['42. Trapping Rain Water', 'Hard'], ['200. Number of Islands', 'Medium'],
  ];
  return {
    fill: '#E8572A',
    children: [
      text(12, 16, '200+', '#FFFFFF', 14, 'sans'),
      text(12, 34, 'solved', '#FFFFFFAA', 6),
      rect(12, 48, 28, 3, '#FFFFFF88', 1.5), rect(12, 55, 20, 3, '#FFFFFF55', 1.5),
      {
        t: 'frame', x: 54, y: 10, w: 164, h: 96, r: 6, fill: '#FFFFFF', auto: false,
        children: rows.flatMap(([title, lv], i): Node[] => {
          const y = 8 + i * 18;
          return [
            ...(i ? [rect(8, y - 4.5, 148, 0.5, '#00000014')] : []),
            rect(8, y, 9, 9, '#22C55E', 4.5),
            { t: 'icon', icon: 'check', x: 9.75, y: y + 1.75, w: 5.5, h: 5.5, fill: '#FFFFFF' },
            text(23, y + 1.5, title, '#111111', 6.5, 'sans'),
            { t: 'frame', x: 122, y: y - 0.5, r: 5, fill: level[lv][1], pad: [2, 4], auto: true, children: [text(0, 0, lv, level[lv][0], 5.5)] },
          ];
        }),
      },
    ] as Node[],
  };
})();

/* Architecture diagram on light grey (slot "zerde") */
const architecture = (() => {
  const box = (x: number, y: number, label: string, dark = false): Node => ({
    t: 'frame', x, y, w: 46, h: 20, r: 4, fill: dark ? '#111111' : '#FFFFFF', stroke: '#0000001A', sw: 1, center: true,
    children: [text(0, 0, label, dark ? '#FFFFFF' : '#111111', 6)],
  });
  const L = '#11111140';
  return {
    fill: '#EDEDEA',
    children: [
      rect(58, 23.5, 17, 1.5, L), rect(58, 63.5, 17, 1.5, L), rect(74, 23.5, 1.5, 41.5, L), rect(74, 43.5, 18, 1.5, L),
      rect(138, 43.5, 17, 1.5, L), rect(154, 23.5, 1.5, 41.5, L), rect(154, 23.5, 18, 1.5, L), rect(154, 63.5, 18, 1.5, L),
      box(12, 14, 'web'), box(12, 54, 'mobile'),
      box(92, 34, 'api', true),
      box(172, 14, 'postgres'), box(172, 54, 'redis'),
      text(12, 83, 'client', '#11111166', 5.5), text(92, 83, 'service', '#11111166', 5.5), text(172, 83, 'data', '#11111166', 5.5),
    ] as Node[],
  };
})();

/* CI pipeline on blue (slot "digis") */
const ci = (() => {
  const step = (x: number, name: string, time: string): Node => ({
    t: 'frame', x, y: 30, w: 58, h: 34, r: 6, fill: '#FFFFFF', auto: false,
    children: [
      rect(7, 11, 12, 12, '#22C55E', 6),
      { t: 'icon', icon: 'check', x: 9.5, y: 13.5, w: 7, h: 7, fill: '#FFFFFF' },
      text(24, 10, name, '#111111', 7),
      text(24, 20, time, '#888888', 5.5),
    ],
  });
  return {
    fill: '#2B59C3',
    children: [
      text(14, 13, 'main ← feat/checkout', '#FFFFFFAA', 6.5),
      rect(72, 46, 14, 2, '#FFFFFF66'), rect(144, 46, 14, 2, '#FFFFFF66'),
      step(14, 'build', '38s'), step(86, 'test', '1m 12s'), step(158, 'deploy', '24s'),
      text(14, 76, '3 / 3 jobs · 2m 14s', '#FFFFFFCC', 6.5),
    ] as Node[],
  };
})();

/* Experience timeline on green (slot "glob"), from the Experience section. */
const timeline = (() => {
  const years: [string, string][] = [['2022', 'intern'], ['2023', 'mentor'], ['2024', 'developer'], ['2025', 'product'], ['2026', 'engineer']];
  const x0 = 22, step = 46.5, L = '#E6F2EC';
  return {
    fill: '#0F3D2E',
    children: [
      rect(x0, 47, step * 4, 2, '#4ADE80', 1),
      ...years.flatMap(([y, role], i): Node[] => {
        const cx = x0 + i * step, last = i === years.length - 1;
        return [
          { t: 'frame', x: cx - 20, y: 28, w: 40, h: 10, center: true, children: [text(0, 0, role, last ? L : L + '99', 5.5)] },
          rect(cx - (last ? 5 : 3.5), 48 - (last ? 5 : 3.5), last ? 10 : 7, last ? 10 : 7, last ? '#4ADE80' : '#0F3D2E', 5),
          ...(last ? [] : [{ t: 'frame', x: cx - 3.5, y: 44.5, w: 7, h: 7, r: 3.5, stroke: '#4ADE80', sw: 1.5 } as Node]),
          { t: 'frame', x: cx - 20, y: 58, w: 40, h: 10, center: true, children: [text(0, 0, y, last ? L : L + '99', 6)] },
        ];
      }),
    ] as Node[],
  };
})();

export const heroVisuals: Record<string, { fill: string; children: Node[] }> = {
  kami: problems,
  zerde: architecture,
  digis: ci,
  glob: timeline,
};
