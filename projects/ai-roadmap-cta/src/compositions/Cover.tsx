// Cover (1080x1920): the hook's board (2027) over the finished roadmap poster. Instagram's grid crops to the centre 3:4
// (y 240..1680): the year, the headline and the poster sit there. Our own redrawing of @_avichawla's roadmap (credited).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, lift } from '../themes/tokens';
import { Finish, Ground } from '../scenes/kit';
import { FlapRow } from '../scenes/flap';
import { Poster } from '../scenes/c_cta';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.base }}>
    <Ground t={3} tint="#1D2433" light={1.2} />
    <div style={{ position: 'absolute', left: 238, top: 262, width: 604, height: 236, borderRadius: 26, background: 'rgba(9,10,14,0.92)', border: '2px solid rgba(255,255,255,0.1)', boxShadow: lift(1.2) }}>
      <FlapRow t={99} sched={[[0, '2027']]} n={4} x={20} y={18} w={134} h={200} gap={10} litAt={0} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 530, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', fontSize: 104, lineHeight: 0.96, color: C.ink }}>
      se pehle ye<br /><span style={{ color: C.accent }}>AI Engineering</span><br />roadmap
    </div>
    <Poster t={99} x={540} y={1300} w={520} glow={0.6} />
    <Img src={staticFile('brand/techpe-trek.jpg')} style={{ position: 'absolute', right: 90, bottom: 250, width: 120, height: 120, borderRadius: 24, opacity: 0.8 }} />
    <Finish t={3} />
  </AbsoluteFill>
);

/** the finished roadmap as one tall poster (the DM image, rendered at scale 2) */
export const RoadmapPoster: React.FC = () => (
  <AbsoluteFill style={{ background: C.base }}>
    <Ground t={3} tint="#1D2433" light={1.1} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 150, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '80%', fontSize: 70, color: C.ink }}>
      <span style={{ color: C.accent }}>AI Engineering</span> Learning Roadmap</div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 246, textAlign: 'center', fontFamily: FONT.ui, fontSize: 28, color: C.ink2 }}>
      Roadmap by @_avichawla on X (15 Jun 2026) · redrawn by Tech पे Trek (@techpetrek)</div>
    <Poster t={99} x={540} y={1020} w={1040} />
    <Finish t={3} />
  </AbsoluteFill>
);
