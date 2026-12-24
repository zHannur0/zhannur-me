import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import cardData from '../../data/hero-cards.json';
import { hero, heroCards } from '../../data/site';
import { useReducedMotion } from './useReducedMotion';
import MockNode, { u, type Node } from './MockNode';
import { rewind, scenes } from './heroPlay';
import { heroVisuals, VISUAL_BASE } from '../../data/heroVisuals';

/*
 * Scroll states (from the Pencil frames):
 *   0.00  Start     – cards in place, only "Software engineer."
 *   0.45  Scrolling – cards at their "2 Scrolling" spots (further out, bigger), line 2 in grey
 *   0.80  Settled   – cards gone, line 2 in full colour
 */
const STEPS = [0, 0.45, 0.8];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const line2Opacity = useTransform(scrollYProgress, [0.08, STEPS[1]], [0, 1]);
  // Grey → full colour as a crossfade of two stacked copies: opacity only, so no repaint per frame.
  const line2Full = useTransform(scrollYProgress, [STEPS[1], STEPS[2]], [0, 1]);
  // Line 1 starts vertically centred alone, then the two-line block re-centres.
  const blockY = useTransform(scrollYProgress, [0.08, STEPS[1]], ['0.5em', '0em']);

  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="Intro">
      <div className="sticky top-0 h-svh overflow-hidden">
        <CardLayer layout={cardData.desktop as Layout} progress={scrollYProgress} reduce={!!reduce} className="hidden md:block" />
        <CardLayer layout={cardData.mobile as Layout} progress={scrollYProgress} reduce={!!reduce} className="md:hidden" />

        <div className="pointer-events-none relative z-10 flex h-full items-center justify-center px-6">
          <motion.h1
            style={reduce ? undefined : { y: blockY }}
            className="will-change-transform text-center font-normal text-[42px] leading-[44px] tracking-[-1.6px] md:text-[clamp(56px,7.2vw,104px)] md:leading-[1.05] md:tracking-[-0.038em]"
          >
            <span className="block md:whitespace-nowrap">{hero.line1}</span>
            {reduce ? (
              <span className="mt-1.5 block md:mt-0 md:whitespace-nowrap">{hero.line2}</span>
            ) : (
              <motion.span className="relative mt-1.5 block will-change-[opacity] md:mt-0 md:whitespace-nowrap" style={{ opacity: line2Opacity }}>
                <span className="text-muted">{hero.line2}</span>
                <motion.span aria-hidden className="absolute inset-0 will-change-[opacity]" style={{ opacity: line2Full }}>{hero.line2}</motion.span>
              </motion.span>
            )}
          </motion.h1>
        </div>
      </div>
    </section>
  );
}

type Card = {
  id: string;
  x: number; y: number; w: number; rot: number;
  visual: { h: number; fill: string; r: number; children: Node[] };
  to: { x: number; y: number; w: number };
};
type Layout = { frame: [number, number]; base: number; cards: Card[] };
type LayerProps = { layout: Layout; progress: MotionValue<number>; reduce: boolean; className?: string };

/** How much further the cards travel between "Scrolling" and "Settled", relative to Start→Scrolling. */
const OVERSHOOT = 2.2;

function CardLayer({ layout, progress, reduce, className }: LayerProps) {
  const [fw, fh] = layout.frame;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className ?? ''}`}
      // --u = one design pixel, scaled so the frame fits the viewport
      style={{ '--u': `min(calc(100vw / ${fw}), calc(100svh / ${fh}))`, '--u0': 'var(--u)' } as any}
    >
      <div className="absolute left-1/2 top-1/2" style={{ width: u(fw), height: u(fh), transform: 'translate(-50%, -50%)' }}>
        {layout.cards.map((c) => (
          <SnapshotCard key={c.id} c={c} base={layout.base} progress={progress} reduce={reduce} />
        ))}
      </div>
    </div>
  );
}

function SnapshotCard({ c, base, progress, reduce }: { c: Card; base: number } & Omit<LayerProps, 'layout' | 'className'>) {
  const k = c.w / base; // the whole card scales with its width, as in the Pencil component
  const pad = 5 * k;
  // Rough card height (visual + caption) so the scroll motion can track the card's centre.
  const h = c.visual.h + k * 75;
  const s1 = c.to.w / c.w;
  const dx = c.to.x + c.to.w / 2 - (c.x + c.w / 2);
  const dy = c.to.y + (h * s1) / 2 - (c.y + h / 2);
  const x = useTransform(progress, STEPS, ['0px', u(dx), u(dx * OVERSHOOT)]);
  const y = useTransform(progress, STEPS, ['0px', u(dy), u(dy * OVERSHOOT)]);
  const scale = useTransform(progress, STEPS, [1, s1, 1 + (s1 - 1) * OVERSHOOT]);
  const opacity = useTransform(progress, [0, STEPS[1], STEPS[2] - 0.08], [1, 1, 0]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? 'auto' : 'none'));
  const t = heroCards[c.id];

  // Click: the picture plays its scene, then the caption says how it went for a moment.
  const artRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [said, setSaid] = useState('');
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const play = () => {
    const art = artRef.current, scene = scenes[c.id];
    if (!art || !scene) return;
    timers.current.forEach(clearTimeout);
    setSaid('');
    rewind(art);
    if (!reduce) {
      art.closest('.snap')?.animate({ scale: [1, 0.96, 1] }, { duration: 220 });
      scene.run(art);
    }
    const ms = reduce ? 0 : scene.ms;
    timers.current = [window.setTimeout(() => setSaid(scene.done), ms), window.setTimeout(() => setSaid(''), ms + 1800)];
  };

  const custom = heroVisuals[c.id];
  const art = custom ? (
    // hand-made visual: drawn at VISUAL_BASE width, rescaled to this card
    <div ref={artRef} className="snap-art absolute inset-0" style={{ '--u': `calc(var(--u0) * ${(c.w - 2 * pad) / VISUAL_BASE})` } as any}>
      {custom.children.map((n, i) => <MockNode key={i} node={n} />)}
    </div>
  ) : (
    <div ref={artRef} className="snap-art absolute inset-0">
      {c.visual.children.map((n, i) => <MockNode key={i} node={n} />)}
    </div>
  );
  const body = (
    <>
      <div className="relative overflow-hidden" style={{ height: u(c.visual.h), background: custom?.fill ?? c.visual.fill, borderRadius: u(c.visual.r) }}>
        {art}
      </div>
      {t && (
        <div className="flex flex-col" style={{ gap: u(2 * k), padding: `${u(9 * k)} ${u(5 * k)} ${u(4 * k)}` }}>
          <div className="flex justify-between font-mono text-muted" style={{ fontSize: u(9.5 * k) }}>
            <span>{t.company}</span>
            <span>{t.year}</span>
          </div>
          <div className="flex items-center justify-between font-medium leading-tight" style={{ fontSize: u(19 * k), letterSpacing: u(-0.5 * k) }}>
            {said || t.metric}
            {t.href && (
              <svg viewBox="0 0 24 24" className="snap-arrow" style={{ width: u(16 * k), height: u(16 * k) }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 7h10v10" /><path d="M7 17 17 7" />
              </svg>
            )}
          </div>
          {t.note && <div className="leading-tight text-muted" style={{ fontSize: u(11.5 * k) }}>{t.note}</div>}
        </div>
      )}
    </>
  );
  const cardClass = 'snap flex flex-col border border-line bg-surface';
  const cardStyle = { padding: u(pad), borderRadius: u(6 * k), '--rot': c.rot } as any;

  return (
    <motion.div
      className="snap-wrap absolute will-change-transform hover:z-20"
      style={{
        left: u(c.x), top: u(c.y), width: u(c.w),
        rotate: c.rot,
        pointerEvents: reduce ? 'auto' : pointerEvents,
        ...(reduce ? {} : { x, y, scale, opacity }),
      }}
    >
      {t?.href ? (
        // the layer is aria-hidden and GitHub is linked in the footer, so keep this out of the tab order
        <a href={t.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} onClick={play} className={cardClass} style={cardStyle}>{body}</a>
      ) : (
        <div onClick={play} className={`${cardClass} cursor-pointer select-none`} style={cardStyle}>{body}</div>
      )}
    </motion.div>
  );
}
