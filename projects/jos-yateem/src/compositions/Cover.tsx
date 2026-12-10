// Cover: her hand on his back, the cracks gold and the jasmine open, with the reel's line and the hadith's own English with its reference.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Brand, Scenes } from './Reel';
import { C, FONT } from '../themes/tokens';
import D from '../config/yateem.json';

const SH = '0 2px 18px rgba(0,0,0,.85)';
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.charcoal }}>
    <Scenes t={14.55} />
    <Brand />
    <div style={{ position: 'absolute', left: 80, width: 920, top: 300, textAlign: 'center', fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 82,
      lineHeight: 1.04, color: C.ivory, textShadow: SH, textWrap: 'balance' } as React.CSSProperties}>Every yateem child has too much to bear</div>
    {/* the hadith's own English (yateem.json, from the dataset) and its attribution, in the dark band below the jasmine */}
    <div style={{ position: 'absolute', left: 110, width: 860, top: 1490, textAlign: 'center', fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 500, fontSize: 44,
      lineHeight: 1.2, color: C.ivory, textShadow: SH, textWrap: 'balance' } as React.CSSProperties}>{D.hadith.en}</div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1622, textAlign: 'center', fontFamily: FONT.serif, fontWeight: 700, fontSize: 34, color: C.gold, textShadow: SH }}>
      the Prophet ﷺ · {D.hadith.ref}</div>
  </AbsoluteFill>
);
