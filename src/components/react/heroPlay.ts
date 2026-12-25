// What happens when a hero card is clicked: its own picture plays a short scene.
// Nothing is left behind: every animation ends in the card's normal look.
import { u } from './MockNode';

const POP = 'cubic-bezier(0.3, 1.6, 0.5, 1)';
const kid = (el: Element, ...path: number[]) => path.reduce<Element | undefined>((e, i) => e?.children[i], el);
const enter = (el: Element | undefined, delay: number, from: Keyframe = { opacity: 0, scale: 0 }, duration = 320) =>
  el?.animate([from, { opacity: getComputedStyle(el).opacity, scale: 1, translate: '0 0' }], { delay, duration, easing: POP, fill: 'backwards' });
const hop = (el: Element | undefined, delay: number, height = 6) =>
  el?.animate({ translate: ['0 0', `0 ${u(-height)}`, '0 0'] }, { delay, duration: 380, easing: 'ease-in-out' });

type Scene = { done: string; ms: number; run: (art: Element) => void };

export const scenes: Record<string, Scene> = {
  // problems get solved one by one
  kami: { done: 'All solved ✓', ms: 1500, run: (art) => {
    for (let i = 0; i < 4; i++) {
      const dot = i ? 5 * i : 0; // rows after the first start with a divider
      enter(kid(art, 4, dot), 150 + i * 330);
      enter(kid(art, 4, dot + 1), 230 + i * 330);
    }
    hop(kid(art, 0), 1200);
  } },
  // a request goes web → api → postgres and back
  zerde: { done: '200 OK', ms: 2000, run: (art) => {
    const there = [[35, 24], [74.5, 24], [74.5, 44], [115, 44], [154.5, 44], [154.5, 24], [195, 24]];
    const dot = document.createElement('i');
    Object.assign(dot.style, { position: 'absolute', width: u(8), height: u(8), margin: `${u(-4)} 0 0 ${u(-4)}`, borderRadius: '50%', background: '#22C55E' });
    art.append(dot);
    const trip = dot.animate([...there, ...there.slice(0, -1).reverse()].map(([x, y]) => ({ left: u(x), top: u(y) })), { duration: 1900 });
    trip.onfinish = trip.oncancel = () => dot.remove();
    [[8, 0], [10, 450], [11, 850], [10, 1250], [8, 1650]].forEach(([box, at]) => hop(kid(art, box), at, 3));
  } },
  // the diff is written, then approved
  akv: { done: 'Approved ✓', ms: 1500, run: (art) => {
    for (let i = 0; i < 12; i++) enter(kid(art, i), Math.floor(i / 3) * 230, { opacity: 0, translate: `${u(-14)} 0` }, 260);
    enter(kid(art, 12), 1050, { opacity: 0, scale: 2 });
  } },
  // build, test, deploy
  digis: { done: 'It’s live ✓', ms: 1900, run: (art) => {
    [3, 4, 5].forEach((step, i) => {
      kid(art, step)?.animate({ opacity: [0.35, 0.35] }, { duration: i * 520 });
      enter(kid(art, step, 0), 300 + i * 520);
      enter(kid(art, step, 1), 380 + i * 520);
    });
    enter(kid(art, 6), 1600, { opacity: 0 });
  } },
  // year by year
  glob: { done: 'And counting', ms: 1700, run: (art) => {
    const line = kid(art, 0) as HTMLElement;
    line.style.transformOrigin = 'left';
    line.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1300 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) enter(kid(art, 1 + i * 4 + j), i * 310);
  } },
  // the whole stack takes a bow
  stack: { done: 'Full stack ✓', ms: 1300, run: (art) => {
    for (let i = 0; i < 12; i++) hop(kid(art, i), Math.floor(i / 2) * 150, 8);
  } },
  // a wave over the commits, while GitHub opens in a new tab
  gh: { done: '@zHannur0', ms: 900, run: (art) => {
    for (let i = 0; i < art.children.length; i++) kid(art, i)?.animate({ scale: [1, 0.3, 1] }, { delay: Math.floor(i / 5) * 40, duration: 300 });
  } },
};

/** Stop a scene that is still running, so quick clicks start it again cleanly. */
export const rewind = (art: Element) =>
  art.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); });
