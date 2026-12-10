// The kettle plate: a colour photograph with its registered ink proof under a wet-ink pointer mask
// (MengTo/Skills `reveal-ink-on-hover`). One frame owns layout; both impressions share the same box and fit.
// A low-res wetness field is stamped at the eased pointer (coordinates from the visible plate rect, recomputed every
// frame so scrolling under a still pointer works), soaks outward a little, and recedes when the pointer leaves.
// The mask edge is broken by a fixed fbm "paper fibre" field, and a faint tide line rims the wet edge.
import { useEffect, useRef } from 'react';

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const CELL = 3;   // CSS px per wetness cell

export default function InkHover({ color, ink, alt, all, onReady }: { color: string; ink: string; alt: string; all: boolean; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), cvs = useRef<HTMLCanvasElement>(null), cImg = useRef<HTMLImageElement>(null);
  const allRef = useRef(false);
  allRef.current = all;
  useEffect(() => {
    let alive = true, raf = 0;
    const cv = cvs.current!, ctx = cv.getContext('2d')!;
    const inkIm = new Image(); inkIm.src = ink;
    let gw = 0, gh = 0, wet = new Float32Array(0), tmp = new Float32Array(0), fib = new Float32Array(0);
    const mask = document.createElement('canvas'), mctx = mask.getContext('2d')!;
    const rim = document.createElement('canvas'), rctx = rim.getContext('2d')!;
    let mData: ImageData, rData: ImageData;
    const pointer = { x: -1, y: -1, in: false };   // client coords, from the real mouse
    const brush = { x: 0, y: 0, ok: false, px: 0, py: 0 };
    let level = 0;   // keyboard "show ink proof": 0..1

    const build = () => {
      const r = box.current!.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      gw = Math.ceil(r.width / CELL); gh = Math.ceil(r.height / CELL);
      wet = new Float32Array(gw * gh); tmp = new Float32Array(gw * gh); fib = new Float32Array(gw * gh);
      const rnd = mulberry32(0x5eed42);
      const octave = (cells: number, amp: number) => {   // fixed-seed value noise, bilinear
        const nx = Math.ceil(gw / cells) + 2, ny = Math.ceil(gh / cells) + 2, g = new Float32Array(nx * ny).map(() => rnd());
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
          const fx = x / cells, fy = y / cells, ix = fx | 0, iy = fy | 0, ux = fx - ix, uy = fy - iy;
          const a = g[iy * nx + ix], b = g[iy * nx + ix + 1], c = g[(iy + 1) * nx + ix], e = g[(iy + 1) * nx + ix + 1];
          fib[y * gw + x] += amp * ((a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + e * ux) * uy);
        }
      };
      octave(22, 0.45); octave(8, 0.33); octave(3, 0.22);
      mask.width = rim.width = gw; mask.height = rim.height = gh;
      mData = mctx.createImageData(gw, gh); rData = rctx.createImageData(gw, gh);
      for (let i = 0; i < gw * gh; i++) { rData.data[i * 4] = 25; rData.data[i * 4 + 1] = 23; rData.data[i * 4 + 2] = 20; }
    };
    const stamp = (cx: number, cy: number, rad: number, amt: number) => {
      const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(gw - 1, Math.ceil(cx + rad));
      const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(gh - 1, Math.ceil(cy + rad));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy) / rad; if (d >= 1) continue;
        const i = y * gw + x, f = (1 - d * d) * (1 - d * d);
        wet[i] = Math.min(1.25, wet[i] + amt * f * (0.7 + 0.6 * fib[i]));
      }
    };
    let frameNo = 0;
    const tick = () => {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      if (!gw) return;
      const r = box.current!.getBoundingClientRect();
      const inside = pointer.in && pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
      if (inside) {
        const tx = (pointer.x - r.left) / CELL, ty = (pointer.y - r.top) / CELL;
        if (!brush.ok) { brush.x = tx; brush.y = ty; brush.ok = true; brush.px = tx; brush.py = ty; }
        brush.x += (tx - brush.x) * 0.24; brush.y += (ty - brush.y) * 0.24;
        const steps = Math.max(1, Math.ceil(Math.hypot(brush.x - brush.px, brush.y - brush.py) / 3));
        for (let s = 1; s <= steps; s++) stamp(brush.px + (brush.x - brush.px) * s / steps, brush.py + (brush.y - brush.py) * s / steps, 31, 0.2 / Math.sqrt(steps));
        brush.px = brush.x; brush.py = brush.y;
      } else brush.ok = false;
      // soak outward a little (one diffusion pass every other frame), and recede slowly
      frameNo++;
      if (frameNo % 2 === 0) {
        for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
          const i = y * gw + x;
          tmp[i] = wet[i] * 0.6 + (wet[i - 1] + wet[i + 1] + wet[i - gw] + wet[i + gw]) * 0.1;
        }
        const s = wet; wet = tmp; tmp = s;
      }
      const decay = inside ? 0.986 : 0.962;
      level += ((allRef.current ? 1 : 0) - level) * 0.12;
      const md = mData.data, rd = rData.data;
      let any = level > 0.002;
      for (let i = 0; i < gw * gh; i++) {
        wet[i] *= decay;
        const w = Math.max(wet[i], level * 1.1) + (fib[i] - 0.5) * 0.42;
        const m = Math.min(1, Math.max(0, (w - 0.34) / 0.12));
        md[i * 4 + 3] = m * 255;
        rd[i * 4 + 3] = m * (1 - m) * 4 * 70 * (1 - level);
        if (m > 0) any = true;
      }
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!any) return;
      mctx.putImageData(mData, 0, 0); rctx.putImageData(rData, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(mask, 0, 0, gw * CELL * (cv.width / r.width), gh * CELL * (cv.height / r.height));
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(inkIm, 0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.9;
      ctx.drawImage(rim, 0, 0, gw * CELL * (cv.width / r.width), gh * CELL * (cv.height / r.height));
      ctx.globalAlpha = 1;
    };
    const onMove = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.in = true; };
    const onLeave = () => { pointer.in = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    const onResize = () => build();
    window.addEventListener('resize', onResize);
    Promise.all([inkIm.decode(), cImg.current!.decode()]).then(() => {
      if (!alive) return;
      build(); onReady(); raf = requestAnimationFrame(tick);
    });
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onMove); document.removeEventListener('pointerleave', onLeave); window.removeEventListener('resize', onResize); };
  }, [ink, onReady]);
  return (
    <div className="gn-plate" ref={box}>
      <img ref={cImg} src={color} alt={alt} draggable={false} />
      <canvas ref={cvs} aria-hidden="true" />
    </div>
  );
}
