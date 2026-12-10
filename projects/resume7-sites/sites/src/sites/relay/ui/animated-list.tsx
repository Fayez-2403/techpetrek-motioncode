// Origin: Magic UI "animated-list" (src/components/ui/animated-list.tsx, MIT), copied and restyled for relay.
// Same item animation (spring scale/opacity in, `layout` so older items slide down, newest on top). Changed: the list is
// controlled by `count` (how many trace events have been recorded) instead of an internal setTimeout counter, so it streams
// in step with the run; the entrance starts at 0.6 scale rather than 0 so rows read as paper slips, not bubbles.
import React, { useMemo, type ComponentPropsWithoutRef } from 'react';
import { AnimatePresence, motion, type MotionProps } from 'motion/react';

export function AnimatedListItem({ children }: { children: React.ReactNode }) {
  const animations: MotionProps = {
    initial: { scale: 0.6, opacity: 0 },
    animate: { scale: 1, opacity: 1, originY: 0 },
    exit: { scale: 0, opacity: 0 },
    transition: { type: 'spring', stiffness: 350, damping: 40 },
  };
  return <motion.div {...animations} layout style={{ width: '100%' }}>{children}</motion.div>;
}

export interface AnimatedListProps extends ComponentPropsWithoutRef<'div'> { children: React.ReactNode; count: number; gap?: number }

export const AnimatedList = React.memo(({ children, count, gap = 8, style, ...props }: AnimatedListProps) => {
  const childrenArray = useMemo(() => React.Children.toArray(children), [children]);
  const itemsToShow = useMemo(() => childrenArray.slice(0, count).reverse(), [count, childrenArray]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap, ...style }} {...props}>
      <AnimatePresence>
        {itemsToShow.map((item) => <AnimatedListItem key={(item as React.ReactElement).key}>{item}</AnimatedListItem>)}
      </AnimatePresence>
    </div>
  );
});
AnimatedList.displayName = 'AnimatedList';
