// Origin: Magic UI "animated-beam" (src/components/ui/animated-beam.tsx, MIT), copied and restyled for relay.
// Same geometry (a quadratic path between the centres of two refs inside a container, control point at startY - curvature)
// and the same comet: a userSpace linearGradient (clear -> colour, held to 32.5 %, -> clear) slid along the beam with an
// expo-out ease. Changed: the gradient runs along the beam's own start->end vector (so left-going and diagonal beams light
// correctly), it fires at given tour times (one pulse per recorded step) instead of looping on mount, `shape="s"` draws a
// cubic with level ends (node-graph style) instead of the quadratic, and a path that has carried a call stays dotted orange.
import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { tourTime } from '../lib';

export interface AnimatedBeamProps {
  containerRef: RefObject<HTMLElement | null>; fromRef: RefObject<HTMLElement | null>; toRef: RefObject<HTMLElement | null>;
  fires: number[];             // tour seconds at which a pulse leaves `from`
  curvature?: number; duration?: number; pathColor?: string; pathWidth?: number; pathOpacity?: number; color?: string;
  startXOffset?: number; startYOffset?: number; endXOffset?: number; endYOffset?: number; shape?: 'quad' | 's'; keepLit?: boolean;
}

// cubic-bezier(0.16, 1, 0.3, 1), the original's easeOutExpo, solved for y(x)
function bez(x: number) {
  const p1x = 0.16, p1y = 1, p2x = 0.3, p2y = 1;
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx, cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 8; i++) { const fx = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(d) < 1e-6) break; t -= fx / d; }
  t = Math.min(1, Math.max(0, t));
  return ((ay * t + by) * t + cy) * t;
}

export const AnimatedBeam: React.FC<AnimatedBeamProps> = ({
  containerRef, fromRef, toRef, fires, curvature = 0, duration = 0.75, pathColor = 'var(--ink)', pathWidth = 2, pathOpacity = 0.14, color = '#ff4f00',
  startXOffset = 0, startYOffset = 0, endXOffset = 0, endYOffset = 0, shape = 'quad', keepLit = false,
}) => {
  const id = useId().replace(/:/g, '');
  const [pathD, setPathD] = useState('');
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const geo = useRef({ sx: 0, sy: 0, ex: 0, ey: 0 });
  const grad = useRef<SVGLinearGradientElement>(null), lit = useRef<SVGPathElement>(null), base = useRef<SVGPathElement>(null);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current || !fromRef.current || !toRef.current) return;
      const c = containerRef.current.getBoundingClientRect(), a = fromRef.current.getBoundingClientRect(), b = toRef.current.getBoundingClientRect();
      // rects are visual px; the svg lives in the container's own px (they differ under CSS zoom or a scale transform)
      const k = c.width / (containerRef.current.offsetWidth || c.width) || 1;
      setDims({ width: c.width / k, height: c.height / k });
      const sx = (a.left - c.left + a.width / 2) / k + startXOffset, sy = (a.top - c.top + a.height / 2) / k + startYOffset;
      const ex = (b.left - c.left + b.width / 2) / k + endXOffset, ey = (b.top - c.top + b.height / 2) / k + endYOffset;
      geo.current = { sx, sy, ex, ey };
      const mx = (sx + ex) / 2;
      setPathD(shape === 's' ? `M ${sx},${sy} C ${mx},${sy} ${mx},${ey} ${ex},${ey}` : `M ${sx},${sy} Q ${mx},${sy - curvature} ${ex},${ey}`);
    };
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    update();
    return () => ro.disconnect();
  }, [containerRef, fromRef, toRef, curvature, startXOffset, startYOffset, endXOffset, endYOffset, shape]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const t = tourTime(), g = grad.current, { sx, sy, ex, ey } = geo.current;
      let u = -1;
      let used = false;
      for (const f of fires) { if (t >= f && t < f + duration) u = (t - f) / duration; if (t >= f + duration * 0.55) used = true; }
      if (keepLit && base.current) {
        base.current.setAttribute('stroke', used ? color : pathColor);
        base.current.setAttribute('stroke-opacity', String(used ? 0.62 : pathOpacity));
      }
      if (g && lit.current) {
        if (u < 0) lit.current.style.opacity = '0';
        else {
          const e = bez(u), dx = ex - sx, dy = ey - sy;
          // the original slides x1 10%->110% and x2 0%->100%: head leads the tail by a tenth of the run, over-travelling the ends
          const hx = sx + dx * (-0.1 + 1.25 * e), hy = sy + dy * (-0.1 + 1.25 * e), L = 0.3;
          g.setAttribute('x1', String(hx)); g.setAttribute('y1', String(hy));
          g.setAttribute('x2', String(hx - dx * L)); g.setAttribute('y2', String(hy - dy * L));
          lit.current.style.opacity = '1';
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fires, duration, keepLit, color, pathColor, pathOpacity]);

  return (
    <svg fill="none" width={dims.width} height={dims.height} viewBox={`0 0 ${dims.width} ${dims.height}`} xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 1 }} aria-hidden>
      <path ref={base} d={pathD} stroke={pathColor} strokeWidth={pathWidth} strokeOpacity={pathOpacity} strokeLinecap="round" strokeDasharray="1 7" />
      <path ref={lit} d={pathD} strokeWidth={pathWidth + 1.5} stroke={`url(#b${id})`} strokeLinecap="round" style={{ opacity: 0 }} />
      <defs>
        <linearGradient ref={grad} id={`b${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="0">
          <stop stopColor={color} stopOpacity="0" />
          <stop stopColor={color} />
          <stop offset="32.5%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
};
