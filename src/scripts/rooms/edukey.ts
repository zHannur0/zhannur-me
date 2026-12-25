// Edukey Code: the landing page plays like a pixel game, so this room is one short level.
import { BoxGeometry, Vector3 } from 'three';
import { createShell, fill, write, type Room, type RoomContext } from './shell';

const XP = 250;
const HEIGHTS = [0.5, 0.95, 0.6, 1.2, 0.8];
const INTRO = 'A landing page you play instead of reading. Press “Jump” and collect the coins.';
const SAYS = [
  'Coin! Instead of scrolling past text, the visitor does something.',
  'Each jump fills the XP bar, so you always see how far you are.',
  'A coding school whose page already feels like a game.',
  'Almost there…',
  'Level complete! Now the big button wakes up.',
];

export function edukeyRoom(ctx: RoomContext): Room {
  const shell = createShell('#FFB627', ctx);
  const { m, place, man } = shell;
  const START = new Vector3(-4.9, 0, 0.6);
  const COUNT = HEIGHTS.length;

  const steps = HEIGHTS.map((h, i) => {
    const x = -3.3 + i * 1.45;
    for (let y = 0; y < h - 0.01; y += 0.5) {
      const part = Math.min(0.5, h - y);
      m.solid(new BoxGeometry(1, part, 1), i % 2 ? '#2BB673' : '#FF4A00', x, y + part / 2, 0.6);
    }
    const coin = shell.coin(0.24, '#FFD43B');
    coin.rotation.x = Math.PI / 2;
    return { coin, top: new Vector3(x, h, 0.6), home: new Vector3(x, h + 0.95, 0.6) };
  });

  // the level around the path: pixel clouds, hills and bushes
  const cloud = (x: number, y: number) => { m.box(1, 0.24, 0.1, 'paper', x, y, -2.66, undefined, 0.02); m.box(0.52, 0.24, 0.1, 'paper', x + 0.06, y + 0.24, -2.66, undefined, 0.02); };
  cloud(-4.2, 2.35); cloud(4.4, 2.2);
  ([[-3.6, 3], [-0.4, 4], [2.9, 2]] as const).forEach(([x, n]) => {
    for (let i = 0; i < n; i++) m.box(0.44 * (n - i) * 2 - 0.44, 0.44, 0.4, i % 2 ? '#2BB673' : '#1F8F5A', x, 0.22 + i * 0.44, -2.1 - i * 0.02, undefined, 0.03);
  });
  for (const x of [-4.4, -1.6, 1.3, 3.2]) { m.box(0.3, 0.3, 0.3, '#2BB673', x, 0.15, 1.7); m.box(0.3, 0.2, 0.3, '#2BB673', x + 0.3, 0.1, 1.7); }
  m.pool(6, 0.4, -0.5, 0.022, 0.6);
  m.pool(3, 0.45, 4.4, 0.022, 1);

  // finish: the page's big button
  m.solid(new BoxGeometry(1.7, 1, 0.5), '#111111', 4.45, 0.5, 0.5);
  const button = shell.board(1.56, 0.86, 4.45, 0.5, 0.76);
  shell.hit('finish', 1.8, 1.2, 0.8, 4.45, 0.5, 0.5);
  shell.hit('jump', 8, 2.6, 1.2, -0.6, 1.3, 0.6);
  const bar = shell.board(5.6, 0.9, 0.3, 2.85, -2.78);
  let at = 0;
  const draw = () => {
    bar.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, '#111111');
      write(c, `XP ${at * XP}`, 40, h / 2, 76, '#FFD43B', 330, 'left');
      for (let i = 0; i < COUNT; i++) fill(c, 390 + i * 140, 52, 122, 76, 0, i < at ? '#2BB673' : '#444444');
    });
    const done = at === COUNT;
    button.draw((c, w, h) => { fill(c, 0, 0, w, h, 0, done ? '#FF4A00' : '#444444'); write(c, 'ҚАРАУ', w / 2, h / 2, 74, done ? '#FFD400' : '#888888', w - 30); });
  };
  const clear = () => {
    at = 0;
    man.root.position.copy(START);
    steps.forEach((s) => { s.coin.visible = true; s.coin.position.copy(s.home); });
    shell.calm();
    draw();
  };

  return {
    scene: shell.scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain,
    reset() { shell.stop(); clear(); shell.onSay(INTRO); },
    run(action) {
      shell.play([]);
      if (action === 'restart') { clear(); return shell.onSay(INTRO); }
      if (action === 'finish') return shell.onSay(at === COUNT ? '“Қарау” means “look”. On the real page this is where the courses open.' : 'The button is asleep. Finish the level first.');
      if (at === COUNT) return shell.onSay('The level is done. Click the orange button, or start over.');
      const s = steps[at];
      shell.play([
        { say: 'Jump!', dur: 0.75, ...shell.arc(man.root, s.top, 1.1), end: () => { s.coin.visible = false; at++; draw(); } },
        { dur: 0.1, start: () => { shell.onSay(SAYS[at - 1]); if (at === COUNT) shell.cheer(3); } },
      ]);
    },
    tick(dt) {
      shell.tick(dt);
      if (!ctx.reduced) steps.forEach((s) => { s.coin.rotation.z += dt * 2.5; });
    },
  };
}
