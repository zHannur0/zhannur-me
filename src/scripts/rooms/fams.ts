// fams: one family subscription, four people. Split the bill, see who paid, remind the rest.
import { BoxGeometry, CylinderGeometry, Vector3 } from 'three';
import { Stickman } from '../stickman';
import { createShell, fill, write, type Beat, type Room, type RoomContext } from './shell';

const TOTAL = 10_000;
const NAMES = ['MA', 'TI', 'KA', 'AR'];
const SHARE = TOTAL / NAMES.length;
const money = (n: number) => `${n.toLocaleString('en').replaceAll(',', ' ')} ₸`;
const INTRO = `One subscription, ${money(TOTAL)} a month, four people. Press “Split the bill”.`;
type State = 'none' | 'owes' | 'paid';

export function famsRoom(ctx: RoomContext): Room {
  const shell = createShell('#E9D5FF', ctx);
  const { m, place, root } = shell;
  shell.man.root.position.set(-4.6, 0, 0.9);

  // living room
  m.box(5.2, 0.03, 2.3, '#8B5CF6', 1.1, 0.02, 0.9, undefined, 0.014);
  m.box(4.9, 0.03, 2, 'paper', 1.1, 0.03, 0.9, undefined, 0.014);
  m.box(3.2, 0.42, 0.95, 'shade', 1.2, 0.3, -2, undefined, 0.12);
  m.box(3.2, 0.75, 0.3, 'shade', 1.2, 0.75, -2.45, undefined, 0.12);
  for (const x of [-0.45, 2.85]) m.box(0.3, 0.66, 0.95, 'shade', x, 0.42, -2, undefined, 0.12);
  for (const [x, c] of [[0.3, '#8B5CF6'], [2.2, '#F2A7C3']] as const) m.box(0.5, 0.42, 0.18, c, x, 0.75, -2.15, undefined, 0.09).rotation.z = 0.15;
  m.cyl(0.2, 0.22, 0.05, 'dark', 4.2, 0.03, -1.9);
  m.cyl(0.02, 0.02, 1.7, 'dark', 4.2, 0.85, -1.9);
  m.cyl(0.2, 0.34, 0.4, m.light('#FFDCA8', '#FFF3D6'), 4.2, 1.85, -1.9);
  m.pool(3.4, 0.45, 4.2, 1.8, -2.6, undefined, true);
  m.pool(5.5, 0.35, 1.5, 0.05, 0.4);
  m.plant(-4.8, -2.2, 1.4);

  // the owner's jar and the wall counter
  const JAR = new Vector3(-3.5, 0.9, 0.9);
  m.solid(new CylinderGeometry(0.5, 0.42, 0.8, 20), '#8B5CF6', JAR.x, 0.4, JAR.z);
  const wall = shell.board(4.6, 1, 0.6, 2.75, -2.78);

  const big = shell.coin(0.85);
  big.rotation.x = Math.PI / 2;
  const price = shell.board(1.15, 0.42, 0.6, 1.9, -0.68);
  const showPrice = () => price.draw((c, w, h) => { fill(c, 0, 0, w, h, 0, '#F2C94C'); write(c, money(TOTAL), w / 2, h / 2, 50, '#111111', w - 8); });

  const members = NAMES.map((name, i) => {
    const x = -1.9 + i * 2;
    const who = new Stickman({ color: ['#CDB8FF', '#FFC999', '#A9C6FF', '#FFB9D2'][i] });
    who.root.position.set(x, 0, 1.2);
    who.root.rotation.y = 0.3;
    shell.scene.add(who.root);
    shell.people.push(who);
    const tag = shell.board(1.5, 0.52, x, 1.95, 1.2);
    const coin = shell.coin(0.24);
    coin.rotation.x = Math.PI / 2;
    const letter = m.solid(new BoxGeometry(0.42, 0.28, 0.05), '#FFFFFF', 0, 0, 0);
    shell.hit(`pay-${i}`, 1.4, 2.3, 0.9, x, 1.15, 1.2);
    return { name, x, tag, coin, letter, state: 'none' as State };
  });

  const draw = () => {
    for (const m of members) {
      const [bg, fg, text] = { none: ['#FFFFFF', '#111111', m.name], owes: ['#FDE2E2', '#B42318', `${m.name} · ${money(SHARE)}`], paid: ['#DCF5E3', '#1E7A3C', `${m.name} · paid ✓`] }[m.state];
      m.tag.draw((c, w, h) => { c.clearRect(0, 0, w, h); fill(c, 0, 0, w, h, 0, bg); write(c, text, w / 2, h / 2, 46, fg, w - 24); });
    }
    const paid = members.filter((m) => m.state === 'paid').length;
    wall.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, '#F4EFFB');
      write(c, `${money(paid * SHARE)} of ${money(TOTAL)}`, w / 2, 70, 74, '#111111', w - 60);
      fill(c, 40, 140, w - 80, 26, 13, '#E9D5FF');
      if (paid) fill(c, 40, 140, ((w - 80) * paid) / members.length, 26, 13, '#1E9E50');
    });
  };

  const isSplit = () => members.some((m) => m.state !== 'none');
  const clear = () => {
    members.forEach((m) => { m.state = 'none'; m.coin.visible = false; m.letter.visible = false; });
    big.visible = price.mesh.visible = true;
    big.position.set(0.6, 1.9, -0.9);
    big.scale.setScalar(1);
    shell.calm();
    showPrice();
    draw();
  };

  const split = (): Beat[] => {
    const arcs = members.map((m) => shell.arc(m.coin, new Vector3(m.x + 0.5, 0.75, 1.5), 0.8));
    return [
      { say: `${money(TOTAL)} split four ways…`, dur: 0.9, tick: (k) => big.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.15), end: () => { big.visible = price.mesh.visible = false; } },
      {
        say: `…is ${money(SHARE)} each. Now everybody sees their own part.`, dur: 1.8,
        start: () => { members.forEach((m) => m.coin.position.set(0.6, 1.9, -0.9)); arcs.forEach((a) => a.start!()); },
        tick: (k) => arcs.forEach((a) => a.tick!(k)),
        end: () => { members.forEach((m) => { m.state = 'owes'; }); draw(); },
      },
      { say: 'Click a person to pay for them, or press “One pays”.', dur: 0.1 },
    ];
  };
  const pay = (m: (typeof members)[number]): Beat[] => [
    { say: `${m.name} sends ${money(SHARE)}.`, dur: 1.5, ...shell.arc(m.coin, JAR, 1.6), end: () => { m.coin.visible = false; m.state = 'paid'; draw(); } },
    {
      dur: 0.1,
      start: () => {
        const left = members.filter((x) => x.state !== 'paid').map((x) => x.name);
        if (!left.length) shell.cheer(3);
        shell.onSay(left.length ? `The list updates for everyone. Still waiting for ${left.join(', ')}.` : 'Everyone paid. No spreadsheet and no awkward messages.');
      },
    },
  ];

  return {
    scene: shell.scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain, tick: shell.tick,
    reset() { shell.stop(); clear(); shell.onSay(INTRO); },
    run(action) {
      shell.play([]);
      if (action === 'split') { clear(); return shell.play(split()); }
      if (!isSplit()) return shell.onSay('First press “Split the bill”, so everyone knows their part.');
      const waiting = members.filter((m) => m.state === 'owes');
      if (!waiting.length) return shell.onSay('Everyone has paid already. Press “Split the bill” for the next month.');
      if (action === 'remind') {
        const arcs = waiting.map((m) => shell.arc(m.letter, new Vector3(m.x, 1.2, 1.7), 1.2));
        return shell.play([
          {
            say: `A reminder goes only to those who have not paid: ${waiting.map((m) => m.name).join(', ')}.`, dur: 2,
            start: () => { waiting.forEach((m) => m.letter.position.set(-4.4, 1.2, 1.2)); arcs.forEach((a) => a.start!()); },
            tick: (k) => arcs.forEach((a) => a.tick!(k)),
            end: () => waiting.forEach((m) => { m.letter.visible = false; }),
          },
          ...pay(waiting[0]),
        ]);
      }
      const m = action.startsWith('pay-') ? members[Number(action.slice(4))] : waiting[0];
      if (m.state === 'paid') return shell.onSay(`${m.name} has paid already.`);
      shell.play(pay(m));
    },
  };
}
