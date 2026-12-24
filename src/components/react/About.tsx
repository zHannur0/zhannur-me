import { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
import { story, companies } from '../../data/site';

const GREY_BAND = 5; // how many words sit in the grey "being read" band ahead of the white ones

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const lines = useMemo(() => {
    let i = 0;
    return story.map((line) => line.split(' ').map((w) => ({ w, i: i++ })));
  }, []);
  const total = lines.flat().length;
  // Reading head runs from 0 to total + band, so the last words reach full colour.
  const head = useTransform(scrollYProgress, [0.05, 0.9], [0, total + GREY_BAND]);

  return (
    <section ref={ref} id="about" className="relative h-[250vh]" aria-label="About">
      <div className="sticky top-0 flex h-svh flex-col gap-14 overflow-hidden px-6 pt-[88px] md:gap-[clamp(48px,6.25vw,90px)] md:px-[clamp(24px,5.5vw,80px)] md:pt-[clamp(88px,7.6vw,110px)]">
        <p className="text-[28px] leading-[32px] tracking-[-0.9px] md:text-[clamp(36px,4.6vw,66px)] md:leading-[1.12] md:tracking-[-0.036em]">
          {lines.map((words, li) => (
            <span key={li} className="md:block">
              {words.map(({ w, i }) => (
                <Word key={i} text={w} index={i} head={head} reduce={!!reduce} />
              ))}
            </span>
          ))}
        </p>

        <div className="flex flex-col gap-4 md:gap-[22px]">
          <div className="font-mono text-[10px] uppercase tracking-[1px] text-muted md:text-[11px]">Where I’ve shipped</div>
          <div className="relative -mx-6 overflow-hidden md:-mx-[clamp(24px,5.5vw,80px)]">
            <div className="animate-marquee flex w-max">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-9 pl-6 pr-3 md:gap-16 md:pl-[clamp(24px,5.5vw,80px)] md:pr-0">
                  {companies.map((c) => (
                    <li key={c.name} className="whitespace-nowrap text-[18px] tracking-[-0.4px] text-muted md:text-[26px] md:tracking-[-0.6px]" style={{ fontWeight: c.weight }}>
                      {c.name}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({ text, index, head, reduce }: { text: string; index: number; head: MotionValue<number>; reduce: boolean }) {
  // a: dim -> grey, b: grey -> full colour
  const a = useTransform(head, [index, index + 1], ['0%', '100%']);
  const b = useTransform(head, [index + GREY_BAND, index + GREY_BAND + 1], ['0%', '100%']);
  return (
    <>
      <motion.span
        style={
          reduce
            ? undefined
            : ({
                '--a': a,
                '--b': b,
                color: 'color-mix(in srgb, var(--fg) var(--b), color-mix(in srgb, var(--muted) var(--a), var(--dim)))',
              } as any)
        }
      >
        {text}
      </motion.span>{' '}
    </>
  );
}
