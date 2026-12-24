// ZERDE AI: a lesson machine. One topic goes in, slides, a video and a game roll out.
// The results are pre-made; nothing here calls an AI.
import { BoxGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { createShell, fill, write, type Beat, type Room, type RoomContext } from './shell';

type Topic = { name: string; fact: string; question: string; answers: [string, string]; right: 0 | 1; color: string };
const TOPICS: Record<string, Topic> = {
  photosynthesis: { name: 'Photosynthesis', fact: 'Light + water + CO₂ → sugar', question: 'What do leaves catch?', answers: ['Light', 'Sound'], right: 0, color: '#1E9E50' },
  fractions: { name: 'Fractions', fact: '1/2 + 1/4 = 3/4', question: 'Which is bigger?', answers: ['1/3', '1/2'], right: 1, color: '#2B59C3' },
  volcanoes: { name: 'Volcanoes', fact: 'Magma rises, lava flows', question: 'Magma above ground is…', answers: ['Lava', 'Sand'], right: 0, color: '#E8572A' },
};
const KINDS = ['slides', 'video', 'game'] as const;
const INTRO = 'You are the teacher. Pick a topic and see what the machine makes of it.';

export function zerdeRoom(ctx: RoomContext): Room {
  const shell = createShell('#EDEDEA', ctx);
  const { m, place, root } = shell;

  // machine
  const machine = new Group();
  machine.position.set(-1.5, 0, -0.5);
  root.add(machine);
  m.solid(new BoxGeometry(2.3, 2, 1.7), '#2B59C3', 0, 1, 0, machine);
  m.solid(new CylinderGeometry(0.75, 0.35, 0.6, 24), '#F2C94C', 0, 2.3, 0, machine); // funnel
  const lamps = [-0.6, 0, 0.6].map((x) => {
    const state = { on: false };
    const m = new Mesh(new CylinderGeometry(0.13, 0.13, 0.06, 20), place.mat((_t, _l, o) => o.set(state.on ? '#4ADE80' : '#14254F')));
    m.rotation.x = Math.PI / 2;
    m.position.set(x, 1.5, 0.88);
    machine.add(m);
    return state;
  });
  const plate = shell.board(1.7, 0.55, 0, 0.75, 0.87, machine);
  const showPlate = (text: string) => plate.draw((c, w, h) => { fill(c, 0, 0, w, h, 0, '#14254F'); write(c, text, w / 2, h / 2, 52, '#9BE89B', w - 30); });
  const gears = [-0.5, 0.35].map((x, i) => {
    const g = m.solid(new CylinderGeometry(0.42, 0.42, 0.16, 8), '#777777', x, 2.05, -0.95, machine);
    g.rotation.x = Math.PI / 2;
    return { g, dir: i ? -1 : 1 };
  });

  // belt
  m.solid(new BoxGeometry(5.5, 0.4, 1.5), '#444444', 2.45, 0.2, -0.4);
  for (let i = 0; i < 9; i++) {
    const line = new Mesh(new PlaneGeometry(0.03, 1.4), place.mat((_t, _l, o) => o.set('#777777')));
    line.rotation.x = -Math.PI / 2;
    line.position.set(-0.1 + i * 0.62, 0.41, -0.4);
    root.add(line);
  }

  // classroom
  m.box(3.1, 1.25, 0.08, 'shade', 3.1, 2.3, -2.78);
  m.box(2.94, 1.1, 0.06, '#1F4D3A', 3.1, 2.3, -2.74, undefined, 0.02);
  [0.5, 0.2, -0.1].forEach((y, i) => m.box(1.9 - i * 0.45, 0.05, 0.02, 'paper', 2.75 - i * 0.2, 2.3 + y, -2.7, undefined, 0.01));
  m.box(1.5, 0.08, 0.7, 'paper', -4.1, 0.78, -1.9, undefined, 0.03);
  for (const x of [-4.7, -3.5]) m.box(0.08, 0.74, 0.6, 'dark', x, 0.38, -1.9);
  ['#E8572A', '#2B59C3', '#F2C94C'].forEach((c, i) => m.box(0.42, 0.09, 0.3, c, -4.4 + i * 0.04, 0.87 + i * 0.09, -1.9, undefined, 0.02));
  m.cyl(0.02, 0.1, 0.2, 'dark', -3.65, 0.92, -1.9);
  m.ball(0.2, '#2B59C3', -3.65, 1.18, -1.9);
  // small desks for the class
  for (const x of [0.4, 2, 3.6]) {
    m.box(0.9, 0.07, 0.5, 'paper', x, 0.5, 1.6, undefined, 0.02);
    for (const dx of [-0.38, 0.38]) m.box(0.05, 0.48, 0.42, 'dark', x + dx, 0.25, 1.6);
  }
  m.lamp(-3.9, 3.4, -1.6, 0.7, '#F2C94C');
  m.pool(5, 0.35, -2, 0.022, 0.8);
  m.plant(4.9, 0.9, 1.2);

  // topic card
  const card = shell.board(1.5, 0.6, 0, 0, 0);
  card.mesh.visible = false;

  // results
  const results = KINDS.map((kind) => {
    const g = new Group();
    root.add(g);
    m.solid(new BoxGeometry(1.52, 1.12, 0.1), '#222222', 0, 0.62, 0, g);
    const face = shell.board(1.42, 1.02, 0, 0.62, 0.06, g);
    shell.hit(kind, 1.6, 1.3, 0.5, 0, 0.6, 0, g);
    g.visible = false;
    return { kind, g, face };
  });
  let topic = TOPICS.photosynthesis;
  let solved = false;
  let zoomed = '';

  const drawResults = () => {
    results[0].face.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, '#FFFFFF'); fill(c, 0, 0, w, 62, 0, topic.color);
      write(c, topic.name, 16, 32, 34, '#FFFFFF', w - 32, 'left');
      write(c, topic.fact, w / 2, 122, 30, '#111111', w - 30);
      [170, 0].forEach((x, i) => fill(c, i ? 16 : 16, i ? 178 : 160, i ? x + 150 : x, 8, 4, '#BBBBBB'));
    });
    results[1].face.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, topic.color); fill(c, w / 2 - 36, 48, 72, 72, 36, '#FFFFFF');
      c.fillStyle = topic.color; c.fill(new Path2D(`M${w / 2 - 11} 66 v36 l30 -18z`));
      write(c, topic.name, w / 2, 148, 26, '#FFFFFF', w - 30);
      fill(c, 16, 180, w - 32, 8, 4, '#FFFFFF55'); fill(c, 16, 180, 90, 8, 4, '#FFFFFF');
    });
    results[2].face.draw((c, w, h) => {
      fill(c, 0, 0, w, h, 0, '#F2C94C');
      write(c, topic.question, w / 2, 44, 30, '#111111', w - 24);
      topic.answers.forEach((a, i) => {
        const on = solved && i === topic.right;
        fill(c, 16 + i * 130, 92, 122, 84, 12, on ? '#1E9E50' : '#FFFFFF');
        write(c, on ? `${a} ✓` : a, 77 + i * 130, 134, 32, on ? '#FFFFFF' : '#111111', 108);
      });
    });
  };

  const make = (key: string) => {
    shell.play([]); // finish the previous lesson first
    topic = TOPICS[key];
    solved = false;
    zoomed = '';
    results.forEach((r) => { r.g.visible = false; r.g.scale.setScalar(1); });
    lamps.forEach((l) => { l.on = false; });
    drawResults();
    showPlate('ready');
    shell.repaint();
    card.draw((c, w, h) => { fill(c, 0, 0, w, h, 16, topic.color); write(c, topic.name, w / 2, h / 2, 40, '#FFFFFF', w - 30); });
    card.mesh.position.set(-4.4, 2, 1.7);
    const says = ['Slides, to explain it.', 'A video, to show it.', 'A game, to check that the class got it.'];
    const roll = (i: number): Beat => {
      const { g } = results[i];
      return {
        say: says[i], dur: 1.7,
        start: () => { g.visible = true; g.position.set(-0.4, 0.42, -0.4); lamps[i].on = true; showPlate(KINDS[i]); shell.repaint(); },
        tick: (k) => { g.position.x = -0.4 + (4.9 - i * 1.7) * k; },
      };
    };
    shell.play([
      { say: `The teacher types one thing: “${topic.name}”.`, dur: 1.7, ...shell.arc(card.mesh, new Vector3(-1.5, 2.5, -0.4), 0.9), end: () => { card.mesh.visible = false; } },
      { say: 'The machine plans the lesson: what to explain, what to show, what to ask.', dur: 2, start: () => showPlate('planning…'), tick: (k) => machine.scale.set(1 + Math.sin(k * 25) * 0.025, 1 - Math.sin(k * 25) * 0.025, 1), end: () => machine.scale.setScalar(1) },
      roll(0), roll(1), roll(2),
      { say: 'One topic in, a whole lesson out. Click a result to look closer, or try another topic.', dur: 0.1, start: () => { showPlate('done ✓'); shell.cheer(); } },
    ]);
  };

  return {
    scene: shell.scene, camera: shell.camera, paint: shell.paint, resize: shell.resize, plain: shell.plain,
    reset() {
      shell.stop();
      results.forEach((r) => { r.g.visible = false; });
      card.mesh.visible = false;
      lamps.forEach((l) => { l.on = false; });
      machine.scale.setScalar(1);
      showPlate('ready');
      shell.repaint();
      shell.onSay(INTRO);
    },
    run(action) {
      if (TOPICS[action]) return make(action);
      const r = results.find((x) => x.kind === action);
      if (!r?.g.visible) return;
      shell.play([]);
      zoomed = zoomed === action ? '' : action;
      if (action === 'game' && zoomed) { solved = true; drawResults(); }
      shell.onSay(zoomed ? { slides: `Slides: ${topic.fact}.`, video: `Video: ${topic.name} in motion. Click again to put it back.`, game: `Game: ${topic.question} ${topic.answers[topic.right]}!` }[action as 'slides'] : 'Pick another result or another topic.');
    },
    tick(dt) {
      shell.tick(dt);
      if (!ctx.reduced) gears.forEach(({ g, dir }) => { g.rotation.y += dt * dir * 1.4; });
      results.forEach((r) => {
        const s = r.g.scale.x + ((zoomed === r.kind ? 1.55 : 1) - r.g.scale.x) * Math.min(1, dt * 9);
        r.g.scale.setScalar(s);
        r.g.position.z = -0.4 + (s - 1) * 2.6; // the big one steps in front of its neighbours
      });
    },
  };
}
