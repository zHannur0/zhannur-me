// "Walk through it": a street with one building per job (one floor per year) and a food truck for each of the
// side projects. Buildings are grey until the stickman walks past them.
// Loaded lazily by Street.astro; all the text lives in the DOM there, this file is only the scene.
import { Mesh, MeshBasicMaterial, OrthographicCamera, PCFShadowMap, BoxGeometry, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import type { Stop } from '../data/street';
import { building, FLOOR, lot, truck } from './buildings';
import { Model, lights } from './model';
import { createRoom, type Room } from './rooms';
import { GAP, Place, label, readTheme } from './streetKit';
import { Stickman } from './stickman';

const WALK_Z = 2.75; // the stickman's lane, in front of the facades
const YAW = (17 * Math.PI) / 180;
const PITCH = (24 * Math.PI) / 180;

export type StreetOptions = {
  canvas: HTMLCanvasElement;
  stops: Stop[];
  start: number;
  reduced: boolean;
  onSelect: (index: number) => void;
  onLit: (count: number) => void;
  onPoke: (x: number, y: number) => void;
  onRoom: (inside: boolean) => void;
  onSay: (text: string) => void;
};

export async function createStreet({ canvas, stops, start, reduced, onSelect, onLit, onPoke, onRoom, onSay }: StreetOptions) {
  // Throws when WebGL is not available; Street.astro hides the section then.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // Canvas text needs the web fonts (with the Kazakh letters used in the mock-ups) before drawing.
  const sample = 'Aa Ұлттық қуырдақ ₸';
  await Promise.allSettled([
    document.fonts.load('500 16px "Inter Tight Variable"', sample),
    document.fonts.load('500 16px "JetBrains Mono Variable"', sample),
  ]);

  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const dir = new Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));

  // pavement with a kerb
  const ground = new Place(0, stops[0]);
  const paving = new Model(ground);
  const length = (stops.length - 1) * GAP + 7, middle = ((stops.length - 1) * GAP) / 2;
  paving.box(length, 0.2, 5.6, 'ground', middle, -0.1, 1.3, undefined, 0.06);
  paving.box(length, 0.05, 0.12, 'shade', middle, 0.01, 4, undefined, 0.02);
  scene.add(ground.group);

  const places = stops.map((stop, i) => {
    const p = new Place(i, stop);
    ({ job: building, truck, lot })[stop.kind](p, aniso);
    if (stop.room) {
      // this door opens: a green board on the pavement says so, lit or not
      const board = new Model(p).box(0.95, 0.62, 0.08, p.mat((t, _l, o) => o.copy(t.live)), 1.05, 0.4, WALK_Z);
      const open = label(p, 'open', 'sans', 0.46, 0.8, (t, _l, o) => o.copy(t.bg), aniso);
      open.position.set(1.05, 0.41, WALK_Z + 0.05);
      board.parent!.add(open);
    }
    if (stop.years) {
      const y = label(p, stop.years, 'mono', 0.5, 3.4, (t, l, o) => o.copy(t.muted).lerp(t.fg, l), aniso);
      y.scale.y = 1.5; // counter the foreshortening
      y.rotation.x = -Math.PI / 2;
      y.position.set(0, 0.01, 3.55);
      p.group.add(y);
    }
    const tall = stop.kind === 'job' ? stop.floors * FLOOR + 1.4 : 3.1;
    const hit = new Mesh(new BoxGeometry(3.4, tall, 2.5), new MeshBasicMaterial({ visible: false }));
    hit.position.y = tall / 2;
    hit.userData.stop = i;
    p.group.add(hit);
    scene.add(p.group);
    return p;
  });

  const man = new Stickman();
  scene.add(man.root);

  // sun or moon; its shadow follows the visitor down the street
  const light = lights(scene, 16, 9);

  // Rooms are built the first time somebody walks in.
  const rooms = new Map<string, Room>();
  let room: Room | undefined;
  const openRoom = () => {
    const id = stops[selected].room!;
    if (!rooms.has(id)) rooms.set(id, createRoom[id]({ aniso, reduced, onSay }));
    room = rooms.get(id)!;
    if (!renderer.shadowMap.enabled) room.plain();
    room.paint(theme);
    room.resize(canvas.clientWidth, canvas.clientHeight);
    room.reset();
  };

  let theme = readTheme();
  const paintAll = () => { theme = readTheme(); light.paint(theme); rooms.forEach((r) => r.paint(theme)); [ground, ...places].forEach((p) => p.paint(theme)); };
  paintAll();
  new MutationObserver(paintAll).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // state
  let selected = start;
  let x = start * GAP;
  let camX = x;
  let speed = 5;
  let height = reduced ? 0 : 9; // parachutes in
  let danceUntil = 0;
  let hover = -1;
  let time = 0;
  let litCount = 0;
  man.root.rotation.y = YAW;

  // Doors: 'in' zooms at the door while fading out, 'out' is the same backwards.
  let view: 'street' | 'in' | 'room' | 'out' = 'street';
  let zoom = 0; // 0 = whole street, 1 = nose against the door
  let wantsIn = false; // asked to enter while still walking there
  const enter = () => { if (view === 'street' && stops[selected].room) wantsIn = true; };
  const exit = () => {
    if (view !== 'room') return;
    view = 'out';
    onRoom(false);
  };

  const go = (i: number) => {
    if (view !== 'street') return;
    wantsIn = false;
    const next = Math.max(0, Math.min(stops.length - 1, i));
    if (next === selected) return;
    selected = next;
    danceUntil = 0;
    speed = Math.max(5, Math.abs(next * GAP - x) / 1.8); // never walk longer than 1.8s
    if (reduced) x = camX = next * GAP;
    onSelect(next);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(renderer.shadowMap.enabled ? Math.min(devicePixelRatio, 2) : 1);
    renderer.setSize(w, h, false);
    const viewH = 9.6;
    const viewW = (viewH * w) / h;
    camera.left = -viewW / 2; camera.right = viewW / 2;
    camera.top = viewH / 2; camera.bottom = -viewH / 2;
    camera.updateProjectionMatrix();
    rooms.forEach((r) => r.resize(w, h));
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const tick = (dt: number) => {
    time += dt;
    if (view === 'room' && room) {
      canvas.style.opacity = String(Math.min(1, Number(canvas.style.opacity || 1) + dt * 4));
      room.tick(dt);
      renderer.render(room.scene, room.camera);
      return;
    }
    if (wantsIn && height === 0 && Math.abs(selected * GAP - x) <= 0.01) { wantsIn = false; view = 'in'; }
    if (view === 'in') zoom = reduced ? 1 : Math.min(1, zoom + dt * 1.5);
    if (view === 'out') zoom = reduced ? 0 : Math.max(0, zoom - dt * 1.8);
    if (view === 'out' && zoom === 0) view = 'street';
    canvas.style.opacity = String(1 - Math.max(0, zoom - 0.6) / 0.4);
    if (view === 'in' && zoom === 1) { view = 'room'; openRoom(); onRoom(true); }
    const targetX = selected * GAP;
    let mode: 'idle' | 'walk' | 'dance' | 'fall' = 'idle';
    let face = YAW; // look at the visitor
    if (height > 0) {
      height = Math.max(0, height - dt * 4.6);
      mode = 'fall';
    } else if (Math.abs(targetX - x) > 0.01) {
      const d = Math.sign(targetX - x);
      x = d > 0 ? Math.min(targetX, x + speed * dt) : Math.max(targetX, x - speed * dt);
      mode = 'walk';
      face = (d * Math.PI) / 2.3;
    } else if (time < danceUntil) mode = 'dance';

    man.root.position.set(x, height, WALK_Z);
    man.root.rotation.z = mode === 'fall' ? Math.sin(time * 2.6) * 0.1 : 0;
    man.root.rotation.y += (face - man.root.rotation.y) * Math.min(1, dt * 12);
    man.pose(mode, time);

    let count = 0;
    for (const p of places) {
      if (!p.target && height === 0 && Math.abs(p.group.position.x - x) < 0.8) p.target = 1;
      count += p.target;
      if (p.lit !== p.target) {
        p.lit = reduced ? 1 : Math.min(1, p.lit + dt * 2.6);
        p.paint(theme);
      }
      // small hop when it lights up, small lift on hover
      const lift = Math.sin(p.lit * Math.PI) * 0.22 + (hover === p.index ? 0.12 : 0);
      p.lift += (lift - p.lift) * Math.min(1, dt * 14);
      p.group.position.y = p.lift;
      if (!reduced && p.lit > 0) for (const o of p.spin) {
        if (o.userData.pulse) o.scale.setScalar(1 + Math.sin(time * 4) * 0.18);
        if (o.userData.sway) o.rotation.y = Math.sin(time * 0.5) * 0.7;
        if (o.userData.turn) o.rotation.y = time * 0.8;
        if (o.userData.float) {
          const { i, y } = o.userData.float;
          o.position.y = y + Math.sin(time * 2 + i * 1.3) * 0.1;
          if (i) o.rotation.y = time * 1.2;
        }
      }
    }
    if (count !== litCount) {
      litCount = count;
      onLit(count);
      if (count === places.length) danceUntil = time + 5;
    }

    camX += (x - camX) * Math.min(1, dt * 5);
    light.moveTo(Math.round(camX * 2) / 2); // in steps, so shadow edges do not crawl
    const k = zoom * zoom * (3 - 2 * zoom);
    const lookY = 3.1 + ((stops[selected].kind === 'truck' ? 1.1 : 0.5) - 3.1) * k;
    camera.position.set(camX, lookY, 0).addScaledVector(dir, 60);
    camera.lookAt(camX, lookY, 0);
    camera.zoom = 1 + k * 5;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  // Only run while on screen. Entries can arrive in batches: the last one is the current state.
  let raf = 0;
  let last = 0;
  let slow = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    // weak graphics: after about a second of slow frames, drop the shadows and the extra pixels
    if (renderer.shadowMap.enabled && last) {
      slow = now - last > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30) {
        renderer.shadowMap.enabled = false;
        light.off();
        rooms.forEach((r) => r.plain());
        resize();
      }
    }
    tick(Math.min(0.05, (now - last) / 1000));
    last = now;
  };
  new IntersectionObserver((entries) => {
    cancelAnimationFrame(raf);
    if (entries.at(-1)!.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }, { threshold: 0.25 }).observe(canvas);
  tick(0);

  // pointer: click a building to walk there, click him to dance, swipe to step
  const ray = new Raycaster();
  const pick = (e: PointerEvent | MouseEvent) => {
    const [cam, root] = view === 'room' && room ? [room.camera, room.scene] : [camera, scene];
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam);
    const hits = ray.intersectObjects(root.children, true).map((h) => h.object.userData);
    return hits.find((u) => u.stickman) ?? hits.find((u) => u.action) ?? hits.find((u) => u.stop !== undefined);
  };
  let downX = 0;
  canvas.addEventListener('pointerdown', (e) => { downX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', (e) => {
    if (view === 'room') {
      const hit = pick(e);
      if (hit?.action) room?.run(hit.action);
      return;
    }
    const dx = e.clientX - downX;
    if (Math.abs(dx) > 36) return go(selected - Math.sign(dx));
    const hit = pick(e);
    if (hit?.stickman) {
      if (!reduced) danceUntil = time + 2;
      onPoke(e.clientX, e.clientY);
    } else if (hit?.stop === selected) enter(); // already at the door
    else if (hit) go(hit.stop);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const hit = pick(e);
    hover = hit?.stop ?? -1;
    canvas.style.cursor = hit ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => { hover = -1; });

  return { go, step: (d: number) => go(selected + d), enter, exit, run: (action: string) => { if (view === 'room') room?.run(action); } };
}
