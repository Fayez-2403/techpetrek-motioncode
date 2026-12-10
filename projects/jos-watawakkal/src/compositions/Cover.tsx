// Cover: a calm valley at sunrise, the promise of at-Talaq 65:3 in Arabic and English, the brand.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import D from '../config/tawakkul.json';
import { C, FONT } from '../themes/tokens';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.charcoal }}>
    <Img src={staticFile('img/peace_16130589.jpg')} style={{ position: 'absolute', width: 1188, height: 2112, left: -54, top: -96, filter: 'saturate(0.9) brightness(0.85) sepia(0.1)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,12,11,0.72) 0%, rgba(8,12,11,0.35) 30%, rgba(8,12,11,0.15) 50%, rgba(8,12,11,0.75) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 150, color: C.gold, textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>tawakkul</div>
      <div style={{ fontFamily: FONT.quran, fontSize: 70, lineHeight: 1.9, color: C.ivory, direction: 'rtl', marginTop: 20 }}>{D.verse.ar}</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 46, lineHeight: 1.2, color: C.ivory, padding: '0 110px', marginTop: 26 }}>“{D.verse.en}”</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 32, color: C.gold, marginTop: 16 }}>{D.verse.ref}</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 70, height: 70, borderRadius: 99, overflow: 'hidden', position: 'relative', boxShadow: `0 0 0 2px ${C.gold}99` }}>
        <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 147, height: 147, left: 35 - 256 * 0.287, top: 35 - 160 * 0.287 }} />
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 40, color: C.ivory }}>@journals_of_sunnah</div>
    </div>
  </AbsoluteFill>
);
