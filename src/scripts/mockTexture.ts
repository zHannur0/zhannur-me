// Draws a mock-up (same node tree as MockNode) on a 2D canvas, so it can be a three.js texture.
import type { Node } from '../components/react/MockNode';

const FONT = { sans: '"Inter Tight Variable", system-ui, sans-serif', mono: '"JetBrains Mono Variable", ui-monospace, monospace' };
type Ctx = CanvasRenderingContext2D;

const font = (n: Node) => `${n.size ?? 7}px ${FONT[n.font ?? 'mono']}`;

function size(ctx: Ctx, n: Node): [number, number] {
  if (n.t === 'text') {
    ctx.font = font(n);
    return [n.w ?? ctx.measureText(n.text ?? '').width, n.h ?? n.size ?? 7];
  }
  const kids = (n.children ?? []).map((c) => size(ctx, c));
  const [py, px] = n.pad ?? [0, 0];
  const w = kids.reduce((s, k) => s + k[0], 0) + (n.gap ?? 0) * Math.max(0, kids.length - 1) + 2 * px;
  const h = Math.max(0, ...kids.map((k) => k[1])) + 2 * py;
  return [n.w ?? w, n.h ?? h];
}

function draw(ctx: Ctx, n: Node, x: number, y: number) {
  const [w, h] = size(ctx, n);
  ctx.save();
  ctx.globalAlpha *= n.opacity ?? 1;

  if (n.t === 'text') {
    ctx.font = font(n);
    ctx.fillStyle = n.fill ?? '#000';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.text ?? '', x, y + h / 2);
  } else if (n.t === 'icon') {
    ctx.translate(x, y);
    ctx.scale(w / 24, h / 24);
    ctx.fillStyle = ctx.strokeStyle = n.fill ?? '#000';
    ctx.lineWidth = 2;
    if (n.icon === 'play') ctx.fill(new Path2D('M6 3v18l15-9z'));
    if (n.icon === 'check') ctx.stroke(new Path2D('M20 6 9 17l-5-5'));
    if (n.icon === 'sparkles') ctx.fill(new Path2D('M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z'));
  } else {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(n.r ?? 0, w / 2, h / 2));
    if (n.fill) { ctx.fillStyle = n.fill; ctx.fill(); }
    if (n.children?.length) {
      ctx.save();
      ctx.clip();
      const [, px] = n.pad ?? [0, 0];
      const border = n.stroke ? (n.sw ?? 1) : 0;
      if (n.auto || n.center) {
        const sizes = n.children.map((c) => size(ctx, c));
        const total = sizes.reduce((s, k) => s + k[0], 0) + (n.gap ?? 0) * (sizes.length - 1);
        let cx = n.center ? x + (w - total) / 2 : x + px;
        n.children.forEach((c, i) => {
          draw(ctx, c, cx, y + (h - sizes[i][1]) / 2);
          cx += sizes[i][0] + (n.gap ?? 0);
        });
      } else {
        n.children.forEach((c) => draw(ctx, c, x + border + (c.x ?? 0), y + border + (c.y ?? 0)));
      }
      ctx.restore();
    }
    if (n.stroke) {
      const sw = n.sw ?? 1;
      ctx.beginPath();
      ctx.roundRect(x + sw / 2, y + sw / 2, w - sw, h - sw, Math.max(0, Math.min(n.r ?? 0, w / 2, h / 2) - sw / 2));
      ctx.strokeStyle = n.stroke;
      ctx.lineWidth = sw;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** 3:2 canvas with the mock drawn edge to edge. */
export function mockCanvas(mock: Node, width = 720) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * 2) / 3);
  const ctx = canvas.getContext('2d')!;
  const k = width / mock.w!;
  ctx.scale(k, k);
  draw(ctx, { ...mock, x: 0, y: 0, r: 0, opacity: 1, stroke: undefined }, 0, 0);
  return canvas;
}

/** One line of white text on a transparent canvas (tint it with the material colour). */
export function textCanvas(text: string, family: keyof typeof FONT, weight = 500) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const px = 96;
  const f = `${weight} ${px}px ${FONT[family]}`;
  ctx.font = f;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
  canvas.height = Math.round(px * 1.3);
  ctx.font = f; // resizing resets the context
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 8, canvas.height / 2);
  return canvas;
}
