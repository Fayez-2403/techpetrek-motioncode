// Cover: the sunrise tableau (both parents, the son behind them) with the full hadith card and the title.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Brand, Hadith, Scenes } from './Reel';
import { C, FONT } from '../themes/tokens';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Scenes t={10.9} />
    <Brand dark={false} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, textAlign: 'center' }}>
      <div style={{ direction: 'rtl', fontFamily: FONT.urdu, fontWeight: 700, fontSize: 84, lineHeight: 1.9, color: C.ink, textShadow: '0 2px 14px rgba(244,235,219,.9)' }}>ماں باپ کی قدر</div>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 46, color: C.ink, marginTop: -8 }}>honour your mother and father</div>
    </div>
    <Hadith t={11.2} />
  </AbsoluteFill>
);
