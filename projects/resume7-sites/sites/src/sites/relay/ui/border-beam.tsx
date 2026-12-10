// Origin: Magic UI "border-beam" (src/components/ui/border-beam.tsx, MIT), copied and restyled for relay.
// Same mechanism (a square of gradient travels the card's border along offset-path: rect(... round), masked to the border
// ring with padding-box/border-box mask intersection; motion animates offsetDistance 0 -> 100 %, linear, forever).
// Changed: the Tailwind arbitrary classes became inline styles, and the colours are the page's recording orange.
import { motion, type MotionStyle, type Transition } from 'motion/react';

interface BorderBeamProps { size?: number; duration?: number; delay?: number; colorFrom?: string; colorTo?: string; transition?: Transition; reverse?: boolean; initialOffset?: number; borderWidth?: number; radius?: number }

export const BorderBeam = ({ size = 50, delay = 0, duration = 6, colorFrom = '#ff4f00', colorTo = 'rgba(255,79,0,0.35)', transition, reverse = false, initialOffset = 0, borderWidth = 1, radius = 16 }: BorderBeamProps) => {
  const ring = 'linear-gradient(transparent, transparent) padding-box, linear-gradient(#000, #000) border-box';
  return (
    <div aria-hidden style={{ pointerEvents: 'none', position: 'absolute', inset: 0, borderRadius: 'inherit', border: `${borderWidth}px solid transparent`,
      mask: ring, WebkitMask: ring, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}>
      <motion.div
        style={{ position: 'absolute', aspectRatio: '1 / 1', width: size, offsetPath: `rect(0 auto auto 0 round ${radius}px)`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)` } as MotionStyle}
        initial={{ offsetDistance: `${initialOffset}%` }}
        animate={{ offsetDistance: reverse ? [`${100 - initialOffset}%`, `${-initialOffset}%`] : [`${initialOffset}%`, `${100 + initialOffset}%`] }}
        transition={{ repeat: Infinity, ease: 'linear', duration, delay: -delay, ...transition }}
      />
    </div>
  );
};
