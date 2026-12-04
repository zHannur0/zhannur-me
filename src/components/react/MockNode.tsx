// React twin of MockNode.astro: renders one node of a Pencil mock-up.
// Sizes are design px multiplied by --u (one design pixel, set by the parent).
import type { CSSProperties } from 'react';

export type Node = {
  t: 'frame' | 'rectangle' | 'text' | 'icon';
  x?: number; y?: number; w?: number; h?: number;
  fill?: string; r?: number; stroke?: string; sw?: number; opacity?: number;
  text?: string; size?: number; font?: 'mono' | 'sans';
  icon?: string; gap?: number; pad?: [number, number]; blur?: number;
  auto?: boolean; center?: boolean; children?: Node[];
};

export const u = (v: number) => `calc(${v} * var(--u))`;
const px = (v?: number) => (v === undefined ? undefined : u(v));

export default function MockNode({ node: n, inFlow = false }: { node: Node; inFlow?: boolean }) {
  const base: CSSProperties = {
    ...(inFlow ? {} : { position: 'absolute', left: px(n.x ?? 0), top: px(n.y ?? 0) }),
    width: px(n.w), height: px(n.h), borderRadius: px(n.r), opacity: n.opacity,
  };

  if (n.t === 'rectangle') return <div style={{ ...base, background: n.fill }} />;

  if (n.t === 'text')
    return (
      <div className={`whitespace-nowrap leading-none ${n.font === 'mono' ? 'font-mono' : 'font-sans'}`} style={{ ...base, color: n.fill, fontSize: px(n.size) }}>
        {n.text}
      </div>
    );

  if (n.t === 'icon')
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={n.fill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={base}>
        {n.icon === 'check' && <path d="M20 6 9 17l-5-5" />}
        {n.icon === 'play' && <path d="M6 3v18l15-9z" fill={n.fill} />}
        {n.icon === 'lock' && (<><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>)}
        {n.icon === 'sparkles' && (<><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><path d="M20 3v4" /><path d="M22 5h-4" /><path d="M4 17v2" /><path d="M5 18H3" /></>)}
      </svg>
    );

  return (
    <div
      className={`${n.center ? 'flex items-center justify-center' : n.auto ? 'flex items-center' : ''} overflow-hidden`}
      style={{
        ...base,
        background: n.fill,
        border: n.stroke ? `${n.sw ?? 1}px solid ${n.stroke}` : undefined,
        gap: px(n.gap),
        padding: n.pad ? `${u(n.pad[0])} ${u(n.pad[1])}` : undefined,
        filter: n.blur ? `blur(calc(${n.blur / 2} * var(--u)))` : undefined,
      }}
    >
      {n.children?.map((c, i) => <MockNode key={i} node={c} inFlow={n.auto || n.center} />)}
    </div>
  );
}
