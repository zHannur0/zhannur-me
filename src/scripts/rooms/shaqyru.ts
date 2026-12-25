// Shaqyru: build an invitation out of blocks, then send it to the guests.
import { BoxGeometry, Vector3 } from 'three';
import { label } from '../streetKit';
import { Stickman } from '../stickman';
import { createShell, fill, write, type Room, type RoomContext } from './shell';

const BLOCKS = [
  { id: 'photo', color: '#C9A27E', say: 'A photo, so guests see whose day it is.' },
  { id: 'video', color: '#E8572A', say: 'A video greeting, right on the page.' },
  { id: 'date', color: '#F2C94C', say: 'The date and time, so nobody has to ask.' },
  { id: 'map', color: '#1E9E50', say: 'The map, so nobody gets lost.' },
];
const INTRO = 'An empty invitation. Add the blocks you want, in any order, then send it.';

export function shaqyruRoom(ctx: RoomContext): Room {
  const shell = createShell('#7A4E2D', ctx);
  const { m, place, root } = shell;
  shell.man.root.position.set(-5, 0, 1.2);

  // a small studio getting ready for a party
  for (let i = 0; i < 13; i++) {
    const k = i / 12;
    m.ball(0.07, m.light('#FFD391', '#FFE9C4'), -5 + k * 10, 3.1 - Math.sin((k * 3 % 1) * Math.PI) * 0.35, -2.7).castShadow = false;
  }
  m.box(3.4, 0.08, 0.9, 'paper', -3.1, 0.02, -0.9, undefined, 0.03);
  m.box(3.4, 0.08, 0.9, 'paper', -3.1, 0.02, 1, undefined, 0.03);
  m.box(1.9, 0.05, 0.3, 'shade', -3, 2.1, -2.66, undefined, 0.015);
  ['#C9A27E', '#E8572A', '#F2C94C', '#1E9E50'].forEach((c, i) => m.box(0.12, 0.34 + (i % 2) * 0.08, 0.22, c, -3.6 + i * 0.15, 2.32, -2.66, undefined, 0.02));
  m.cyl(0.11, 0.08, 0.24, 'paper', -2.5, 2.25, -2.66);
  m.ball(0.14, '#F2A7C3', -2.5, 2.46, -2.66);
  // balloons for the guests
  [['#E8572A', 3, 2.3], ['#F2C94C', 4.3, 2.55], ['#F2A7C3', 5, 2.2]].forEach(([c, x, y]) => {
    m.ball(0.27, c as string, x as number, y as number, -1.6).scale.y = 1.15;
    m.cyl(0.008, 0.008, (y as number) - 0.3, 'shade', x as number, (y as number) / 2 - 0.15, -1.6);
  });
  m.pool(5, 0.35, 0.9, 0.022, 0.2);
  m.pool(4, 0.3, 4, 0.022, 0.9);
  m.pool(5, 0.28, 0.9, 1.9, -2.75, undefined, true);
  m.plant(-4.9, -2.2, 1.3);

  // the page
  const PX = 0.9;
  m.solid(new BoxGeometry(2.3, 3.3, 0.14), '#222222', PX, 1.75, -1.1);
  const page = shell.board(2.14, 3.14, PX, 1.75, -1.02);
  let added: string[] = [];
  const drawPage = () => page.draw((c, w, h) => {
    fill(c, 0, 0, w, h, 0, '#FFFFFF');
    write(c, 'Шақыру', w / 2, 46, 54, '#5A3E2B', w - 40);
    if (!added.length) write(c, 'empty page', w / 2, h / 2, 34, '#C9A27E', w - 40);
    added.forEach((id, i) => {
      const y = 88 + i * 132, bh = 120;
      if (id === 'photo') {
        fill(c, 20, y, w - 40, bh, 14, '#E7D3BF');
        fill(c, w / 2 - 54, y + 26, 48, 48, 24, '#7A4E2D'); fill(c, w / 2 + 6, y + 26, 48, 48, 24, '#A8764E');
        fill(c, w / 2 - 66, y + 80, 132, 40, 16, '#7A4E2D');
      } else if (id === 'video') {
        fill(c, 20, y, w - 40, bh, 14, '#3A2718');
        c.fillStyle = '#FFFFFF'; c.fill(new Path2D(`M${w / 2 - 16} ${y + 34} v52 l44 -26z`));
      } else if (id === 'date') {
        fill(c, 20, y, w - 40, bh, 14, '#FFF3D0');
        write(c, '12 · 09', w / 2, y + 44, 56, '#5A3E2B', w - 60); write(c, '18:00', w / 2, y + 92, 32, '#7A4E2D', w - 60);
      } else {
        fill(c, 20, y, w - 40, bh, 14, '#DDEFD9');
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; c.stroke(new Path2D(`M30 ${y + 85} L170 ${y + 45} L${w - 30} ${y + 95} M150 ${y + 8} L230 ${y + 112}`));
        fill(c, w / 2 - 16, y + 32, 32, 32, 16, '#D92D20');
      }
    });
  });

  const blocks = BLOCKS.map((b, i) => {
    const home = new Vector3(-3.7 + (i % 2) * 1.6, 0.35, -0.9 + Math.floor(i / 2) * 1.9);
    const mesh = m.solid(new BoxGeometry(1.25, 0.7, 0.7), b.color, home.x, home.y, home.z);
    const name = label(place, b.id, 'sans', 0.42, 1.1, (_t, _l, o) => o.set('#111111'), shell.aniso);
    name.position.z = 0.36;
    mesh.add(name);
    shell.hit(b.id, 1.3, 0.75, 0.8, home.x, home.y, home.z);
    return { ...b, home, mesh };
  });

  const guests = [3.1, 4, 4.9].map((x, i) => {
    const g = new Stickman({ color: ['#FFC999', '#A9C6FF', '#FFB9D2'][i] });
    g.root.position.set(x, 0, 0.6 + (i % 2) * 0.7);
    g.root.rotation.y = -0.2;
    shell.scene.add(g.root);
    shell.people.push(g);
    const letter = m.solid(new BoxGeometry(0.5, 0.34, 0.05), '#FFF4E8', 0, 0, 0);
    root.add(letter);
    return { g, letter };
  });
  const hideLetters = () => guests.forEach(({ letter }) => { letter.visible = false; });

  return {
    scene: shell.scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain, tick: shell.tick,
    reset() {
      shell.stop();
      added = [];
      blocks.forEach((b) => { b.mesh.position.copy(b.home); b.mesh.scale.setScalar(1); b.mesh.visible = true; });
      hideLetters();
      shell.calm();
      drawPage();
      shell.onSay(INTRO);
    },
    run(action) {
      shell.play([]);
      hideLetters();
      if (action === 'send') {
        if (!added.length) return shell.onSay('The page is still empty. Add at least one block first.');
        const arcs = guests.map(({ g, letter }) => shell.arc(letter, new Vector3(g.root.position.x, 1.75, g.root.position.z + 0.2), 1));
        const missing = BLOCKS.filter((b) => !added.includes(b.id)).map((b) => b.id);
        return shell.play([
          {
            say: 'One link goes to every guest. No app to install.', dur: 1.9,
            start: () => { guests.forEach(({ letter }) => letter.position.set(PX, 1.8, -0.8)); arcs.forEach((a) => a.start!()); },
            tick: (k) => arcs.forEach((a) => a.tick!(k)),
          },
          { say: missing.length ? `The guests got it! You left out: ${missing.join(', ')}. Add more and send again.` : 'The guests got everything on one page: photo, video, date and map.', dur: 0.1, start: () => shell.cheer(2.5) },
        ]);
      }
      const b = blocks.find((x) => x.id === action);
      if (!b) return;
      if (added.includes(b.id)) {
        added = added.filter((id) => id !== b.id);
        drawPage();
        return shell.play([{ say: `Took the ${b.id} off the page. The other blocks moved up.`, dur: 1.2, start: () => { b.mesh.visible = true; b.mesh.scale.setScalar(1); b.mesh.position.set(PX, 1.75, -0.6); }, tick: (k) => b.mesh.position.lerpVectors(new Vector3(PX, 1.75, -0.6), b.home, k) }]);
      }
      const fly = shell.arc(b.mesh, new Vector3(PX, 1.75, -0.7), 0.9);
      shell.play([{
        say: b.say, dur: 1.3, ...fly,
        end: () => { b.mesh.visible = false; added.push(b.id); drawPage(); },
      }]);
    },
  };
}
