// Origin: Aceternity UI "text-hover-effect" (src/components/ui/text-hover-effect.tsx), copied and restyled for folio.
// Same three layers (outline, stroke-dash draw-on, radial-masked reveal that follows the cursor), with the rainbow
// gradient replaced by the page's one live colour, the face set in Clash Display, ids made unique, and the draw-on
// started by the caller (when the footer scrolls in) instead of on mount.
import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';

export const TextHoverEffect = ({ text, play, duration = 0.12 }: { text: string; play: boolean; duration?: number }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: '50%', cy: '50%' });
  useEffect(() => {
    if (!svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    setMaskPosition({ cx: `${((cursor.x - r.left) / r.width) * 100}%`, cy: `${((cursor.y - r.top) / r.height) * 100}%` });
  }, [cursor]);
  const common = { x: '50%', y: '53%', textAnchor: 'middle' as const, dominantBaseline: 'middle' as const,
    style: { fontFamily: 'Clash Display, sans-serif', fontWeight: 600, fontSize: 212, letterSpacing: '-0.04em' } };
  return (
    <svg ref={svgRef} width="100%" height="100%" viewBox="0 0 1010 214" xmlns="http://www.w3.org/2000/svg" className="select-none"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      role="img" aria-label={text}>
      <defs>
        <motion.radialGradient id={`rm${uid}`} gradientUnits="userSpaceOnUse" r="22%" initial={{ cx: '50%', cy: '50%' }} animate={maskPosition}
          transition={{ duration, ease: 'easeOut' }}>
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </motion.radialGradient>
        <mask id={`tm${uid}`}><rect x="0" y="0" width="100%" height="100%" fill={`url(#rm${uid})`} /></mask>
      </defs>
      <text {...common} fill="transparent" stroke="rgba(242,237,228,0.5)" strokeWidth="1" style={{ ...common.style, opacity: hovered ? 0.7 : 0, transition: 'opacity .3s' }}>{text}</text>
      <motion.text {...common} fill="transparent" stroke="rgba(242,237,228,0.26)" strokeWidth="1"
        initial={{ strokeDashoffset: 1400, strokeDasharray: 1400 }} animate={play ? { strokeDashoffset: 0, strokeDasharray: 1400 } : { strokeDashoffset: 1400, strokeDasharray: 1400 }}
        transition={{ duration: 3.2, ease: 'easeInOut' }}>{text}</motion.text>
      <text {...common} fill="rgba(212,255,58,0.08)" stroke="#d4ff3a" strokeWidth="1.6" mask={`url(#tm${uid})`} style={{ ...common.style, opacity: hovered ? 1 : 0 }}>{text}</text>
    </svg>
  );
};
