// Origin: Magic UI "flickering-grid" (src/components/ui/flickering-grid.tsx, MIT), copied and restyled for relay.
// Same mechanism (a canvas of squareSize squares on a gridGap pitch; each frame every square re-rolls its opacity with
// probability flickerChance * dt, up to maxOpacity). Changed: a seeded rng instead of Math.random, the clock is page time
// (performance.now in rAF, so the capture's virtual clock drives it), flicker starts when `active`, offscreen frames are
// skipped by a bounding-box check instead of an IntersectionObserver, and an optional radial fade shapes the field.
import { useEffect, useRef } from 'react';
import { mulberry32 } from '../lib';

interface FlickeringGridProps { squareSize?: number; gridGap?: number; flickerChance?: number; color?: string; maxOpacity?: number; active?: boolean; seed?: number; fade?: 'left' | 'right' | 'none'; style?: React.CSSProperties }

export const FlickeringGrid: React.FC<FlickeringGridProps> = ({ squareSize = 4, gridGap = 6, flickerChance = 0.3, color = 'rgb(0,0,0)', maxOpacity = 0.3, active = true, seed = 7, fade = 'none', style }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null), boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current!, box = boxRef.current!, ctx = canvas.getContext('2d')!;
    const rgb = (() => { const c = document.createElement('canvas').getContext('2d')!; c.fillStyle = color; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; return `${r},${g},${b}`; })();
    const rng = mulberry32(seed);
    let cols = 0, rows = 0, squares = new Float32Array(0), weight = new Float32Array(0), dpr = 1, W = 0, H = 0;
    const setup = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      cols = Math.ceil(W / (squareSize + gridGap)); rows = Math.ceil(H / (squareSize + gridGap));
      squares = new Float32Array(cols * rows); weight = new Float32Array(cols * rows);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const k = i * rows + j; squares[k] = rng() * maxOpacity;
        const x = i / Math.max(1, cols - 1);
        weight[k] = fade === 'right' ? Math.pow(x, 1.6) : fade === 'left' ? Math.pow(1 - x, 1.6) : 1;
      }
    };
    setup();
    const ro = new ResizeObserver(setup); ro.observe(box);
    let raf = 0, last = performance.now();
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const s = squareSize * dpr, p = (squareSize + gridGap) * dpr;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const k = i * rows + j, o = squares[k] * weight[k]; if (o < 0.004) continue;
        ctx.fillStyle = `rgba(${rgb},${o.toFixed(3)})`; ctx.fillRect(i * p, j * p, s, s);
      }
    };
    draw();
    const tick = () => {
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      const r = box.getBoundingClientRect();
      if (active && r.bottom > 0 && r.top < innerHeight) {
        for (let k = 0; k < squares.length; k++) if (rng() < flickerChance * dt) squares[k] = rng() * maxOpacity;
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [squareSize, gridGap, flickerChance, color, maxOpacity, active, seed, fade]);
  return <div ref={boxRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', ...style }}><canvas ref={canvasRef} /></div>;
};
