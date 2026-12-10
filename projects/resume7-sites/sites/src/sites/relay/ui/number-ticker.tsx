// Origin: Magic UI "number-ticker" (src/components/ui/number-ticker.tsx, MIT), copied and restyled for relay.
// Same mechanism (a motion value eased by useSpring, damping 60 / stiffness 100, written to textContent). Changed: it chases
// whatever `value` the run has reached instead of starting once on useInView, formats en-IN, takes the page's type, and the
// spring can be stiffened (small step counts read late on the default spring).
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { useMotionValue, useSpring } from 'motion/react';

interface NumberTickerProps extends ComponentPropsWithoutRef<'span'> { value: number; startValue?: number; decimalPlaces?: number; stiffness?: number; damping?: number }

export function NumberTicker({ value, startValue = 0, decimalPlaces = 0, stiffness = 100, damping = 60, className, ...props }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(startValue);
  const springValue = useSpring(motionValue, { damping, stiffness });
  useEffect(() => { motionValue.set(value); }, [motionValue, value]);
  useEffect(() => springValue.on('change', (latest) => {
    if (ref.current) ref.current.textContent = Intl.NumberFormat('en-IN', { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces }).format(Number(latest.toFixed(decimalPlaces)));
  }), [springValue, decimalPlaces]);
  return <span ref={ref} className={className} style={{ display: 'inline-block', fontVariantNumeric: 'tabular-nums' }} {...props}>{startValue}</span>;
}
