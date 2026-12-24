// Every stop on the street, in the paper-model look: one silhouette per company, one floor per year.
import { ExtrudeGeometry, Group, IcosahedronGeometry, Mesh, PlaneGeometry, Shape, TorusGeometry, CylinderGeometry, type Material } from 'three';
import { mockCanvas } from './mockTexture';
import { Model, isNight } from './model';
import { menuScreen } from './rooms/menuScreen';
import { type Place, label, texture } from './streetKit';

export const FLOOR = 1.5;

/** Shared tools for one building. */
function kit(place: Place, aniso: number) {
  const { stop, group } = place;
  const m = new Model(place);
  const warm = m.light('#FFD391', '#FFE9C4');
  const early = m.light('#FFD391', '#FFE9C4', 0.7); // somebody is already home before he walks by
  const dim = m.light('#6f5840', '#d8d3c6', 0.25);
  const image = (canvas: HTMLCanvasElement, w: number, h: number, x: number, y: number, z: number) => {
    const mat = place.mat((t, l, o) => o.set(isNight(t) ? '#4a4a4a' : '#b5b5b5').lerp(o.clone().set('#ffffff'), l), { map: texture(canvas, aniso) });
    const mesh = new Mesh(new PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  return {
    m, group, stop, accent: stop.tile, warm, early, dim, image,
    /** Company name in its own colour (or `color`), lit up once visited. */
    sign(text: string, size: number, max: number, x: number, y: number, z: number, night = stop.tile, day = stop.tile, family: 'sans' | 'mono' = 'sans') {
      const s = label(place, text, family, size, max, (t, l, o) => o.set(isNight(t) ? '#b9b5ae' : '#6b6862').lerp(o.clone().set(isNight(t) ? night : day), l), aniso);
      s.position.set(x, y, z);
      group.add(s);
      return s;
    },
    door(x: number, z: number, pane: Material = warm, w = 0.6, h = 1.1) {
      m.box(w + 0.16, h + 0.12, 0.08, 'dark', x, h / 2 + 0.1, z);
      m.box(w, h, 0.04, pane, x, h / 2 + 0.08, z + 0.04, undefined, 0.02);
      m.pool(2.6, 0.45, x, 0.014, z + 0.9);
    },
    /** The project's mock-up in a frame on the wall. */
    screen(w: number, x: number, y: number, z: number) {
      if (!stop.mock) return;
      const h = (w * 2) / 3;
      m.box(w + 0.12, h + 0.12, 0.09, 'dark', x, y, z, undefined, 0.04);
      image(mockCanvas(stop.mock), w, h, x, y, z + 0.05);
    },
    spin(o: Mesh | Group, data: object) { Object.assign(o.userData, data); place.spin.push(o); },
  };
}
type Kit = ReturnType<typeof kit>;

/** SDU Technopark: a campus with steps, columns and a flat pediment. */
function campus({ m, sign, warm, early, dim, door, accent }: Kit) {
  m.box(3.4, 0.12, 2.9, 'shade', 0, 0.06, 0.15);
  m.box(3, 2.8, 1.8, 'paper', 0, 1.5, -0.2);
  m.box(3.3, 0.14, 2.5, 'shade', 0, 2.95, 0.05);
  m.box(3.3, 0.36, 0.1, 'paper', 0, 2.72, 1.22);
  for (const x of [-1.45, -0.62, 0.62, 1.45]) { m.cyl(0.09, 0.1, 2.5, 'paper', x, 1.35, 1.15); m.cyl(0.14, 0.14, 0.08, 'shade', x, 0.16, 1.15); }
  m.box(3.3, 0.06, 0.12, accent, 0, 2.5, 1.23, undefined, 0.02);
  sign('SDU Technopark', 0.32, 2.9, 0, 2.72, 1.28);
  door(0, 0.72);
  m.window(-1.02, 0.95, 0.72, early); m.window(1.02, 0.95, 0.72, dim);
  [-1.02, 0, 1.02].forEach((x, i) => m.window(x, 2, 0.72, i === 1 ? dim : warm));
  m.window(1.52, 2, -0.2, warm, true); m.window(1.52, 0.95, -0.2, dim, true);
  // graduation cap
  m.cyl(0.26, 0.28, 0.2, 'dark', 0, 3.12, 0.1);
  m.box(0.85, 0.05, 0.85, 'dark', 0, 3.25, 0.1, undefined, 0.02).rotation.y = 0.6;
  m.cyl(0.015, 0.015, 0.35, accent, 0.42, 3.1, 0.35);
  m.tree(2.15, 0.5);
}

/** Edukey: two shifted blocks with pixel steps on the roof. */
function pixels({ m, sign, warm, early, dim, door, accent, screen }: Kit) {
  m.box(2.7, 1.5, 1.9, 'shade', -0.2, 0.78, -0.1);
  m.box(3, 1.45, 2.1, 'paper', 0.12, 2.26, 0.05);
  const bits: [number, number, string][] = [[0, 0, accent], [1, 0, '#F2C94C'], [2, 0, accent], [0, 1, '#F2C94C'], [1, 1, accent], [0, 2, accent]];
  bits.forEach(([x, y, c]) => m.box(0.4, 0.4, 0.4, c, -1.1 + x * 0.42, 3.2 + y * 0.42, 0.1, undefined, 0.03));
  screen(1.45, 0.72, 2.3, 1.12);
  m.window(-0.75, 2.3, 1.1, early);
  sign('Edukey Courses', 0.3, 2.4, -0.2, 1.36, 0.88, '#FF8A5C');
  door(-0.75, 0.86);
  m.window(0.45, 0.75, 0.86, dim, false, 1, 0.72);
  m.window(1.63, 2.3, 0, warm, true);
}

/** nFactorial: a loft with a sawtooth roof and its “n!”. */
function loft({ m, sign, warm, early, dim, door, accent }: Kit) {
  m.box(3.1, 2.9, 2, 'paper', 0, 1.5, 0);
  m.box(3.2, 0.09, 2.1, 'shade', 0, 1.55, 0);
  for (const x of [-1.03, 0, 1.03]) {
    const s = new Shape();
    s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.62);
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth: 2, bevelEnabled: false });
    g.translate(0, 0, -1);
    m.add(g, 'shade', x, 2.95, 0);
  }
  for (const x of [-1, -0.2]) m.window(x, 2.25, 1, x < -0.5 ? warm : early, false, 0.7, 1);
  m.box(1.05, 1.05, 0.12, accent, 0.92, 2.25, 1.03, undefined, 0.08);
  sign('n!', 0.95, 0.9, 0.92, 2.28, 1.1, '#111111', '#111111');
  sign('nFactorial School', 0.3, 2.6, 0, 1.34, 1.02, '#FFB3C1', '#C2185B');
  door(-0.95, 1, warm, 0.6, 0.98);
  m.window(0.55, 0.72, 1, dim, false, 1.3, 0.72);
  m.window(1.56, 2.25, 0, warm, true);
  m.tree(2.15, 0.7);
}

/** Digis AV: a school. Low wings, a gabled entrance with a clock, a flag. */
function school({ m, sign, warm, early, dim, door, accent, screen }: Kit) {
  m.box(3.5, 1.35, 1.8, 'paper', 0, 0.75, -0.2);
  m.box(3.6, 0.1, 1.95, 'shade', 0, 1.46, -0.2);
  const s = new Shape();
  s.moveTo(-0.72, 0); s.lineTo(0.72, 0); s.lineTo(0.72, 1.55); s.lineTo(0, 2.15); s.lineTo(-0.72, 1.55); s.closePath();
  const gable = new ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  m.add(gable, 'paper', -0.6, 0.08, 0.5);
  const clock = m.cyl(0.2, 0.2, 0.06, warm, -0.6, 1.72, 1.14);
  clock.rotation.x = Math.PI / 2;
  m.box(0.02, 0.13, 0.02, 'dark', -0.6, 1.77, 1.19, undefined, 0.005); m.box(0.1, 0.02, 0.02, 'dark', -0.56, 1.72, 1.19, undefined, 0.005);
  sign('Digis AV', 0.26, 1.2, -0.6, 1.38, 1.15, '#8FB0FF');
  door(-0.6, 1.14, warm, 0.56, 0.95);
  m.window(-1.52, 0.8, 0.7, early, false, 0.4); m.window(0.45, 0.8, 0.7, warm); m.window(1.25, 0.8, 0.7, dim);
  m.window(1.76, 0.8, -0.2, warm, true);
  // the platform on a screen over the right wing
  for (const x of [0.6, 1.5]) m.cyl(0.03, 0.03, 0.3, 'dark', x, 1.6, -0.1);
  screen(1.6, 1.05, 2.3, -0.1);
  m.cyl(0.02, 0.025, 2.5, 'shade', 2.05, 1.25, 1);
  m.box(0.62, 0.36, 0.02, accent, 2.38, 2.28, 1, undefined, 0.01);
}

/** Kami Group: a café whose menu is a lit phone on the terrace. */
function cafe({ m, group, stop, sign, warm, early, dim, accent, image }: Kit) {
  m.box(3.3, 0.12, 2.5, 'shade', 0, 0.06, 0);
  m.box(3, 1.5, 1.8, 'shade', 0, 0.8, -0.2);
  m.box(3.2, 1.45, 2.2, 'paper', 0, 2.25, 0);
  m.box(3.3, 0.09, 2.3, 'shade', 0, 3, 0);
  m.box(1.95, 1.4, 1.9, 'paper', -0.55, 3.72, -0.1);
  m.box(2.1, 0.1, 2.05, 'shade', -0.55, 4.45, -0.1);
  m.box(0.4, 0.45, 0.4, 'shade', -1.05, 4.7, -0.4);
  m.cyl(0.14, 0.14, 0.4, 'shade', -0.2, 4.68, -0.5);
  const Z = 0.71;
  m.box(1.42, 1.06, 0.08, 'dark', -0.62, 0.76, Z);
  for (const x of [-0.95, -0.29]) m.box(0.6, 0.92, 0.04, early, x, 0.76, Z + 0.04, undefined, 0.02);
  m.box(1.1, 0.24, 0.02, dim, -0.62, 0.44, Z + 0.065, undefined, 0.01);
  m.box(0.74, 1.24, 0.08, 'dark', 0.72, 0.74, Z);
  m.box(0.56, 1.04, 0.04, warm, 0.72, 0.72, Z + 0.04, undefined, 0.02);
  const awning = new Group();
  const n = 9, sw = 2.9 / n;
  for (let i = 0; i < n; i++) {
    const tone = i % 2 ? 'paper' : accent;
    m.box(sw - 0.004, 0.05, 0.85, tone, -1.45 + sw * (i + 0.5), 0, 0, awning, 0.02);
    m.cyl(sw / 2 - 0.002, sw / 2 - 0.002, 0.045, tone, -1.45 + sw * (i + 0.5), -0.03, 0.42, awning).rotation.x = Math.PI / 2;
  }
  awning.position.set(0, 1.42, 1.13);
  awning.rotation.x = 0.42;
  group.add(awning);
  [-1.05, 0, 1.05].forEach((x, i) => m.window(x, 2.52, 1.1, i !== 1 ? warm : dim));
  m.window(-1, 3.75, 0.85, early); m.window(-0.1, 3.75, 0.85, dim);
  m.window(1.6, 2.4, 0.45, dim, true); m.window(1.6, 2.4, -0.45, warm, true);
  sign(stop.name, 0.4, 2.4, 0, 1.86, 1.112, '#FFA27A');
  for (const [w, x, z, turn] of [[1.1, 1.05, 1.02, 0], [2, 1.56, 0, 1]] as const) {
    const g = new Group();
    m.box(w, 0.04, 0.04, 'shade', 0, 0.36, 0, g, 0.015);
    for (let i = 0; i <= 5; i++) m.cyl(0.014, 0.014, 0.36, 'shade', -w / 2 + 0.03 + (i * (w - 0.06)) / 5, 0.18, 0, g);
    g.position.set(x, 3.04, z);
    if (turn) g.rotation.y = Math.PI / 2;
    group.add(g);
  }
  const canvas = document.createElement('canvas');
  menuScreen(canvas, 'Order');
  m.box(0.86, 1.62, 0.1, 'dark', 1.02, 3.95, 0.35, undefined, 0.08);
  image(canvas, 0.76, 1.5, 1.02, 3.95, 0.41);
  for (const [x, z] of [[-1.5, 1.95], [1.75, 1.75]]) {
    m.cyl(0.3, 0.3, 0.04, 'paper', x, 0.46, z);
    m.cyl(0.025, 0.025, 1.4, 'shade', x, 0.7, z);
    m.cyl(0.16, 0.18, 0.04, 'shade', x, 0.02, z);
    m.cyl(0.02, 0.62, 0.3, accent, x, 1.42, z);
    for (const dx of [-0.42, 0.42]) m.cyl(0.12, 0.1, 0.26, 'shade', x + dx, 0.13, z + 0.1);
  }
  m.plant(-0.02, 1.25, 0.8);
  m.pool(4.4, 0.5, -0.2, 0.012, 1.7);
  m.pool(1.6, 0.35, -0.62, 0.8, Z + 0.12, undefined, true);
}

/** ZERDE AI: a small observatory of ideas. Domed roof, one big screen, and what it makes floating above. */
function observatory({ m, sign, warm, early, dim, door, screen, spin }: Kit) {
  m.box(3.2, 0.12, 2.4, 'shade', 0, 0.06, 0);
  m.box(3, 1.45, 2.1, 'paper', 0, 0.82, 0);
  m.box(3.15, 0.1, 2.25, 'shade', 0, 1.58, 0);
  m.box(2.7, 1.35, 1.9, 'paper', 0, 2.3, -0.05);
  m.box(2.85, 0.1, 2.05, 'shade', 0, 3, -0.05);
  screen(1.5, -0.42, 2.32, 0.95);
  m.window(0.85, 2.3, 0.9, early);
  sign('ZERDE AI', 0.36, 1.7, 0.45, 1.14, 1.07, '#FFFFFF', '#111111');
  door(-0.95, 1.06, warm, 0.6, 1);
  m.window(0.45, 0.62, 1.05, dim, false, 1.5, 0.5);
  m.window(1.51, 0.85, 0, warm, true); m.window(1.36, 2.3, -0.05, dim, true);
  m.cyl(0.72, 0.76, 0.16, 'shade', 0, 3.12, -0.05);
  m.ball(0.68, 'paper', 0, 3.16, -0.05);
  const shapes = [m.add(new CylinderGeometry(0.2, 0.2, 0.1, 3), '#E8572A', -0.95, 4.2, 0), m.box(0.38, 0.27, 0.06, '#4C7DF0', 0, 4.4, 0), m.add(new IcosahedronGeometry(0.2), '#F2C94C', 0.95, 4.2, 0)];
  shapes[0].rotation.x = Math.PI / 2;
  shapes.forEach((s, i) => spin(s, { float: { i, y: i === 1 ? 4.4 : 4.15 } }));
}

/** Akvelon: a glass pavilion under a wide roof, with a globe for its international clients. */
function pavilion({ m, group, sign, warm, early, accent, screen, spin }: Kit) {
  m.box(3.5, 0.12, 2.6, 'shade', 0, 0.06, 0);
  m.box(2.8, 1.25, 1.7, 'dark', 0, 0.75, -0.2);
  for (let i = 0; i < 5; i++) m.box(0.46, 1.08, 0.04, i === 1 ? early : warm, -1.08 + i * 0.54, 0.74, 0.67, undefined, 0.02);
  for (let i = 0; i < 3; i++) m.box(0.04, 1.08, 0.46, warm, 1.41, 0.74, -0.76 + i * 0.54, undefined, 0.02);
  m.box(3.6, 0.16, 2.7, 'paper', 0, 1.46, 0);
  m.box(3.6, 0.05, 0.04, accent, 0, 1.46, 1.37, undefined, 0.01);
  for (const x of [-1.65, 1.65]) m.cyl(0.045, 0.045, 1.3, 'paper', x, 0.74, 1.15);
  sign('Akvelon', 0.42, 1.6, -0.85, 1.8, 1.05, accent, '#1E7A3C');
  screen(1.3, -0.8, 2.55, 0.1);
  for (const x of [-1.2, -0.4]) m.cyl(0.03, 0.03, 0.6, 'dark', x, 1.8, 0.05);
  const globe = new Group();
  m.ball(0.46, 'shade', 0, 0, 0, globe);
  for (const r of [0, Math.PI / 3, (2 * Math.PI) / 3]) m.add(new TorusGeometry(0.48, 0.014, 6, 40), accent, 0, 0, 0, globe).rotation.y = r;
  m.add(new TorusGeometry(0.48, 0.014, 6, 40), accent, 0, 0, 0, globe).rotation.x = Math.PI / 2;
  globe.position.set(0.95, 2.15, 0.1);
  m.cyl(0.05, 0.16, 0.2, 'dark', 0.95, 1.62, 0.1);
  group.add(globe);
  spin(globe, { turn: true });
  m.pool(4.2, 0.45, 0, 0.014, 1.5);
}

/** Globerce Capital: one finished floor, the next one going up. Two crates for the two products. */
function site({ m, group, sign, warm, early, dim, door, spin }: Kit) {
  const GREEN = '#2FA57A', YELLOW = '#F2C94C';
  m.box(3.2, 0.12, 2.4, 'shade', 0, 0.06, 0);
  m.box(3, 1.35, 2, 'paper', 0, 0.78, 0);
  m.box(3.15, 0.1, 2.15, 'shade', 0, 1.5, 0);
  sign('Globerce Capital', 0.32, 2.6, 0, 1.28, 1.02, '#7FE3BD', '#14694A');
  door(-0.9, 1, warm, 0.56, 0.86);
  m.window(0.05, 0.68, 1, early, false, 0.7, 0.62); m.window(0.95, 0.68, 1, dim, false, 0.7, 0.62);
  m.window(1.51, 0.75, 0, warm, true);
  // next floor: columns, a half-built wall, planks
  for (const x of [-1.35, 0, 1.35]) for (const z of [-0.85, 0.85]) m.box(0.12, 1.2, 0.12, 'shade', x, 2.12, z, undefined, 0.02);
  m.box(3, 0.08, 0.14, 'shade', 0, 2.74, -0.85); m.box(1.5, 0.08, 0.14, 'shade', -0.7, 2.74, 0.85);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) m.box(0.27, 0.13, 0.13, 'paper', -1.12 + i * 0.29 + (r % 2) * 0.1, 1.62 + r * 0.145, 0.85, undefined, 0.02);
  [GREEN, YELLOW].forEach((c, i) => m.box(0.44, 0.4, 0.44, c, 0.45 + i * 0.55, 1.76, 0.1));
  // crane
  const base = new Group();
  m.box(0.18, 4.6, 0.18, YELLOW, 0, 2.3, 0, base, 0.02);
  m.box(0.6, 0.2, 0.6, 'dark', 0, 0.1, 0, base);
  const arm = new Group();
  arm.position.y = 4.6;
  m.box(3.3, 0.13, 0.13, YELLOW, 0.9, 0, 0, arm, 0.02);
  m.box(0.46, 0.38, 0.38, 'dark', -0.66, -0.1, 0, arm);
  m.box(0.34, 0.34, 0.3, 'paper', 0.14, -0.22, 0.1, arm);
  m.cyl(0.01, 0.01, 1, 'dark', 2.2, -0.5, 0, arm);
  m.box(0.4, 0.32, 0.4, GREEN, 2.2, -1.12, 0, arm);
  base.add(arm);
  base.position.set(-1.95, 0, -0.9);
  group.add(base);
  spin(arm, { sway: true });
}

const builders: Record<string, (k: Kit) => void> = {
  'SDU Technopark': campus, 'Edukey Courses': pixels, 'nFactorial School': loft, 'Digis AV': school,
  'Kami Group': cafe, 'ZERDE AI': observatory, Akvelon: pavilion, 'Globerce Capital': site,
};
/** A new job without its own design yet: a plain block with the right number of floors. */
function plain({ m, stop, sign, warm, early, dim, door }: Kit) {
  const h = stop.floors * FLOOR;
  m.box(3, h, 2.1, 'paper', 0, h / 2, 0);
  m.box(3.15, 0.1, 2.25, 'shade', 0, h + 0.04, 0);
  for (let f = 0; f < stop.floors; f++) [-0.98, 0, 0.98].forEach((x, i) => { if (f || i !== 1) m.window(x, f * FLOOR + 0.8, 1.05, [warm, dim, early][(f + i) % 3]); });
  door(0, 1.05, warm, 0.56, 0.95);
  sign(stop.name, 0.32, 2.7, 0, FLOOR - 0.16, 1.07);
}

export function building(place: Place, aniso: number) {
  const k = kit(place, aniso);
  (builders[place.stop.name] ?? plain)(k);
  if (place.stop.current) {
    // green light on the roof: still works here
    const lamp = k.m.ball(0.1, place.mat((t, _l, o) => o.copy(t.live)), 1.3, place.stop.floors * FLOOR + 0.2, 0.85);
    lamp.castShadow = false;
    k.spin(lamp, { pulse: true });
  }
  k.m.streetLamp(-2.42, 1.75);
}

/** A side project: its own food truck, with the project on the screen in the hatch. */
export function truck(place: Place, aniso: number) {
  const { m, group, stop, accent, early, image, sign, spin } = kit(place, aniso);
  m.streetLamp(-2.2, 1.75);
  m.tree(1.9, -1.1, 1.15);

  const truck = new Group();
  truck.position.set(-0.15, 0, 0.3);
  group.add(truck);
  m.box(2.35, 1.4, 1.1, 'paper', -0.3, 1.1, 0, truck, 0.1);
  m.box(2.37, 0.26, 1.12, accent, -0.3, 0.55, 0, truck, 0.05);
  m.box(0.78, 0.62, 1.04, accent, 1.2, 0.72, 0, truck, 0.1);
  m.box(0.6, 0.56, 0.98, accent, 1.1, 1.22, 0, truck, 0.12);
  m.box(0.42, 0.36, 0.03, early, 1.12, 1.24, 0.49, truck, 0.02);
  m.box(0.03, 0.36, 0.76, early, 1.4, 1.24, 0, truck, 0.01);
  m.box(3.1, 0.12, 0.95, 'dark', 0.05, 0.36, 0, truck, 0.03);
  for (const x of [-0.95, 1.12]) for (const z of [-0.5, 0.5]) {
    m.cyl(0.25, 0.25, 0.16, 'dark', x, 0.27, z, truck).rotation.x = Math.PI / 2;
    m.cyl(0.11, 0.11, 0.18, 'paper', x, 0.27, z, truck).rotation.x = Math.PI / 2;
  }
  m.ball(0.075, early, 1.58, 0.66, 0.34, truck).castShadow = false;
  m.ball(0.075, early, 1.58, 0.66, -0.34, truck).castShadow = false;
  m.pool(2, 0.4, 2.3, 0.014, 0, truck);
  // hatch with the project on a screen, and an awning above it
  m.box(1.5, 0.86, 0.06, 'dark', -0.42, 1.2, 0.55, truck, 0.04);
  image(mockCanvas(stop.mock!), 1.14, 0.76, -0.57, 1.2, 0.89);
  m.box(1.6, 0.05, 0.2, 'shade', -0.42, 0.75, 0.62, truck, 0.02);
  const flap = new Group();
  for (let i = 0; i < 6; i++) m.box(0.264, 0.04, 0.42, i % 2 ? 'paper' : accent, -0.66 + i * 0.264, 0, 0.2, flap, 0.015);
  flap.position.set(-0.42, 1.68, 0.55);
  flap.rotation.x = 0.3;
  truck.add(flap);
  // name on the roof
  m.box(1.7, 0.38, 0.1, m.light('#FFE7C2', '#FFFFFF', 0.3), -0.42, 2.02, 0.3, truck, 0.04);
  sign(stop.name, 0.34, 1.5, -0.57, 2.02, 0.66, '#111111', '#111111');
  m.pool(3.6, 0.4, -0.5, 0.014, 1.2, truck, false, accent);

  // what the project is about, on the roof
  const top = new Group();
  top.position.set(0.75, 2.2, 0);
  truck.add(top);
  if (stop.room === 'fams') {
    // one coin, four parts
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const part = m.add(new CylinderGeometry(0.3, 0.3, 0.1, 16, 1, false, (i * Math.PI) / 2, Math.PI / 2), '#F2C94C', Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05, top);
      part.material = m.tone('#F2C94C');
    }
    top.rotation.x = Math.PI / 2;
  } else if (stop.room === 'mynnanbir') {
    m.cyl(0.32, 0.32, 0.1, '#FEC50C', 0, 0.08, 0, top).rotation.x = Math.PI / 2;
    const q = sign('?', 0.55, 0.5, 0, 0.08, 0.06, '#062B33', '#062B33');
    top.add(q);
    m.cyl(0.03, 0.03, 0.4, 'dark', 0, -0.32, 0, top);
  } else if (stop.room === 'shaqyru') {
    m.box(0.66, 0.44, 0.06, '#FFF4E8', 0, 0, 0, top, 0.03);
    for (const s of [-1, 1]) { const l = m.box(0.38, 0.025, 0.02, accent, s * 0.15, 0.09, 0.035, top, 0.005); l.rotation.z = s * 0.55; }
    m.ball(0.055, '#D92D20', 0, 0, 0.04, top);
    ([['#E8572A', -0.45, 0.75], ['#F2C94C', 0.05, 0.95], ['#F2A7C3', 0.45, 0.72]] as const).forEach(([c, x, y]) => {
      m.ball(0.17, c, x, y, -0.2, top).scale.y = 1.15;
      m.cyl(0.006, 0.006, y, 'shade', x, y / 2 - 0.1, -0.2, top);
    });
  }
  if (stop.room !== 'shaqyru') spin(top, { float: { i: 0, y: 2.25 } });
}

/** Empty lot at the end of the street, reserved for the visitor's company. */
export function lot(place: Place, aniso: number) {
  const { m, stop, accent, sign } = kit(place, aniso);
  m.box(3.2, 0.06, 2.4, 'shade', 0, 0.03, 0);
  // foundations and a dashed outline of what could stand here
  for (const x of [-1.3, 1.3]) for (const z of [-0.9, 0.9]) { m.box(0.16, 0.5, 0.16, 'paper', x, 0.28, z); m.ball(0.06, m.light('#4ADE80', '#1E9E50', 0.5), x, 0.6, z).castShadow = false; }
  for (const x of [-0.9, 0.9]) m.cyl(0.05, 0.05, 1.6, 'dark', x, 0.8, -0.1);
  m.box(2.7, 1.15, 0.12, 'dark', 0, 2, 0, undefined, 0.06);
  m.box(2.56, 1.01, 0.04, accent, 0, 2, 0.06, undefined, 0.04);
  sign(stop.name, 0.5, 2.3, 0, 2.14, 0.09, '#062B16', '#062B16');
  sign('lot reserved', 0.27, 2.2, 0, 1.72, 0.09, '#062B16', '#062B16', 'mono');
  const cone = (x: number, z: number) => { m.cyl(0.03, 0.12, 0.34, '#E8572A', x, 0.23, z); m.box(0.3, 0.04, 0.3, '#E8572A', x, 0.08, z); };
  cone(-0.6, 1.0); cone(1, 0.5);
  m.pool(3.6, 0.5, 0, 0.07, 0.7, undefined, false, '#4ADE80');
  m.streetLamp(-2.2, 1.75);
}
