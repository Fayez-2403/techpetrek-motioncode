// Scene spans in reel seconds, from the active SCENE_TIMINGS (so every scene knows its own absolute start and end).
import { TIMINGS } from '../config/version';

interface Scene { id: string; start: number; end: number }
const SC: Scene[] = (TIMINGS as unknown as { variants: { reel: { scenes: Scene[] } } }).variants.reel.scenes;
export function span(id: string): { t0: number; t1: number } {
  const s = SC.find((x) => x.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return { t0: s.start, t1: s.end };
}
