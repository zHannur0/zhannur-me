// Mynnanbir: one quiz question. The fewer people give your answer, the more points it brings.
// The question and points are the ones on the project's mock-up; the crowd is only an illustration.
import { BoxGeometry, CapsuleGeometry, Mesh, Vector3 } from 'three';
import { createShell, fill, write, type Room, type RoomContext } from './shell';

const ANSWERS = [
  { id: 'a0', text: 'бешбармақ', latin: 'beshbarmak', points: 1, crowd: 24, say: 'Almost everybody says beshbarmak. A right answer, but only 1 point.' },
  { id: 'a1', text: 'қуырдақ', latin: 'kuyrdak', points: 6, crowd: 7, say: 'Fewer people thought of kuyrdak: 6 points.' },
  { id: 'a2', text: 'сірне', latin: 'sirne', points: 40, crowd: 1, say: 'Hardly anyone remembers sirne: 40 points! You win by thinking differently.' },
];
const INTRO = 'Today’s question: name a national dish. Which answer brings the most points?';

export function mynnanbirRoom(ctx: RoomContext): Room {
  const shell = createShell('#00AFCA', ctx);
  const { m, place, root, man } = shell;

  shell.board(6.4, 1.1, 0.5, 2.8, -2.78).draw((c, w, h) => {
    fill(c, 0, 0, w, h, 0, '#062B33');
    write(c, 'Ұлттық тағамды ата', w / 2, 82, 92, '#FFFFFF', w - 80);
    write(c, 'Name a national dish', w / 2, 170, 44, '#7FDDEB', w - 80);
  });

  // quiz stage: a step, curtains and spotlights
  m.box(9.4, 0.06, 1.7, '#00AFCA', 0.5, 0.03, -1.45, undefined, 0.03);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) m.cyl(0.17, 0.2, 3.1, '#00738A', 0.5 + side * (3.75 + i * 0.32), 1.55, -2.62);
  for (let i = 0; i < 9; i++) m.ball(0.07, m.light('#FFE2B0', '#FFF3D6'), -2.7 + i * 0.8, 2.13, -2.7).castShadow = false;
  for (const x of [-2.5, 0.5, 3.5]) {
    const can = m.cyl(0.13, 0.17, 0.3, 'dark', x, 3.25, -0.6);
    can.rotation.x = -0.5;
    m.pool(3, 0.5, x, 0.07, -1, undefined, false, '#8fe9f5');
  }
  m.pool(4.5, 0.25, 0.5, 0.022, 0.9);

  const stands = ANSWERS.map((a, i) => {
    const x = -2.5 + i * 3;
    m.solid(new BoxGeometry(1.9, 0.9, 1), '#FFFFFF', x, 0.45, -1.4);
    const face = shell.board(1.8, 0.8, x, 0.45, -0.89);
    const drawFace = (open: boolean) => face.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, open && a.points === 40 ? '#FEC50C' : '#F3F1EC');
      write(c, a.text, w / 2, open ? 58 : 80, 58, '#062B33', w - 24);
      if (open) write(c, `+${a.points}`, w / 2, 120, 46, '#00728A', w - 24);
    });
    // crowd: rows of small people in front of the stand
    const crowd = Array.from({ length: a.crowd }, (_, k) => {
      const m = new Mesh(new CapsuleGeometry(0.1, 0.24, 4, 10), place.mat((t, _l, o) => o.copy(t.muted)));
      m.position.set(x - 0.75 + (k % 6) * 0.3, 0.22, 0.25 + Math.floor(k / 6) * 0.36);
      root.add(m);
      return m;
    });
    const coins = Array.from({ length: a.points }, (_, k) => {
      const c = shell.coin(0.22, '#FEC50C');
      c.position.set(x + (Math.floor(k / 10) - (a.points > 10 ? 1.5 : 0)) * 0.46, 0.95 + (k % 10) * 0.09, -1.4);
      return c;
    });
    shell.hit(a.id, 2, 2, 1.2, x, 1, -1.4);
    return { ...a, x, crowd, coins, drawFace };
  });

  let opened = new Set<string>();
  const clear = () => {
    opened = new Set();
    stands.forEach((s) => { s.drawFace(false); [...s.crowd, ...s.coins].forEach((m) => { m.visible = false; }); });
    man.root.position.set(-4.7, 0, 1.6);
    shell.calm();
  };

  return {
    scene: shell.scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain, tick: shell.tick,
    reset() { shell.stop(); clear(); shell.onSay(INTRO); },
    run(action) {
      shell.play([]);
      if (action === 'again') { clear(); return shell.onSay(INTRO); }
      const s = stands.find((x) => x.id === action);
      if (!s) return;
      const first = !opened.has(s.id);
      opened.add(s.id);
      const walk = shell.arc(man.root, new Vector3(s.x - 1.25, 0, 0.3), 0.5);
      shell.play([
        { say: `You answer “${s.text}” (${s.latin}).`, dur: 1.3, ...walk },
        ...(first ? [{
          say: 'Let’s see how many others said the same…', dur: 1.7,
          tick: (k: number) => s.crowd.forEach((m, i) => { m.visible = i < k * s.crowd.length; }),
          end: () => s.crowd.forEach((m) => { m.visible = true; }),
        }] : []),
        {
          say: s.say, dur: 1.6,
          start: () => { s.drawFace(true); if (s.points === 40) shell.cheer(3); },
          tick: (k: number) => s.coins.forEach((m, i) => { m.visible = i < Math.max(1, k * s.coins.length); }),
        },
        { say: opened.size === stands.length ? 'That is the whole game: right is good, rare is better.' : undefined, dur: 0.1 },
      ]);
    },
  };
}
