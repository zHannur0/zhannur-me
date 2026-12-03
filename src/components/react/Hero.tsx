import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { desktopTiles, mobileTiles, type Tile } from '../../data/tiles';
import { hero } from '../../data/site';

/*
 * Scroll states (from the Pencil frames):
 *   0.00  Start     – tiles in place, only "Software engineer."
 *   0.45  Scrolling – tiles drift outward ~25% and grow 1.35x, line 2 in grey
 *   0.80  Settled   – tiles gone, line 2 in full colour
 */
const STEPS = [0, 0.45, 0.8];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const line2Opacity = useTransform(scrollYProgress, [0.08, STEPS[1]], [0, 1]);
  const line2Mix = useTransform(scrollYProgress, [STEPS[1], STEPS[2]], ['0%', '100%']);
  // Line 1 starts vertically centred alone, then the two-line block re-centres.
  const blockY = useTransform(scrollYProgress, [0.08, STEPS[1]], ['0.5em', '0em']);

  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="Intro">
      <div className="sticky top-0 h-svh overflow-hidden">
        <TileLayer tiles={desktopTiles} frame={[1440, 900]} k={[0.25, 0.7]} scale={[1.35, 1.7]} progress={scrollYProgress} reduce={!!reduce} className="hidden md:block" />
        <TileLayer tiles={mobileTiles} frame={[390, 844]} k={[0.3, 0.8]} scale={[1.2, 1.5]} progress={scrollYProgress} reduce={!!reduce} className="md:hidden" />

        <div className="relative z-10 flex h-full items-center justify-center px-6">
          <motion.h1
            style={reduce ? undefined : { y: blockY }}
            className="text-center font-normal text-[42px] leading-[44px] tracking-[-1.6px] md:text-[clamp(56px,7.2vw,104px)] md:leading-[1.05] md:tracking-[-0.038em]"
          >
            <span className="block md:whitespace-nowrap">{hero.line1}</span>
            <motion.span
              className="mt-1.5 block md:mt-0 md:whitespace-nowrap"
              style={
                reduce
                  ? undefined
                  : ({
                      opacity: line2Opacity,
                      '--mix': line2Mix,
                      color: 'color-mix(in srgb, var(--fg) var(--mix), var(--muted))',
                    } as any)
              }
            >
              {hero.line2}
            </motion.span>
          </motion.h1>
        </div>
      </div>
    </section>
  );
}

type LayerProps = {
  tiles: Tile[];
  frame: [number, number];
  k: [number, number];
  scale: [number, number];
  progress: MotionValue<number>;
  reduce: boolean;
  className?: string;
};

function TileLayer({ tiles, frame, k, scale, progress, reduce, className }: LayerProps) {
  const [fw, fh] = frame;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className ?? ''}`}
      // --u = one design pixel, scaled so the frame fits the viewport
      style={{ '--u': `min(calc(100vw / ${fw}), calc(100svh / ${fh}))` } as any}
    >
      <div className="absolute left-1/2 top-1/2" style={{ width: `calc(${fw} * var(--u))`, height: `calc(${fh} * var(--u))`, transform: 'translate(-50%, -50%)' }}>
        {tiles.map((t) => (
          <TileView key={t.id} t={t} frame={frame} k={k} scale={scale} progress={progress} reduce={reduce} />
        ))}
      </div>
    </div>
  );
}

function TileView({ t, frame, k, scale, progress, reduce }: { t: Tile } & Omit<LayerProps, 'tiles' | 'className'>) {
  const [fw, fh] = frame;
  // Vector from frame centre to tile centre, in design px; tiles drift along it.
  const vx = t.x + t.w / 2 - fw / 2;
  const vy = t.y + t.h / 2 - fh / 2;
  const x = useTransform(progress, STEPS, ['0', `calc(${vx * k[0]} * var(--u))`, `calc(${vx * k[1]} * var(--u))`]);
  const y = useTransform(progress, STEPS, ['0', `calc(${vy * k[0]} * var(--u))`, `calc(${vy * k[1]} * var(--u))`]);
  const s = useTransform(progress, STEPS, [1, scale[0], scale[1]]);
  const opacity = useTransform(progress, [0, STEPS[1], STEPS[2] - 0.08], [1, 1, 0]);

  const px = (n: number) => `calc(${n} * var(--u))`;
  const pad = t.w < 170 ? 10 : 14;

  return (
    <motion.div
      className="absolute flex flex-col justify-between overflow-hidden"
      style={{
        left: px(t.x), top: px(t.y), width: px(t.w), height: px(t.h), padding: px(pad),
        background: t.bg, color: t.fg,
        ...(reduce ? {} : { x, y, scale: s, opacity }),
      }}
    >
      <div className="whitespace-nowrap font-mono" style={{ fontSize: px(t.code ? 10 : pad === 10 ? 8 : 9.5), letterSpacing: t.code ? 0 : '0.05em', opacity: t.code ? 1 : 0.7, color: t.code ? '#9BE89B88' : undefined }}>
        {t.label}
      </div>
      {t.code ? (
        <div className="flex flex-col font-mono" style={{ fontSize: px(t.size), gap: px(4) }}>
          {t.code.map((l, i) => (
            <span key={i} className="whitespace-pre" style={{ color: i === 0 ? '#9BE89B' : undefined }}>{l}</span>
          ))}
        </div>
      ) : (
        <div className="flex flex-col" style={{ gap: px(2) }}>
          <div className="whitespace-nowrap font-medium leading-none tracking-[-0.03em]" style={{ fontSize: px(t.size) }}>{t.big}</div>
          <div className="leading-tight opacity-80" style={{ fontSize: px(pad === 10 ? 9 : 11) }}>{t.sub}</div>
        </div>
      )}
    </motion.div>
  );
}
