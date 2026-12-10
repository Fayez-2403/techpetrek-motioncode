// Origin: Aceternity UI "container-scroll-animation" (src/components/ui/container-scroll-animation.tsx), copied and restyled for folio.
// Same mechanism (motion useScroll -> useTransform: rotateX 20->0, scale 1.05->1, header lifts), but the scroll window is
// the tablet's own travel (enters at the viewport bottom, lies flat at 72 px from the top), and the frame is a graphite tablet.
import React, { useRef } from 'react';
import { useScroll, useTransform, motion, MotionValue } from 'motion/react';

export const ContainerScroll = ({ titleComponent, children }: { titleComponent: React.ReactNode; children: React.ReactNode }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start end', 'start 72px'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1]);
  const translate = useTransform(scrollYProgress, [0, 1], [0, -100]);
  return (
    <div className="f-cs">
      <Header translate={translate} titleComponent={titleComponent} />
      <div className="f-cs-stage" id="monsoon-stage" ref={stageRef}>
        <Card rotate={rotate} scale={scale}>{children}</Card>
      </div>
    </div>
  );
};

export const Header = ({ translate, titleComponent }: { translate: MotionValue<number>; titleComponent: React.ReactNode }) => (
  <motion.div style={{ translateY: translate }}>{titleComponent}</motion.div>
);

export const Card = ({ rotate, scale, children }: { rotate: MotionValue<number>; scale: MotionValue<number>; children: React.ReactNode }) => (
  <motion.div className="f-tablet" style={{ rotateX: rotate, scale }}>
    <div className="screen">{children}</div>
  </motion.div>
);
