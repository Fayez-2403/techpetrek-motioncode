// Origin: Magic UI "terminal" (src/components/ui/terminal.tsx, MIT), copied and restyled for relay.
// Same sequence mechanism (TypingAnimation types its string, each AnimatedSpan fades in when the previous item completes),
// with: the sequence started by the page (tour start) instead of useInView, a per-line `hold` so the run has an agent's
// uneven rhythm, the demo's traffic-light chrome replaced by a REC bar, and the page's mono type instead of Tailwind text-sm.
import { Children, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { motion, type MotionProps } from 'motion/react';

interface SequenceContextValue { completeItem: (index: number) => void; activeIndex: number; sequenceStarted: boolean }
const SequenceContext = createContext<SequenceContextValue | null>(null);
const useSequence = () => useContext(SequenceContext);
const ItemIndexContext = createContext<number | null>(null);
const useItemIndex = () => useContext(ItemIndexContext);

interface AnimatedSpanProps extends MotionProps { children: React.ReactNode; className?: string; hold?: number; duration?: number }

export const AnimatedSpan = ({ children, className, hold = 0, duration = 0.2, ...props }: AnimatedSpanProps) => {
  const sequence = useSequence();
  const itemIndex = useItemIndex();
  const [hasStarted, setHasStarted] = useState(false);
  useEffect(() => {
    if (!sequence || itemIndex === null || !sequence.sequenceStarted || hasStarted) return;
    if (sequence.activeIndex === itemIndex) setHasStarted(true);
  }, [sequence, hasStarted, itemIndex]);
  return (
    <motion.div className={className} initial={{ opacity: 0, y: -5 }} animate={hasStarted ? { opacity: 1, y: 0 } : { opacity: 0, y: -5 }}
      transition={{ duration, delay: hasStarted ? hold : 0 }}
      onAnimationComplete={() => { if (sequence && itemIndex !== null && hasStarted) sequence.completeItem(itemIndex); }} {...props}>
      {children}
    </motion.div>
  );
};

interface TypingAnimationProps { children: string; className?: string; duration?: number; prefix?: React.ReactNode }

export const TypingAnimation = ({ children, className, duration = 60, prefix }: TypingAnimationProps) => {
  const [displayedText, setDisplayedText] = useState('');
  const [started, setStarted] = useState(false);
  const sequence = useSequence();
  const itemIndex = useItemIndex();
  const completeRef = useRef<SequenceContextValue['completeItem'] | null>(null);
  const indexRef = useRef<number | null>(null);
  useEffect(() => { completeRef.current = sequence?.completeItem ?? null; indexRef.current = itemIndex; }, [sequence?.completeItem, itemIndex]);
  useEffect(() => {
    if (sequence && itemIndex !== null && sequence.sequenceStarted && !started && sequence.activeIndex === itemIndex) setStarted(true);
  }, [sequence, itemIndex, started]);
  useEffect(() => {
    if (!started) return;
    let i = 0;
    const typing = setInterval(() => {
      if (i < children.length) { setDisplayedText(children.substring(0, i + 1)); i++; }
      else { clearInterval(typing); const c = completeRef.current, k = indexRef.current; if (c && k !== null) c(k); }
    }, duration);
    return () => clearInterval(typing);
  }, [children, duration, started]);
  const typing = started && displayedText.length < children.length;
  return (
    <span className={className}>
      {prefix}{displayedText}
      {(typing || !started) && <span aria-hidden style={{ display: 'inline-block', width: '0.6em', height: '1.1em', verticalAlign: '-0.2em', background: 'var(--term-ink)', opacity: 0.85, marginLeft: 1 }} />}
    </span>
  );
};

export const Terminal = ({ children, className, start, bar }: { children: React.ReactNode; className?: string; start: boolean; bar?: React.ReactNode }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const contextValue = useMemo<SequenceContextValue>(() => ({
    completeItem: (index: number) => setActiveIndex((current) => (index === current ? current + 1 : current)),
    activeIndex, sequenceStarted: start,
  }), [activeIndex, start]);
  const wrapped = useMemo(() => Children.toArray(children).map((child, index) => (
    <ItemIndexContext.Provider key={index} value={index}>{child as React.ReactNode}</ItemIndexContext.Provider>
  )), [children]);
  return (
    <SequenceContext.Provider value={contextValue}>
      <div className={className}>
        {bar}
        <pre><code>{wrapped}</code></pre>
      </div>
    </SequenceContext.Provider>
  );
};
