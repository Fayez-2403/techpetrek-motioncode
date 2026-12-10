// Folio I plate: the arcade at Sisodia Rani ka Bagh, split in code (scripts/assets/haveli_plates.py) into the painted
// arcade and the garden behind it. On tour:start the arcade settles back from 1.16x while the garden settles more slowly;
// after that both layers answer the pointer (arcade more, garden less, opposite ways) and the scroll (arcade lifts,
// garden sinks), so the openings shift like a real step back. The motion is eased per frame from the pointer and
// scroll position only, so it is the same under the capture clock.
import { useEffect, useRef } from 'react';

export default function ArchPlate({ onReady }: { onReady: () => void }) {
  const plate = useRef<HTMLDivElement>(null), bg = useRef<HTMLDivElement>(null), fg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true, raf = 0;
    const ims = [...plate.current!.querySelectorAll('img')];
    Promise.all(ims.map((im) => im.decode())).then(() => { if (alive) onReady(); });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tx = 0, ty = 0, cx = 0, cy = 0;          // pointer target / eased, -1..1 over the plate
    const onMove = (e: PointerEvent) => {
      const r = plate.current!.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    window.addEventListener('pointermove', onMove);
    const tick = () => {
      if (!alive) return;
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      const s = Math.min(window.scrollY, innerHeight);
      if (!reduce) {
        fg.current!.style.transform = `translate3d(${(-cx * 18).toFixed(2)}px, ${(-cy * 10 - s * 0.045).toFixed(2)}px, 0)`;
        bg.current!.style.transform = `translate3d(${(cx * 7).toFixed(2)}px, ${(cy * 4 + s * 0.05).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, [onReady]);
  return (
    <>
      <div className="hv-plate" ref={plate}>
        <div className="hv-par" ref={bg}><img className="hv-layer hv-bg" src="/haveli/plates/arch_bg.webp" alt="" decoding="async" /></div>
        <div className="hv-par" ref={fg}>
          <img className="hv-layer hv-fg" src="/haveli/plates/arch_fg.webp" decoding="async"
            alt="Three cusped arches of a painted arcade, with a long water channel running through the garden beyond." />
        </div>
      </div>
      <div className="hv-frame" aria-hidden="true">
        {/* a single translucent sepia rule, and a lighter partial stroke offset from it */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <rect x="1.2" y="1.2" width="97.6" height="97.6" fill="none" stroke="rgba(44,36,27,.34)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M0 62 V0 H58" fill="none" stroke="rgba(168,132,63,.55)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M100 30 V100 H66" fill="none" stroke="rgba(168,132,63,.4)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </>
  );
}

// a cusped (multifoil) arch in objectBoundingBox units: straight jambs up to the springing line, then a slightly pointed
// arch whose edge is broken into round lobes with sharp cusps between them
export function archPath(lobes = 9, spring = 0.36, depth = 0.034) {
  const N = 360, base: [number, number][] = [];
  for (let i = 0; i <= N; i++) {                 // base curve from (0, spring) over the apex (0.5, 0) to (1, spring)
    const t = i / N, u = Math.abs(2 * t - 1);
    const h = Math.pow(1 - Math.pow(u, 1.75), 0.6);
    base.push([t, spring * (1 - h)]);
  }
  const len = [0];
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(base[i][0] - base[i - 1][0], (base[i][1] - base[i - 1][1]) * 1.25));
  const L = len[N], pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const a = base[Math.max(0, i - 1)], b = base[Math.min(N, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];   // normal into the opening (downwards)
    const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const q = (len[i] / L) * lobes, f = q - Math.floor(q);
    const off = depth * (1 - Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)));
    pts.push(`${(base[i][0] + nx * off).toFixed(4)} ${(base[i][1] + ny * off * 1.25).toFixed(4)}`);
  }
  return `M0 1 L${pts.join(' L')} L1 1 Z`;
}
