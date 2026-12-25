// The "paper model" look: matte rounded shapes, real light and shadow, greys everywhere and one accent
// colour per project. Night in the dark theme, daylight in the light one.
import {
  BoxGeometry, CanvasTexture, CustomBlending, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, OneFactor, ZeroFactor,
  MeshStandardMaterial, PlaneGeometry, SphereGeometry, type BufferGeometry, type Material, type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Paint, Place, Theme } from './streetKit';

export const isNight = (t: Theme) => t.bg.r < 0.5;

// [night, day]
const TONES = {
  paper: ['#8a8781', '#f6f3ed'],
  shade: ['#555453', '#ddd9d1'],
  dark: ['#242426', '#4a4a4d'],
  ground: ['#343436', '#efece6'],
  leaf: ['#4f6b50', '#9db596'],
} as const;
export type Tone = keyof typeof TONES | (string & {});

let glowMap: CanvasTexture | undefined;
const softDot = () => {
  if (glowMap) return glowMap;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  // smooth fall-off, no visible ring
  for (let i = 0; i <= 12; i++) {
    const v = Math.round(255 * (0.5 + 0.5 * Math.cos((Math.PI * i) / 12)) ** 1.6);
    r.addColorStop(i / 12, `rgb(${v},${v},${v})`);
  }
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return (glowMap = new CanvasTexture(c));
};

export class Model {
  private mats = new Map<string, MeshStandardMaterial>();
  constructor(private place: Place) {}

  /** Matte paper. Named tones follow the theme; a hex is an accent, grey until its place is lit. */
  tone(tone: Tone) {
    let m = this.mats.get(tone);
    if (!m) {
      const pair = TONES[tone as keyof typeof TONES] as readonly [string, string] | undefined;
      m = this.place.paper((t, l, o) => {
        const i = isNight(t) ? 0 : 1;
        if (pair) o.set(pair[i]);
        else { const accent = o.clone().set(tone); o.set(TONES.shade[i]).lerp(accent, l); }
      });
      this.mats.set(tone, m);
    }
    return m;
  }

  add(geo: BufferGeometry, mat: Material | Tone, x: number, y: number, z: number, parent: Object3D = this.place.group) {
    const m = new Mesh(geo, typeof mat === 'string' ? this.tone(mat) : mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  box(w: number, h: number, d: number, mat: Material | Tone, x: number, y: number, z: number, parent?: Object3D, r = 0.05) {
    return this.add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat, x, y, z, parent);
  }
  cyl(top: number, bottom: number, h: number, mat: Material | Tone, x: number, y: number, z: number, parent?: Object3D) {
    return this.add(new CylinderGeometry(top, bottom, h, 36), mat, x, y, z, parent);
  }
  ball(r: number, mat: Material | Tone, x: number, y: number, z: number, parent?: Object3D) {
    return this.add(new SphereGeometry(r, 28, 20), mat, x, y, z, parent);
  }

  /** Something that shines by itself: window, bulb. `from` > 0 keeps it glowing before its place is lit. */
  light(night: string, day: string, from = 0, off: [string, string] = ['#151517', '#aab4ba']) {
    const paint: Paint = (t, l, o) => {
      const i = isNight(t) ? 0 : 1;
      const on = o.clone().set(i ? day : night);
      o.set(off[i]).lerp(on, Math.max(l, from));
    };
    return this.place.mat(paint);
  }

  /** Pool of light on a surface: only visible at night, when lit. Lies on the floor unless `upright`. */
  pool(size: number, strength: number, x: number, y: number, z: number, parent: Object3D = this.place.group, upright = false, color = '#ffa552') {
    const mat = this.place.mat((t, l, o) => o.set(color).multiplyScalar(isNight(t) ? l * strength : 0), {
      map: softDot(), transparent: true, depthWrite: false,
      // adds light but leaves alpha alone: the canvas is see-through
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    const m = new Mesh(new PlaneGeometry(size, size), mat);
    if (!upright) m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  /** Takes a plain three.js shape and a colour from the old flat look and turns it into paper. */
  solid(geo: BufferGeometry, color: string, x: number, y: number, z: number, parent?: Object3D) {
    const tone = { '#FFFFFF': 'paper', '#777777': 'shade', '#999999': 'shade', '#444444': 'shade', '#222222': 'dark', '#111111': 'dark' }[color] ?? color;
    if (geo instanceof BoxGeometry) {
      const { width, height, depth } = geo.parameters;
      return this.box(width, height, depth, tone, x, y, z, parent);
    }
    return this.add(geo, tone, x, y, z, parent);
  }

  window(x: number, y: number, z: number, pane: Material, side = false, w = 0.62, h = 0.72, parent: Object3D = this.place.group) {
    const g = new Group();
    this.box(w, h, 0.08, 'shade', 0, 0, 0, g);
    this.box(w - 0.12, h - 0.12, 0.04, pane, 0, 0, 0.035, g, 0.02);
    this.box(0.03, h - 0.12, 0.03, 'shade', 0, 0, 0.06, g, 0.01);
    this.box(w + 0.08, 0.05, 0.16, 'shade', 0, -h / 2 - 0.02, 0.06, g, 0.02);
    g.position.set(x, y, z);
    if (side) g.rotation.y = Math.PI / 2;
    parent.add(g);
  }

  tree(x: number, z: number, s = 1) {
    const g = new Group();
    this.cyl(0.05, 0.07, 0.8, 'shade', 0, 0.4, 0, g);
    this.ball(0.42, 'leaf', 0, 1.1, 0, g);
    this.ball(0.3, 'leaf', 0.24, 1.36, 0.06, g);
    this.ball(0.26, 'leaf', -0.24, 1.32, -0.05, g);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    this.place.group.add(g);
  }

  streetLamp(x: number, z: number, h = 2.3) {
    this.cyl(0.1, 0.13, 0.12, 'shade', x, 0.06, z);
    this.cyl(0.025, 0.035, h, 'shade', x, h / 2, z);
    this.box(0.5, 0.04, 0.06, 'shade', x + 0.2, h, z, undefined, 0.02);
    const bulb = this.ball(0.09, this.light('#FFE2B0', '#FFF6E0', 0.75), x + 0.4, h - 0.08, z);
    bulb.castShadow = false;
    this.pool(2.6, 0.4, x + 0.4, 0.014, z);
  }

  plant(x: number, z: number, s = 1, parent?: Object3D) {
    const g = new Group();
    this.cyl(0.17, 0.13, 0.28, 'paper', 0, 0.14, 0, g);
    this.ball(0.22, 'leaf', 0, 0.45, 0, g);
    this.ball(0.15, 'leaf', 0.12, 0.62, 0.04, g);
    this.ball(0.13, 'leaf', -0.12, 0.6, -0.03, g);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    (parent ?? this.place.group).add(g);
  }

  /** Pendant lamp hanging from height `y`. */
  lamp(x: number, y: number, z: number, drop: number, color: Tone) {
    this.cyl(0.012, 0.012, drop, 'dark', x, y - drop / 2, z);
    this.cyl(0.07, 0.3, 0.24, color, x, y - drop - 0.1, z);
    const bulb = this.ball(0.1, this.light('#FFE2B0', '#FFF3D6'), x, y - drop - 0.22, z);
    bulb.castShadow = false;
    this.pool(1.7, 0.4, x, y - drop - 0.25, z + 0.02, undefined, true);
  }
}

/** Sky light plus one shadow-casting sun (or moon). `area` = half the size of the lit scene. */
export function lights(parent: Object3D, area: number, tall = area) {
  const sky = new HemisphereLight();
  const sun = new DirectionalLight();
  const moveTo = (x: number) => { sun.position.set(x - 5, 10, 8); sun.target.position.set(x, 1, 0); };
  moveTo(0);
  sun.castShadow = true;
  const small = matchMedia('(pointer: coarse)').matches; // phones get a lighter shadow
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: tall, bottom: -tall, near: 1, far: 30 });
  parent.add(sky, sun, sun.target);
  const paint = (t: Theme) => {
    const night = isNight(t);
    sky.color.set(night ? '#aebbe0' : '#ffffff');
    sky.groundColor.set(night ? '#4a3a30' : '#d8d2c8');
    sky.intensity = night ? 1.1 : 2.1;
    sun.color.set(night ? '#ffe9d2' : '#fff6e6');
    sun.intensity = night ? 1.7 : 2;
  };
  return { paint, moveTo, off: () => { sun.castShadow = false; } };
}
