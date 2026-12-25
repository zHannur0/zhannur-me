// The café behind the Kami door: order on the phone, the cook makes it, a courier (or the kitchen) brings it.
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TorusGeometry, Vector3 } from 'three';
import { Stickman } from '../stickman';
import { menuScreen } from './menuScreen';
import { createShell, type Beat, type Room, type RoomContext } from './shell';

const ACCENT = '#E8572A';
const DISHES = { pizza: 'pizza', burger: 'burger', coffee: 'coffee' } as const;
type Dish = keyof typeof DISHES;
const INTRO = 'You are hungry. Pick something from the menu and watch what happens.';

export function kamiRoom(ctx: RoomContext): Room {
  const shell = createShell(ACCENT, ctx, true);
  const { scene, m, place, root, man } = shell;
  let delivery = true;

  // floor: café on the left, the street on the right
  m.box(9.7, 0.22, 5, 'shade', 0, -0.12, 0.1, undefined, 0.08);
  m.box(6, 0.02, 4.8, 'paper', -1.8, 0, 0.1, undefined, 0.01);
  m.box(3.5, 0.02, 4.8, 'ground', 2.95, -0.004, 0.1, undefined, 0.01);
  for (let i = 0; i < 4; i++) m.box(0.5, 0.01, 0.07, 'paper', 1.75 + i * 0.85, 0.012, 1.85, undefined, 0.004);
  m.box(6, 2.9, 0.16, 'paper', -1.8, 1.35, -2.25);
  m.box(0.16, 2.9, 5, 'paper', -4.75, 1.35, 0.1);
  m.box(6, 0.12, 0.05, ACCENT, -1.8, 0.07, -2.15, undefined, 0.02);
  m.window(-4.64, 1.7, 0.6, m.light('#26324d', '#cfe3ee'), true, 1.6, 1.2);

  // kitchen: counter, stove with an oven, shelves, lamps
  m.box(4.2, 0.9, 0.7, 'shade', -1.2, 0.45, -0.75);
  m.box(4.4, 0.08, 0.86, 'paper', -1.2, 0.93, -0.73, undefined, 0.03);
  m.box(4.2, 0.06, 0.03, ACCENT, -1.2, 0.74, -0.39, undefined, 0.01);
  m.box(0.95, 0.12, 0.6, 'dark', -2.4, 1.02, -0.75, undefined, 0.03);
  m.cyl(0.26, 0.2, 0.12, 'shade', -2.4, 1.14, -0.75);
  const handle = m.cyl(0.025, 0.025, 0.4, 'dark', -2.82, 1.17, -0.75);
  handle.rotation.z = Math.PI / 2;
  for (const y of [1.75, 2.25]) {
    m.box(3, 0.05, 0.3, 'shade', -1.4, y, -2.02, undefined, 0.015);
    for (let i = 0; i < 10; i++) {
      const tall = (i * 7 + y * 20) % 3 > 1.4;
      m.cyl(0.07, 0.06, tall ? 0.24 : 0.13, i === 6 ? ACCENT : i % 3 ? 'paper' : 'dark', -2.7 + i * 0.29, y + (tall ? 0.145 : 0.09), -2.02);
    }
  }
  for (const x of [-2.4, -1.2, 0]) m.lamp(x, 2.95, -1.8, 0.45, ACCENT);
  m.pool(5.4, 0.35, -1.6, 0.022, 0.5);
  m.pool(4.6, 0.3, -1.2, 1.7, -2.15, undefined, true);
  m.plant(-4.3, -1.75, 1.2);

  // the pass: food waits here under a small lamp that turns green
  const PASS = new Vector3(0.35, 0.98, -0.62);
  let ready = false;
  m.cyl(0.32, 0.32, 0.03, 'dark', PASS.x, 0.98, PASS.z);
  m.cyl(0.02, 0.02, 0.55, 'dark', 0.8, 1.25, -0.85);
  const lamp = m.ball(0.09, place.mat((t, _l, o) => (ready ? o.copy(t.live) : o.set('#6b4a3a'))), 0.8, 1.55, -0.85);
  lamp.castShadow = false;

  // cook
  const cook = new Stickman({ hat: 'chef' });
  cook.root.position.set(-2.1, 0.12, -1.45);
  cook.root.rotation.y = 0.3;
  scene.add(cook.root);
  shell.people.push(cook);
  const flames = [-0.14, 0, 0.14].map((x) => {
    const f = m.ball(0.07, place.mat((_t, _l, o) => o.set('#FFB02E')), -2.4 + x, 1.1, -0.47);
    f.castShadow = false;
    return f;
  });
  const steam = [0, 1, 2].map(() => {
    const s = m.ball(0.12, place.mat((_t, _l, o) => o.set('#ffffff'), { transparent: true, opacity: 0.35, depthWrite: false }), -2.4, 1.4, -0.75);
    s.castShadow = false;
    return s;
  });
  let cooking = false;

  // the guest's table and phone
  man.root.position.set(-3.95, 0, 1.75);
  const TABLE = new Vector3(-1.35, 0.68, 1.35);
  m.cyl(0.55, 0.55, 0.06, 'paper', TABLE.x, 0.63, TABLE.z);
  m.cyl(0.05, 0.05, 0.6, 'dark', TABLE.x, 0.3, TABLE.z);
  m.cyl(0.28, 0.3, 0.04, 'dark', TABLE.x, 0.03, TABLE.z);
  for (const dx of [-0.85, 0.85]) { m.cyl(0.22, 0.22, 0.07, ACCENT, TABLE.x + dx, 0.42, TABLE.z + 0.1); m.cyl(0.04, 0.04, 0.4, 'dark', TABLE.x + dx, 0.2, TABLE.z + 0.1); }

  const phone = new Group();
  phone.position.set(-2.95, 0, 1.2);
  root.add(phone);
  m.cyl(0.62, 0.65, 0.1, 'shade', 0, 0.06, 0, phone);
  m.box(0.98, 1.88, 0.12, 'dark', 0, 1.06, 0, phone, 0.1);
  const canvas = document.createElement('canvas');
  menuScreen(canvas, 'Order');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = ctx.aniso;
  const face = new Mesh(new PlaneGeometry(0.88, 1.72), new MeshBasicMaterial({ map }));
  face.position.set(0, 1.06, 0.066);
  phone.add(face);
  const show = (status: string) => { menuScreen(canvas, status); map.needsUpdate = true; };
  shell.hit('next', 1.2, 2.1, 0.7, -2.95, 1.05, 1.2);

  // dishes
  const dishes = Object.fromEntries((Object.keys(DISHES) as Dish[]).map((id) => {
    const g = new Group();
    if (id !== 'coffee') m.cyl(0.32, 0.26, 0.04, 'paper', 0, 0.02, 0, g);
    if (id === 'pizza') {
      m.cyl(0.28, 0.28, 0.05, '#D9A066', 0, 0.06, 0, g);
      m.cyl(0.24, 0.24, 0.02, '#F2C94C', 0, 0.09, 0, g);
      for (let i = 0; i < 6; i++) m.cyl(0.05, 0.05, 0.02, '#C9442E', Math.cos(i * 1.05) * 0.15, 0.105, Math.sin(i * 1.05) * 0.15, g);
    } else if (id === 'burger') {
      m.cyl(0.18, 0.17, 0.07, '#D9A066', 0, 0.08, 0, g);
      m.cyl(0.2, 0.2, 0.03, '#6DAA4F', 0, 0.13, 0, g);
      m.cyl(0.185, 0.185, 0.07, '#6B3F2A', 0, 0.18, 0, g);
      m.box(0.32, 0.02, 0.32, '#F2C94C', 0, 0.225, 0, g, 0.01);
      m.ball(0.185, '#D9A066', 0, 0.23, 0, g).scale.y = 0.75;
    } else {
      m.cyl(0.24, 0.2, 0.03, 'paper', 0, 0.02, 0, g);
      m.cyl(0.15, 0.11, 0.2, 'paper', 0, 0.13, 0, g);
      m.cyl(0.13, 0.13, 0.01, '#5A3A26', 0, 0.232, 0, g);
      m.add(new TorusGeometry(0.06, 0.018, 8, 20), 'paper', 0.17, 0.14, 0, g);
    }
    g.scale.setScalar(1.25);
    root.add(g);
    return [id, g];
  })) as Record<Dish, Group>;
  const ticket = m.box(0.3, 0.42, 0.02, place.mat((_t, _l, o) => o.set('#ffffff')), 0, 0, 0, undefined, 0.01);

  // courier on a scooter
  const PARK = new Vector3(1.75, 0, 1.15), DOOR = new Vector3(3.15, 0, 1.15);
  const scooter = new Group();
  root.add(scooter);
  for (const x of [-0.42, 0.45]) { const w = m.cyl(0.17, 0.17, 0.09, 'dark', x, 0.17, 0, scooter); w.rotation.x = Math.PI / 2; }
  m.box(0.75, 0.1, 0.28, ACCENT, 0, 0.27, 0, scooter);
  m.box(0.42, 0.26, 0.28, ACCENT, -0.3, 0.42, 0, scooter, 0.08);
  m.box(0.08, 0.62, 0.24, ACCENT, 0.4, 0.56, 0, scooter).rotation.z = 0.2;
  m.box(0.05, 0.05, 0.46, 'dark', 0.33, 0.9, 0, scooter);
  m.box(0.46, 0.42, 0.44, 'paper', -0.42, 0.78, 0, scooter, 0.05);
  m.box(0.48, 0.07, 0.46, ACCENT, -0.42, 0.98, 0, scooter, 0.03);
  const courier = new Stickman({ hat: 'helmet' });
  courier.root.scale.setScalar(0.68);
  courier.root.position.set(0.02, 0.3, 0);
  courier.root.rotation.y = 0.9;
  scooter.add(courier.root);
  shell.people.push(courier);

  // the house where the food goes
  m.box(1.7, 1.7, 1.5, 'paper', 3.7, 0.85, -1.1);
  const roof = m.box(1.95, 0.12, 1.75, ACCENT, 3.7, 1.78, -1.1, undefined, 0.04);
  roof.rotation.x = 0.05;
  m.box(0.56, 1.02, 0.06, 'dark', 3.35, 0.54, -0.34);
  m.box(0.44, 0.9, 0.05, m.light('#FFD391', '#FFE9C4'), 3.35, 0.5, -0.31, undefined, 0.02);
  m.window(4.1, 1, -0.35, m.light('#FFD391', '#FFE9C4'));
  m.tree(2.35, -1.6, 1.15);
  m.streetLamp(1.55, 0.05, 2.1);
  const guest = new Stickman({ color: '#A9C6FF' });
  guest.root.position.set(3.95, 0, 0.35);
  guest.root.rotation.y = -0.2;
  scene.add(guest.root);
  shell.people.push(guest);

  const clear = () => {
    Object.values(dishes).forEach((d) => { d.visible = false; });
    ticket.visible = cooking = ready = false;
    scooter.position.copy(PARK);
    shell.calm();
    show('Order');
    shell.repaint();
  };

  const order = (id: Dish) => {
    shell.play([]);
    clear();
    const dish = dishes[id];
    const fly = shell.arc(ticket, new Vector3(-1.9, 1.5, -0.9), 0.9);
    const beats: Beat[] = [
      { say: `One ${id}, please! You order and pay on the phone, no waiting for a waiter.`, dur: 2, start: () => show('Paid ✓') },
      { say: 'The kitchen gets the order straight away.', dur: 1.7, start: () => { ticket.position.set(-2.95, 1.2, 1.3); fly.start!(); }, tick: fly.tick, end: () => { ticket.visible = false; } },
      { say: `The cook makes your ${id}…`, dur: 3, start: () => { cooking = true; show('Cooking…'); }, end: () => { cooking = false; } },
      { say: 'Ready! Hot and fresh.', dur: 1.7, start: () => { ready = true; dish.position.copy(PASS); dish.visible = true; show('Ready ✓'); shell.repaint(); }, end: () => { ready = false; shell.repaint(); } },
    ];
    if (delivery) {
      const box = shell.arc(dish, new Vector3(PARK.x - 0.42, 0.95, PARK.z), 0.8);
      const hand = shell.arc(dish, new Vector3(3.55, 0.75, 0.75), 0.5);
      beats.push(
        { say: 'The courier puts it in the box…', dur: 1.5, ...box, end: () => { dish.visible = false; } },
        { say: '…and rides to the guest. The phone shows where the food is.', dur: 2, start: () => show('On the way'), tick: (k) => { scooter.position.lerpVectors(PARK, DOOR, k); scooter.position.y = Math.abs(Math.sin(k * 14)) * 0.03; } },
        { dur: 1.2, start: () => { dish.position.set(DOOR.x - 0.42, 0.95, DOOR.z); hand.start!(); }, tick: hand.tick },
        { say: `Delivered! The ${id} is still warm. Order something else?`, dur: 0.1, start: () => { show('Enjoy ✓'); shell.cheer(2.5); } },
      );
    } else {
      beats.push(
        { say: 'It goes straight to your table.', dur: 1.7, ...shell.arc(dish, TABLE, 0.8) },
        { say: `Enjoy your ${id}! Order something else?`, dur: 0.1, start: () => { show('Enjoy ✓'); shell.cheer(2.5); } },
      );
    }
    shell.play(beats);
  };

  let time = 0;
  let last = -1;
  return {
    scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain,
    reset() { shell.stop(); clear(); shell.onSay(INTRO); },
    run(action) {
      if (action === 'delivery') {
        shell.play([]);
        delivery = !delivery;
        clear();
        return shell.onSay(delivery ? 'Delivery it is: the courier brings the food home.' : 'You eat here: the food comes to your table.');
      }
      const all = Object.keys(DISHES) as Dish[];
      last = action === 'next' ? (last + 1) % all.length : all.indexOf(action as Dish);
      if (all[last]) order(all[last]);
    },
    tick(dt) {
      shell.tick(dt);
      time += dt;
      const move = !ctx.reduced;
      if (cooking && move) cook.pose('dance', time * 0.45);
      flames.forEach((f, i) => { f.visible = cooking; f.scale.y = 1.5 + (move ? Math.sin(time * 14 + i * 2) * 0.5 : 0); });
      steam.forEach((s, i) => {
        const k = move ? (time * 0.7 + i / 3) % 1 : (i + 1) / 4;
        s.visible = cooking;
        s.position.set(-2.4 + Math.sin(k * 5 + i) * 0.12, 1.3 + k * 1.1, -0.75);
        s.scale.setScalar(0.6 + k);
      });
    },
  };
}
