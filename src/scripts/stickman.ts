// The site's stickman on the 3D street: the same drawings as in Stickman.astro, cut out of thick card.
import {
  BoxGeometry, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, SRGBColorSpace,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import standSvg from '../assets/stickman/stand.svg?raw';
import danceSvg from '../assets/stickman/67.svg?raw';
import chuteSvg from '../assets/stickman/chute.svg?raw';

type Hat = 'chef' | 'helmet';
type Pose = 'stand' | 'dance' | 'chute';
type Cutout = { face: CanvasTexture; shape: CanvasTexture; w: number; h: number };

const K = 4;          // canvas pixels per drawing pixel
const RIM = 17;       // card left around the drawing
const UNIT = 0.0103;  // scene units per drawing pixel
const INK = '#141414';
const VIEW = 0.3;     // where the camera stands; a flat card must never turn its edge to it
const svgs: Record<Pose, string> = { stand: standSvg, dance: danceSvg, chute: chuteSvg };
const heads: Record<Pose, [number, number]> = { stand: [46, 30], dance: [75, 31], chute: [84, 128] };

function drawHat(c: CanvasRenderingContext2D, hat: Hat, x: number, y: number) {
  c.lineWidth = 3.2;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.beginPath();
  if (hat === 'chef') {
    c.fillStyle = '#ffffff';
    c.moveTo(x - 19, y - 14);
    c.lineTo(x - 20, y - 30);
    c.bezierCurveTo(x - 38, y - 36, x - 26, y - 56, x - 13, y - 48);
    c.bezierCurveTo(x - 8, y - 62, x + 12, y - 60, x + 12, y - 48);
    c.bezierCurveTo(x + 28, y - 55, x + 36, y - 35, x + 20, y - 30);
    c.lineTo(x + 19, y - 14);
    c.quadraticCurveTo(x, y - 20, x - 19, y - 14);
  } else {
    c.fillStyle = '#F06A38';
    c.moveTo(x - 27, y - 8);
    c.bezierCurveTo(x - 30, y - 40, x + 30, y - 40, x + 27, y - 8);
    c.quadraticCurveTo(x, y - 15, x - 27, y - 8);
  }
  c.closePath();
  c.fill();
  c.stroke();
}

const cache = new Map<string, Promise<Cutout>>();
function cutout(pose: Pose, hat?: Hat): Promise<Cutout> {
  const key = `${pose}-${hat ?? ''}`;
  if (!cache.has(key)) cache.set(key, cut(pose, hat));
  return cache.get(key)!;
}

async function cut(pose: Pose, hat?: Hat): Promise<Cutout> {
  const [, w0, h0] = svgs[pose].match(/width="([\d.]+)" height="([\d.]+)"/)!.map(Number);
  const svg = svgs[pose]
    .replace(/<rect transform="[^"]*" width="[^"]*" height="[^"]*" fill="#0a0a0a"\/>/, '')
    .replaceAll('#0a0a0a', '#ffffff').replaceAll('#f2f2f0', INK)
    .replace(/width="[\d.]+" height="[\d.]+"/, `width="${w0 * K}" height="${h0 * K}"`);
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await img.decode();

  const side = 24, top = hat ? 150 : side;
  const w = w0 * K + side * 2, h = h0 * K + side + top;
  const sheet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext('2d')!;
  };
  const art = sheet();
  art.drawImage(img, side, top);
  if (hat) {
    art.translate(side, top);
    art.scale(K, K);
    drawHat(art, hat, ...heads[pose]);
  }
  // the card: the drawing grown by a rim, all white
  const shape = sheet();
  for (let i = 0; i < 32; i++) shape.drawImage(art.canvas, Math.cos((i * Math.PI) / 16) * RIM, Math.sin((i * Math.PI) / 16) * RIM);
  shape.globalCompositeOperation = 'source-in';
  shape.fillStyle = '#ffffff';
  shape.fillRect(0, 0, w, h);
  const face = sheet();
  face.drawImage(shape.canvas, 0, 0);
  face.drawImage(art.canvas, 0, 0);

  const texture = (c: CanvasRenderingContext2D) => {
    const t = new CanvasTexture(c.canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { face: texture(face), shape: texture(shape), w: (w / K) * UNIT, h: (h / K) * UNIT };
}

/** One flat person. `color` is the colour of the card. */
export class Stickman {
  root = new Group();
  private body = new Group();
  private fronts: MeshStandardMaterial[] = [];
  private cards: Partial<Record<Pose, Group>> = {};

  constructor({ color = '#FFF8EA', hat }: { color?: string; hat?: Hat } = {}) {
    for (const pose of ['stand', 'dance', 'chute'] as const) {
      const card = (this.cards[pose] = new Group());
      card.visible = pose === 'stand';
      this.body.add(card);
      if (pose === 'chute' && hat) continue; // only the visitor's stickman falls from the sky
      cutout(pose, hat).then(({ face, shape, w, h }) => {
        const layers = (zs: number[]) => mergeGeometries(zs.map((z) => new PlaneGeometry(w, h).translate(0, h / 2 - 0.075, z)));
        const shared = { alphaTest: 0.4, roughness: 0.95, side: DoubleSide };
        const edge = new MeshStandardMaterial({ ...shared, map: shape, color: new Color(color).multiplyScalar(0.72) });
        const front = new MeshStandardMaterial({ ...shared, map: face, color, emissive: color, emissiveMap: face });
        this.fronts.push(front);
        for (const mesh of [new Mesh(layers([...Array(11).keys()].map((i) => -0.042 + i * 0.0085)), edge), new Mesh(layers([-0.05, 0.052]), front)]) {
          mesh.castShadow = mesh.receiveShadow = true;
          card.add(mesh);
        }
      });
    }
    this.root.add(this.body);
    this.root.scale.setScalar(0.9);
    const hit = new Mesh(new BoxGeometry(0.8, 1.8, 0.8), new MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.9;
    hit.userData.stickman = true;
    this.root.add(hit);
  }

  pose(mode: 'idle' | 'walk' | 'dance' | 'fall', t: number) {
    // white card has to stay white at night, so it gets some light of its own
    const glow = document.documentElement.classList.contains('dark') ? 0.7 : 0.3;
    for (const f of this.fronts) f.emissiveIntensity = glow;
    const show: Pose = mode === 'dance' ? 'dance' : mode === 'fall' ? 'chute' : 'stand';
    for (const [name, card] of Object.entries(this.cards)) card.visible = name === show;
    const yaw = this.root.rotation.y;
    const turn = Math.max(-0.5, Math.min(0.5, yaw - VIEW));
    this.body.rotation.set(0, VIEW + turn - yaw, 0);
    this.body.position.y = 0;
    this.body.scale.x = 1;
    if (mode === 'walk') {
      // rocks from foot to foot like a board-game piece
      this.body.rotation.z = Math.sin(t * 10) * 0.12;
      this.body.position.y = Math.abs(Math.sin(t * 10)) * 0.09;
      if (yaw < VIEW - 0.6) this.body.scale.x = -1;
    } else if (mode === 'dance') {
      this.body.scale.x = Math.sin(t * 17) > 0 ? 1 : -1; // 6-7: swap hands
    } else if (mode === 'idle') {
      this.body.rotation.z = Math.sin(t * 1.6) * 0.012;
    }
  }
}
