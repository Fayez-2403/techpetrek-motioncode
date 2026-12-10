// Motion on the page clock. By default Motion hands opacity/transform to WAAPI, which runs on document.timeline (real time),
// so under the capture's virtual clock those animations finish the moment they start. With useManualTiming Motion runs every
// animation in JS, and this loop feeds it performance.now() each frame (virtual in a capture, real in a browser).
// Import this module before anything animates.
import { MotionGlobalConfig, processFrame } from 'motion/react';

MotionGlobalConfig.useManualTiming = true;
let running = false;
export function startMotionClock() {
  if (running) return;
  running = true;
  const loop = () => { processFrame(performance.now()); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
startMotionClock();
