// The reel: the scene under the playhead (from SCENE_TIMINGS), a transition centred on each cut, word-level captions,
// and the mix from src/config/audioManifest.json. Pure function of the frame: no clocks, no unseeded randomness.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import audio from '../config/audioManifest.json';
import { TIMINGS } from '../config/version';
import { Captions } from '../components/Captions';
import { sceneFor } from '../scenes';
import { C } from '../themes/tokens';

interface Scene { id: string; from: number; durationInFrames: number }
const SC: Scene[] = (TIMINGS as unknown as { variants: { reel: { scenes: Scene[] } } }).variants.reel.scenes;
export const TOTAL: number = (TIMINGS as unknown as { variants: { reel: { durationInFrames: number } } }).variants.reel.durationInFrames;

// every scene runs its own camera and hand-off (slam, rip, pull-back), so there is no generic transition layer here
const KEYWORD = /^(slop|sites|aceternity|magic|meng|skills|3d|particles|trek)/i;   // caption words that take the accent

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const i = Math.max(0, SC.findIndex((s) => frame >= s.from && frame < s.from + s.durationInFrames));
  const s = SC[i], S = sceneFor(s.id);
  const mix = (audio as { reel: string | null }).reel;
  return (
    <AbsoluteFill style={{ background: C.base }}>
      <S f={frame - s.from} n={s.durationInFrames} id={s.id} />
      <Captions keyword={KEYWORD} />
      {mix ? <Audio src={staticFile(mix)} /> : null}
    </AbsoluteFill>
  );
};
