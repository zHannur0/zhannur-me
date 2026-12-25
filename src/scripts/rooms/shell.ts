// What every room shares: walls, camera, the stickman, and a small player for step-by-step scenes.
import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Scene,
  SRGBColorSpace, Vector3, type Object3D,
} from 'three';
import type { Stop } from '../../data/street';
import { lights, Model } from '../model';
import { Place, type Theme } from '../streetKit';
import { Stickman } from '../stickman';

export type RoomContext = { aniso: number; reduced: boolean; onSay: (text: string) => void };
export type Room = {
  scene: Scene;
  camera: OrthographicCamera;
  run: (action: string) => void;
  reset: () => void;
  paint: (theme: Theme) => void;
  resize: (w: number, h: number) => void;
  tick: (dt: number) => void;
  /** Weak graphics: no shadows. */
  plain: () => void;
};
/** One beat of a scene. `tick` gets 0 → 1 (eased); with reduced motion it gets 1 straight away. */
export type Beat = { say?: string; dur: number; start?: () => void; tick?: (k: number) => void; end?: () => void };

export const FONT = '"Inter Tight Variable", system-ui, sans-serif';
const YAW = (24 * Math.PI) / 180;
const PITCH = (28 * Math.PI) / 180;

/** `bare`: no ready-made walls, the room builds its own. */
export function createShell(tile: string, { aniso, reduced, onSay }: RoomContext, bare = false) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const lookY = bare ? 1.2 : 1.45;
  camera.position.set(0, lookY, 0).addScaledVector(new Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH)), 60);
  camera.lookAt(0, lookY, 0);

  const place = new Place(0, { tile } as Stop);
  place.lit = 1;
  scene.add(place.group);
  const root = place.group;

  const light = lights(scene, 7);
  const m = new Model(place);
  if (!bare) {
    const W = 11, D = 5.2, Z = -0.28;
    m.box(W + 0.2, 0.22, D + 0.2, 'shade', 0, -0.12, Z, undefined, 0.08);
    m.box(W, 0.02, D, 'paper', 0, 0, Z, undefined, 0.01);
    m.box(W + 0.2, 3.5, 0.16, 'paper', 0, 1.65, Z - D / 2 - 0.02);
    m.box(0.16, 3.5, D + 0.2, 'paper', -W / 2 - 0.05, 1.65, Z);
    m.box(W, 0.12, 0.05, tile, 0, 0.07, Z - D / 2 + 0.08, undefined, 0.02); // skirting in the project's colour
    m.window(-W / 2 + 0.06, 1.8, 0.3, m.light('#26324d', '#cfe3ee'), true, 1.6, 1.3);
  }

  const man = new Stickman();
  man.root.position.set(-4.9, 0, 1.6);
  man.root.rotation.y = 0.7;
  scene.add(man.root);
  const people = [man];

  let theme: Theme | undefined;
  let time = 0;
  let cheerUntil = 0;
  let beats: Beat[] = [];
  let t = 0;

  const begin = () => {
    const b = beats[0];
    if (!b) return;
    t = 0;
    if (b.say) onSay(b.say);
    b.start?.();
  };

  return {
    scene, camera, place, m, root, man, people, reduced, onSay, aniso,
    repaint: () => { if (theme) place.paint(theme); },
    cheer: (seconds = 1.8) => { cheerUntil = time + seconds; },
    calm: () => { cheerUntil = 0; },
    /** Plays a scene. One that is still running is completed first, so quick clicks never break the state. */
    play(next: Beat[]) {
      const [now, ...rest] = beats;
      beats = [];
      if (now) { now.tick?.(1); now.end?.(); }
      for (const b of rest) { b.start?.(); b.tick?.(1); b.end?.(); }
      beats = next;
      begin();
    },
    stop() { beats = []; },
    /** Moves an object in an arc from wherever it is when the beat starts. */
    arc(o: Object3D, to: Vector3, height = 1): Pick<Beat, 'start' | 'tick'> {
      const from = new Vector3();
      return {
        start: () => { from.copy(o.position); o.visible = true; },
        tick: (k) => { o.position.lerpVectors(from, to, k); o.position.y += Math.sin(k * Math.PI) * height; },
      };
    },
    /** A flat screen you draw on; 200 canvas px per unit. */
    board(w: number, h: number, x: number, y: number, z: number, parent: Object3D = root) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * 200);
      canvas.height = Math.round(h * 200);
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = aniso;
      const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map }));
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return {
        mesh,
        draw(fn: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
          const c = canvas.getContext('2d')!;
          c.save();
          fn(c, canvas.width, canvas.height);
          c.restore();
          map.needsUpdate = true;
        },
      };
    },
    /** Invisible box that makes an area clickable. */
    hit(action: string, w: number, h: number, d: number, x: number, y: number, z: number, parent: Object3D = root) {
      const area = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ visible: false }));
      area.position.set(x, y, z);
      area.userData.action = action;
      parent.add(area);
    },
    coin(r = 0.2, color = '#F2C94C') {
      const g = new CylinderGeometry(r, r, r * 0.35, 24);
      return m.solid(g, color, 0, 0, 0);
    },
    plain: light.off,
    paint(next: Theme) { theme = next; light.paint(next); place.paint(next); },
    resize(w: number, h: number) {
      const viewH = bare ? Math.max(6.9, (10.6 * h) / w) : Math.max(8, (12.2 * h) / w); // the whole room always fits
      const viewW = (viewH * w) / h;
      Object.assign(camera, { left: -viewW / 2, right: viewW / 2, top: viewH / 2, bottom: -viewH / 2 });
      camera.updateProjectionMatrix();
    },
    tick(dt: number) {
      time += dt;
      for (const [i, p] of people.entries()) p.pose(time < cheerUntil && !reduced ? 'dance' : 'idle', reduced ? 0 : time + i * 0.7);
      const b = beats[0];
      if (!b) return;
      t += dt;
      const k = reduced ? 1 : Math.min(1, t / Math.min(b.dur, 1.3));
      b.tick?.(k * k * (3 - 2 * k));
      if (t >= b.dur) { b.end?.(); beats.shift(); begin(); }
    },
  };
}

/** Text on a canvas that shrinks to fit. */
export function write(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, max: number, align: CanvasTextAlign = 'center') {
  c.font = `600 ${size}px ${FONT}`;
  const w = c.measureText(text).width;
  if (w > max) c.font = `600 ${(size * max) / w}px ${FONT}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
export function fill(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
