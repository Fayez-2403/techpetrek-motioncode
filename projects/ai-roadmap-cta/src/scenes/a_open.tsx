// Hook: a split-flap departures board over a stuck student. 2026 flips to 2027 on the spoken year, then the role row
// flaps through role names while the voice asks which one will boom, and never settles: it lands on "?".
// Fresh: Fresher / Graduate pinned on real Mixkit footage; on "skills" the graduate's frame freezes like a photo and
// an iris shrinks it into the traveller badge waiting at "Beginner developer" on the roadmap board.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FPS, lift } from '../themes/tokens';
import { at, end } from '../audio/cue';
import type { SceneProps } from './index';
import { Clip, Finish, Ground, Pin, clamp, clipScale, easeInOutCubic, easeOutQuint, invLerp, lerp, onScreen, track } from './kit';
import { FlapRow, pad } from './flap';
import { Board, BoardTitle, NODE_B, NODE_R, T_IRIS, T_SKILLS, cam, toScreen } from './board';

const ROLES = ['DATA SCIENTIST', 'CLOUD ENGINEER', 'AI ENGINEER', 'DEVOPS', 'CYBERSECURITY', 'FULL-STACK DEV', 'DATA ANALYST', 'ML ENGINEER', 'BACKEND DEV', 'SRE'];
const N = 14;

export const Hook: React.FC<SceneProps> = ({ f, t0, n }) => {
  const t = t0 + f / FPS;
  const t27 = end('h01', /^2027/) - 0.16, tDec = at('h01', /^decide/), tBoom = at('h01', /^boom/), tQ = at('h01', /^karega/);
  const year: [number, string][] = [[-1, '2026'], [t27, '2027']];   // frame 0 reads 2026; the 7 falls on the spoken year
  const roles: [number, string][] = [[-1, pad('', N)]];
  for (let i = 0, tt = tDec - 0.08; tt < tBoom - 0.25; i++, tt += 0.48) roles.push([tt, pad(ROLES[i % ROLES.length], N)]);
  roles.push([tQ, pad('?', N)]);
  const rIn = easeOutQuint(invLerp(tDec - 0.32, tDec + 0.05, t));
  const yearHit = easeOutQuint(invLerp(t27 + 0.03, t27 + 0.3, t));
  return (
    <AbsoluteFill>
      <Clip src="m28321" t={t} at={t0} from={0} dur={n / FPS} push={[1.04, 1.11]} dim={0.42} />
      {/* the year board: present on frame 0, the tiles already falling into 2026 */}
      <div style={{ position: 'absolute', left: 104, top: 214, width: 872, height: 326, borderRadius: 30, background: 'rgba(9,10,14,0.88)', border: '2px solid rgba(255,255,255,0.1)',
        boxShadow: `${lift(1.2)}${yearHit > 0 ? `, 0 0 ${90 * yearHit}px rgba(197,240,58,${0.22 * yearHit})` : ''}`, transform: `scale(${1 + 0.025 * Math.sin(Math.PI * yearHit)})` }}>
        <FlapRow t={t} sched={year} n={4} x={23} y={23} w={196} h={280} gap={14} litAt={t27 + 0.06} />
      </div>
      {/* the role board: which one booms? it never settles */}
      {rIn > 0 ? <div style={{ position: 'absolute', left: 74, top: 1096, width: 932, height: 128, borderRadius: 24, background: 'rgba(9,10,14,0.9)', border: '2px solid rgba(255,255,255,0.1)',
        boxShadow: lift(1), transform: `translateY(${(1 - rIn) * 160}px)`, opacity: clamp(rIn * 1.8) }}>
        <FlapRow t={t} sched={roles} n={N} x={20} y={20} w={62} h={88} gap={4} litAt={tQ + 0.04} />
      </div> : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

// m4503 face track (source seconds, px), read off a 0.5 s grid sheet; the freeze is the frame at 3.0 s (public/brand/m4503_f3.jpg)
const FACE: [number, number, number][] = [[0.25, 846, 550], [0.75, 880, 520], [1.25, 840, 510], [1.75, 840, 495], [2.25, 785, 500], [2.75, 780, 488], [3.0, 780, 500]];
const FREEZE = 3.0, AV = { x: 780, y: 500, r: 150 };   // the avatar crop (public/brand/avatar.jpg) = 300 x 300 around the face

export const Fresh: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tGr = at('h02', /^graduates/) - 0.03;
  const from = FREEZE - (T_SKILLS - tGr);                  // so the clip reaches its 3.0 s frame exactly on "skills"
  const gDur = T_SKILLS - tGr + 0.8, push: [number, number] = [1.04, 1.1];
  const [i0, i1] = T_IRIS;
  const sk = clipScale(Math.min(t, i0), tGr, gDur, push);
  const face = track(FACE, Math.min(t, i0) - tGr + from), fs = onScreen(face, sk);
  // the iris: the frozen frame scales down about the face into the badge at the beginner node
  const e = easeInOutCubic(invLerp(i0, i1, t));
  const node = toScreen(NODE_B, cam(t));
  const k = lerp(sk, cam(t).s, e);                          // photo scale: source px -> screen px (ends at the badge's)
  const cx = lerp(fs.x, node.x, e), cy = lerp(fs.y, node.y, e);
  const R = Math.exp(lerp(Math.log(1500), Math.log(NODE_R * cam(t).s), e));
  const flash = t >= i0 ? 0.42 * Math.exp(-(t - i0) * 14) : 0;
  return (
    <AbsoluteFill>
      {t >= i0 ? <><Ground t={t} tint="#1D2433" /><Board t={t} /><BoardTitle t={t} p={cam(t)} /></> : null}
      {t < tGr ? <>
        <Clip src="m4761" t={t} at={t0} from={0} dur={tGr - t0 + 0.4} push={[1.04, 1.1]} dim={0.1} />
        <Pin t={t} at={t0 + 0.02} x={onScreen({ x: 600, y: 470 }, clipScale(t, t0, tGr - t0 + 0.4, [1.04, 1.1])).x} y={onScreen({ x: 600, y: 470 }, clipScale(t, t0, tGr - t0 + 0.4, [1.04, 1.1])).y} text="Fresher" />
      </> : null}
      {t >= tGr && t < i0 ? <>
        <Clip src="m4503" t={t} at={tGr} from={from} dur={gDur} push={push} dim={0.08} origin={[540, 960]} />
        <Pin t={t} at={tGr + 0.02} x={fs.x} y={fs.y - 175} text="Graduate" side="left" />
      </> : null}
      {t >= i0 && t < i1 + 0.02 ? (
        <div style={{ position: 'absolute', inset: 0, clipPath: `circle(${R}px at ${cx}px ${cy}px)` }}>
          <Img src={staticFile('brand/m4503_f3.jpg')} style={{ position: 'absolute', left: cx - AV.x * k, top: cy - AV.y * k, width: 1080 * k, height: 1920 * k,
            filter: 'saturate(0.9) contrast(1.06) brightness(0.92)' }} />
          <div style={{ position: 'absolute', left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: 9999, boxShadow: `inset 0 0 0 ${Math.max(4, R * 0.045)}px ${C.accent}`, opacity: e }} />
        </div>
      ) : null}
      {flash > 0.01 ? <AbsoluteFill style={{ background: `rgba(255,252,244,${flash})` }} /> : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};
