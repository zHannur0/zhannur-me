// Pieces shared by the street and the rooms behind its doors.
import {
  CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type Object3D,
} from 'three';
import type { Stop } from '../data/street';
import { textCanvas } from './mockTexture';

export const GAP = 4.7; // distance between stops

export type Theme = Record<'bg' | 'fg' | 'surface' | 'line' | 'dim' | 'muted' | 'live', Color>;
/** A material whose colour depends on the theme and on how lit its building is. */
export type Paint = (theme: Theme, lit: number, out: Color) => void;

export const readTheme = (): Theme => {
  const css = getComputedStyle(document.documentElement);
  const c = (name: string) => new Color(css.getPropertyValue(`--${name}`).trim());
  return { bg: c('bg'), fg: c('fg'), surface: c('surface'), line: c('line'), dim: c('dim'), muted: c('muted'), live: c('live') };
};

export class Place {
  group = new Group();
  lit = 0;
  target = 0;
  lift = 0;
  spin: Object3D[] = [];
  private paints: [MeshBasicMaterial | MeshStandardMaterial, Paint][] = [];

  constructor(public index: number, public stop: Stop) {
    this.group.position.x = index * GAP;
  }

  mat(paint: Paint, opts: ConstructorParameters<typeof MeshBasicMaterial>[0] = {}) {
    const m = new MeshBasicMaterial(opts);
    this.paints.push([m, paint]);
    return m;
  }

  /** Like `mat`, but it reacts to light (see model.ts). */
  paper(paint: Paint) {
    const m = new MeshStandardMaterial({ roughness: 0.95 });
    this.paints.push([m, paint]);
    return m;
  }

  paint(theme: Theme) {
    for (const [m, p] of this.paints) p(theme, this.lit, m.color);
  }
}

export const texture = (canvas: HTMLCanvasElement, aniso: number) => {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
};

/** Text plane, `h` units tall, shrunk to fit `max` units wide. */
export function label(place: Place, text: string, family: 'sans' | 'mono', h: number, max: number, paint: Paint, aniso: number) {
  const canvas = textCanvas(text, family);
  const w = (canvas.width / canvas.height) * h;
  const k = Math.min(1, max / w);
  return new Mesh(new PlaneGeometry(w * k, h * k), place.mat(paint, { map: texture(canvas, aniso), transparent: true, depthWrite: false }));
}
