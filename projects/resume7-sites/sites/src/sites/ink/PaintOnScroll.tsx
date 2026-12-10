// The boats drawing paints itself in wet ink the first time it scrolls into view (MengTo/Skills `paint-ink-on-scroll`).
// Each inked pixel gets an arrival step on a 255-step clock from a subject-specific brush path (hulls left to right,
// then the masts and ropes spreading sideways, the pigeon last), with low-frequency drift, two directional bristle
// waves and fixed-seed noise. Dense contours lead faint marks; each mark eases in, overshoots wet, then dries back to
// its original alpha by step 39. Only alpha is written. When the clock ends the source PNG is restored.
import { useEffect, useRef, useState } from 'react';

const INK: [number, number, number] = [25, 23, 20];
const DURATION = 2.6;             // seconds for the full 255-step clock

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// brush path in normalised top-left coordinates
const PATH: [number, number][] = [[-0.02, 0.66], [0.22, 0.60], [0.46, 0.62], [0.72, 0.70], [1.02, 0.74]];

export default function PaintOnScroll({ src, alt, onReady }: { src: string; alt: string; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), cvs = useRef<HTMLCanvasElement>(null), img = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let alive = true, raf = 0, started = -1, lastStep = -1;
    const cv = cvs.current!, ctx = cv.getContext('2d', { willReadFrequently: true })!;
    let idx: Uint32Array, orig: Uint8Array, arrive: Uint16Array, frame: ImageData;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const im = img.current!;
    im.decode().then(() => {
      if (!alive) return;
      const W = im.naturalWidth, H = im.naturalHeight;
      cv.width = W; cv.height = H;
      ctx.drawImage(im, 0, 0);
      const data = ctx.getImageData(0, 0, W, H).data;
      ctx.clearRect(0, 0, W, H);
      // --- timing field, computed once
      const rnd = mulberry32(0x6a7e14);
      const n = 64, grid = new Float32Array((n + 1) * (n + 1)).map(() => rnd());
      const low = (x: number, y: number) => {      // bilinear value noise, ~1/64 of the drawing per cell
        const gx = x * n, gy = y * n, ix = Math.min(n - 1, gx | 0), iy = Math.min(n - 1, gy | 0), fx = gx - ix, fy = gy - iy;
        const a = grid[iy * (n + 1) + ix], b = grid[iy * (n + 1) + ix + 1], c = grid[(iy + 1) * (n + 1) + ix], d = grid[(iy + 1) * (n + 1) + ix + 1];
        return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
      };
      const seg = PATH.slice(1).map((p, i) => { const a = PATH[i]; const dx = p[0] - a[0], dy = p[1] - a[1]; return { a, dx, dy, len: Math.hypot(dx, dy) }; });
      const total = seg.reduce((s, q) => s + q.len, 0);
      const list: number[] = [], al: number[] = [], ar: number[] = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 4, alpha = data[k + 3];
        if (alpha < 3) continue;
        const u = x / W, v = y / H;
        let best = 1e9, along = 0, acc = 0;
        for (const q of seg) {   // nearest point on the path: distance along it is time, distance across it is spread
          const t = Math.max(0, Math.min(1, ((u - q.a[0]) * q.dx + (v - q.a[1]) * q.dy) / (q.len * q.len)));
          const px = q.a[0] + q.dx * t, py = q.a[1] + q.dy * t, d = Math.hypot(u - px, (v - py) * (H / W));
          if (d < best) { best = d; along = (acc + t * q.len) / total; }
          acc += q.len;
        }
        const drift = (low(u, v) - 0.5) * 0.10;
        const bristle = 0.035 * Math.sin(v * 210 + Math.sin(u * 9) * 2.4) + 0.025 * Math.sin((u * 0.7 + v) * 330);
        const grain = (rnd() - 0.5) * 0.03;
        list.push(k); al.push(alpha); ar.push(along * 0.6 + best * 0.95 + drift + bristle + grain);
      }
      // normalise the field so the brush uses the whole clock (2..192), then let dense contours lead faint marks
      const sorted = Float32Array.from(ar).sort(), lo = sorted[Math.floor(sorted.length * 0.01)], hi = sorted[Math.floor(sorted.length * 0.985)];
      for (let i = 0; i < ar.length; i++) {
        const f = Math.max(0, Math.min(1, (ar[i] - lo) / (hi - lo)));
        ar[i] = 2 + Math.round(f * 190) + Math.round(24 * Math.exp(-0.024 * al[i]));
      }
      idx = Uint32Array.from(list); orig = Uint8Array.from(al); arrive = Uint16Array.from(ar);
      frame = ctx.createImageData(W, H);
      const fd = frame.data;
      for (let i = 0; i < idx.length; i++) { const k = idx[i]; fd[k] = INK[0]; fd[k + 1] = INK[1]; fd[k + 2] = INK[2]; fd[k + 3] = 0; }
      ctx.putImageData(frame, 0, 0);
      if (reduce) { setDone(true); }
      onReady();
      raf = requestAnimationFrame(tick);
    });
    const cover = (s: number) => {   // wet-to-dry: ease up over 9 steps, overshoot, settle to the original by step 39
      if (s <= 0) return 0;
      if (s < 9) { const e = s / 9; return 1.22 * (1 - (1 - e) * (1 - e)); }
      if (s < 39) { const e = (s - 9) / 30; return 1.22 - 0.22 * (e * e * (3 - 2 * e)); }
      return 1;
    };
    const tick = (now: number) => {
      if (!alive) return;
      if (started < 0) {
        const r = box.current!.getBoundingClientRect(), vh = innerHeight;
        if (r.top < vh - Math.min(0.18 * vh, 168) && r.bottom > 0) started = now;
      }
      if (started >= 0) {
        const step = Math.min(255 + 40, Math.floor(((now - started) / 1000 / DURATION) * 255));
        if (step !== lastStep) {
          lastStep = step;
          const fd = frame.data;
          for (let i = 0; i < idx.length; i++) fd[idx[i] + 3] = Math.min(255, Math.round(orig[i] * cover(step - arrive[i])));
          ctx.putImageData(frame, 0, 0);
        }
        if (step >= 255 + 40) { setDone(true); return; }   // dry: hand back to the source image
      }
      raf = requestAnimationFrame(tick);
    };
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [onReady]);
  return (
    <div className="gn-boats ink-drawing" ref={box}>
      <img ref={img} src={src} alt={alt} style={{ opacity: done ? 1 : 0 }} />
      <canvas ref={cvs} aria-hidden="true" style={{ opacity: done ? 0 : 1 }} />
    </div>
  );
}
