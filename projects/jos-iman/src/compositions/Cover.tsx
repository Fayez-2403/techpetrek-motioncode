// Cover: the Kaaba at night, the title, the hadith's own English (hadith-api eng-tirmidhi 2516, quoted exactly), the brand.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { C, FONT } from '../themes/tokens';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.charcoal }}>
    <OffthreadVideo src={staticFile('clips/kaaba_night.mp4')} muted startFrom={60}
      style={{ position: 'absolute', width: 1080, height: 1920, filter: 'saturate(0.88) contrast(1.06) brightness(0.8) sepia(0.12)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,12,11,0.78) 0%, rgba(8,12,11,0.62) 22%, rgba(8,12,11,0.5) 38%, rgba(8,12,11,0.15) 55%, rgba(8,12,11,0.2) 70%, rgba(8,12,11,0.85) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, textAlign: 'center', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
      <div style={{ fontFamily: FONT.urdu, fontWeight: 700, fontSize: 170, lineHeight: 1.6, color: C.gold, direction: 'rtl' }}>ایمان</div>
      <div style={{ marginTop: 34, fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 58, lineHeight: 1.2, color: C.ivory }}>“you would never be harmed<br />except that Allah had written for you”</div>
      <div style={{ marginTop: 18, fontFamily: FONT.serif, fontWeight: 600, fontSize: 32, color: C.gold }}>Jāmiʿ at-Tirmidhī 2516</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 70, height: 70, borderRadius: 99, overflow: 'hidden', position: 'relative', boxShadow: `0 0 0 2px ${C.gold}99` }}>
        <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 147, height: 147, left: 35 - 256 * 0.287, top: 35 - 160 * 0.287 }} />
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 40, color: C.ivory }}>@journals_of_sunnah</div>
    </div>
  </AbsoluteFill>
);
