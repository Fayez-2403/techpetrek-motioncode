// Origin: Aceternity UI "lens" (src/components/ui/lens.tsx), copied and restyled for folio.
// Same mechanism (a radial-mask window over a scaled copy of the children, opening with motion 0.58 -> 1), plus:
// a lime ring with its zoom readout so the lens reads in a reel, and pointer coordinates taken in the lens's own local
// space (offsetX/Y on a transparent overlay), so the window stays under the cursor inside a tilted 3D card.
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface LensProps { children: React.ReactNode; zoomFactor?: number; lensSize?: number; background?: string; className?: string }

export const Lens: React.FC<LensProps> = ({ children, zoomFactor = 2.2, lensSize = 180, background = 'var(--bg2)', className }) => {
  const [hovering, setHovering] = useState(false);
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const r = lensSize / 2;
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => setPos({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY });
  const mask = `radial-gradient(circle ${r}px at ${pos.x}px ${pos.y}px, black 100%, transparent 100%)`;
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', borderRadius: 12, zIndex: 20 }}>
      {children}
      <AnimatePresence>
        {hovering && (
          <motion.div key="lens" initial={{ opacity: 0, scale: 0.58 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ position: 'absolute', inset: 0, overflow: 'hidden', maskImage: mask, WebkitMaskImage: mask, transformOrigin: `${pos.x}px ${pos.y}px`, zIndex: 50, pointerEvents: 'none' }}>
            <div aria-hidden style={{ position: 'absolute', inset: 0, background, transform: `scale(${zoomFactor})`, transformOrigin: `${pos.x}px ${pos.y}px` }}>{children}</div>
          </motion.div>
        )}
        {hovering && (
          <motion.div key="ring" aria-hidden initial={{ opacity: 0, scale: 0.58 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ position: 'absolute', left: pos.x - r, top: pos.y - r, width: lensSize, height: lensSize, borderRadius: '50%', zIndex: 51, pointerEvents: 'none',
              boxShadow: '0 0 0 1.5px var(--live), 0 18px 40px rgba(0,0,0,0.45)' }}>
            <span className="f-mono" style={{ position: 'absolute', left: '50%', bottom: 12, transform: 'translateX(-50%)', color: 'var(--live)', fontSize: 11, whiteSpace: 'nowrap', background: 'rgba(20,20,19,0.85)', padding: '1px 5px', borderRadius: 3 }}>
              {zoomFactor.toFixed(1)}×
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ position: 'absolute', inset: 0, zIndex: 60, cursor: 'zoom-in' }}
        onPointerEnter={(e) => { onMove(e); setHovering(true); }} onPointerLeave={() => setHovering(false)} onPointerMove={onMove} />
    </div>
  );
};
