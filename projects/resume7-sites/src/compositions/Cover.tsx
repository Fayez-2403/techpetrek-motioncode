// Cover (1080x1920): the hook's own deck of the 7 real demo stills on the reel's desk, under "SIRF RESUME?" and
// "7 sites, zero AI slop" with "AI slop" struck in marker (the reel's one accent and its one meaning). Instagram's grid
// crops to the centre 3:4 (y 240..1680): headline, deck and logo all sit inside it. The deck positions are the hook's
// DECK, so the cover is a frame the reel actually reaches (4.6 s), minus the captions.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Desk, K } from '../components/World';
import { DECK } from '../scenes/Hook';
import { FONT } from '../themes/tokens';

const S = 0.72, CX = 540, FROM = 1000, TO = 1150;   // deck scaled about its centre and moved under the headline

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Desk />
    <AbsoluteFill style={{ transformOrigin: `${CX}px ${FROM}px`, transform: `translateY(${TO - FROM}px) scale(${S})` }}>
      {DECK.map((c) => (
        <div key={c.id} style={{ position: 'absolute', left: c.x - 240, top: c.y - 150, width: 480, height: 320, borderRadius: 10, overflow: 'hidden',
          transform: `rotate(${c.r}deg)`, boxShadow: '0 30px 60px rgba(0,0,0,.55)', background: '#111' }}>
          <div style={{ height: 20, background: '#1C1C1F', display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px' }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((col) => <span key={col} style={{ width: 6, height: 6, borderRadius: 3, background: col }} />)}
          </div>
          <Img src={staticFile(`stills/${c.id}.jpg`)} style={{ width: 480, height: 300, objectFit: 'cover', display: 'block' }} />
        </div>
      ))}
    </AbsoluteFill>

    <div style={{ position: 'absolute', left: 60, right: 60, top: 268, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '66%',
      fontSize: 150, lineHeight: 0.92, color: K.paper, whiteSpace: 'nowrap', textShadow: '0 10px 40px rgba(0,0,0,.6)' }}>
      SIRF RESUME?
    </div>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 432, textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%',
      fontSize: 84, lineHeight: 1, color: K.bone }}>
      7 sites, zero{' '}
      <span style={{ position: 'relative', display: 'inline-block', color: K.paper }}>
        AI slop
        <svg viewBox="0 0 300 40" preserveAspectRatio="none" style={{ position: 'absolute', left: '-6%', top: '38%', width: '112%', height: 40, overflow: 'visible' }}>
          <path d="M 4 26 C 70 14, 150 22, 296 10" fill="none" stroke={K.hot} strokeWidth={13} strokeLinecap="round" />
        </svg>
      </span>
    </div>

    <Img src={staticFile('brand/techpe-trek.jpg')} style={{ position: 'absolute', right: 90, top: 1530, width: 120, height: 120, borderRadius: 60,
      border: `4px solid ${K.paper}`, opacity: 0.9 }} />
  </AbsoluteFill>
);
