// Origin: Aceternity UI "3d-card" (src/components/ui/3d-card.tsx), copied and restyled for folio.
// Same mechanism (the container rotates by the pointer's offset from its centre / divisor under a 1000 px perspective; CardItems
// lift on translateZ while the pointer is inside), with the demo's Tailwind look removed. The 200 ms CSS transitions are replaced
// by a rAF-smoothed rotation and a --lift variable (0..1) on page time, so the tilt is a pure function of the pointer path.
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

const MouseEnterContext = createContext<[boolean, React.Dispatch<React.SetStateAction<boolean>>] | undefined>(undefined);

export const CardContainer = ({ children, className, style, divisor = 25 }: { children?: React.ReactNode; className?: string; style?: React.CSSProperties; divisor?: number }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseEntered, setIsMouseEntered] = useState(false);
  const target = useRef({ rx: 0, ry: 0, lift: 0, gx: 50, gy: 50 });
  useEffect(() => {
    const cur = { rx: 0, ry: 0, lift: 0 };
    let id = 0, last = performance.now();
    const tick = () => {
      const now = performance.now(), dt = Math.min(100, now - last); last = now;
      const k = 1 - Math.exp(-dt / 85), tg = target.current;
      cur.rx += (tg.rx - cur.rx) * k; cur.ry += (tg.ry - cur.ry) * k; cur.lift += (tg.lift - cur.lift) * k;
      const el = containerRef.current;
      if (el) {
        el.style.transform = `rotateY(${cur.ry.toFixed(3)}deg) rotateX(${cur.rx.toFixed(3)}deg)`;
        el.style.setProperty('--lift', cur.lift.toFixed(4));
        el.style.setProperty('--gx', `${tg.gx}%`); el.style.setProperty('--gy', `${tg.gy}%`);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current; if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    target.current.ry = (e.clientX - left - width / 2) / divisor;
    target.current.rx = -(e.clientY - top - height / 2) / divisor;
    target.current.gx = ((e.clientX - left) / width) * 100; target.current.gy = ((e.clientY - top) / height) * 100;
  };
  const enter = () => { setIsMouseEntered(true); target.current.lift = 1; };
  const leave = () => { setIsMouseEntered(false); Object.assign(target.current, { rx: 0, ry: 0, lift: 0 }); };
  return (
    <MouseEnterContext.Provider value={[isMouseEntered, setIsMouseEntered]}>
      <div className={className} style={{ perspective: '1000px', ...style }}>
        <div ref={containerRef} onMouseEnter={enter} onMouseMove={handleMouseMove} onMouseLeave={leave}
          style={{ position: 'relative', transformStyle: 'preserve-3d', ['--lift' as string]: 0 }}>
          {children}
          <div aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: 22, pointerEvents: 'none', opacity: 'var(--lift)', transform: 'translateZ(1px)',
            background: 'radial-gradient(560px circle at var(--gx, 50%) var(--gy, 50%), rgba(242,237,228,0.075), transparent 62%)' }} />
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
};

export const CardBody = ({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) => (
  <div className={className} style={{ transformStyle: 'preserve-3d', ...style }}>{children}</div>
);

export const CardItem = ({ as: Tag = 'div', children, className, style, translateX = 0, translateY = 0, translateZ = 0, rotateX = 0, rotateY = 0, rotateZ = 0, ...rest }: {
  as?: React.ElementType; children: React.ReactNode; className?: string; style?: React.CSSProperties;
  translateX?: number; translateY?: number; translateZ?: number; rotateX?: number; rotateY?: number; rotateZ?: number; [key: string]: unknown;
}) => {
  useMouseEnter();   // must sit inside a CardContainer
  const l = (v: number, u: string) => `calc(var(--lift) * ${v}${u})`;
  const transform = `translateX(${l(translateX, 'px')}) translateY(${l(translateY, 'px')}) translateZ(${l(translateZ, 'px')}) rotateX(${l(rotateX, 'deg')}) rotateY(${l(rotateY, 'deg')}) rotateZ(${l(rotateZ, 'deg')})`;
  return <Tag className={className} style={{ transform, transformStyle: 'preserve-3d', ...style }} {...rest}>{children}</Tag>;
};

export const useMouseEnter = () => {
  const context = useContext(MouseEnterContext);
  if (context === undefined) throw new Error('useMouseEnter must be used within a MouseEnterProvider');
  return context;
};
