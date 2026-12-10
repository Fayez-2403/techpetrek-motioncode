// One site beat: the niche's AI-slop page slams down onto the window, the tool's name rips it in two, and the real demo
// (our capture, played at 1.0x with its own mouse) is underneath. The camera pushes into the page until the beat's last
// 0.38 s, when it pulls back so the next slop can land. Pure function of the frame.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { SceneProps } from './index';
import { siteOf, ws, CamKey } from '../reel/sites';
import { span } from '../reel/timeline';
import { Clip, Cursor, CY, Ground, Rip, Stage, STRIKE, Strike, Tag, WIN, Win, camAt, clipT, slam } from '../components/World';
import { clamp, easeInCubic, invLerp, lerp } from '../animation/anim';

/** where the hook left the portfolio slop (it lands on "zero" and is struck on "slop") */
export const HOOK_SLOP_AT = () => ws('h01', 'zero');
export const STRIKE_AT = () => ws('h01', 'slop');

export const SiteBeat: React.FC<SceneProps> = ({ f, id }) => {
  const site = siteOf(id)!;
  const { t0: S, t1: E } = span(id);
  const t = S + f / 60, R = site.rip, d = t - R;
  const inherit = id === 'folio';                       // the hook already put this slop on screen, struck through
  const sl = inherit ? { s: 1, r: 0 } : slam(t, S);
  const ripP = invLerp(R, R + 0.42, t);
  const cs = clipT(site.clip, t);                        // the demo's clip second
  const ss = inherit ? Math.min(1.5, t - HOOK_SLOP_AT()) : t - S;   // the slop's clip second (the struck one holds still)

  let cam: Required<CamKey> = d < 0 ? { d: 0, u: 0.5, v: 0.5, z: lerp(1.0, 1.07, invLerp(S, R, t)), r: 0 } : camAt(site.cam, d);
  if (d >= 0 && d < 0.5) cam = { ...cam, z: Math.max(cam.z, 1.07 - 0.07 * (d / 0.5)) };   // no snap back at the rip
  const back = easeInCubic(invLerp(E - 0.38, E, t));
  if (back > 0) cam = { ...cam, u: lerp(cam.u, 0.5, back), v: lerp(cam.v, 0.5, back), z: Math.exp(lerp(Math.log(cam.z), 0, back)) };

  return (
    <AbsoluteFill>
      <Ground id={ripP < 0.35 ? site.slop : site.id} s={ripP < 0.35 ? ss : cs} dim={site.dark ? 0.5 : 0.38} />
      <Stage cam={cam} t={t}>
        <AbsoluteFill style={{ transformOrigin: `540px ${CY}px`, transform: `rotate(${site.roll}deg)` }}>
          <Win url={site.url} dark={site.dark}><Clip id={site.id} s={cs} /></Win>
          <Cursor id={site.id} s={cs} z={cam.z} show={clamp((d - 0.25) / 0.2)} />
          <div style={{ position: 'absolute', left: WIN.x, top: WIN.y - WIN.bar, width: WIN.w, height: WIN.h + WIN.bar,
            transformOrigin: '50% 50%', transform: `scale(${sl.s}) rotate(${sl.r}deg)` }}>
            <Rip p={ripP} W={WIN.w} H={WIN.h + WIN.bar} seed={id.length * 13 + 5}>
              <Win url={site.slopUrl} dark={false} style={{ left: 0, top: 0, boxShadow: 'none' }}><Clip id={site.slop} s={ss} /></Win>
              {inherit ? <div style={{ position: 'absolute', left: -WIN.x, top: -(WIN.y - WIN.bar) }}>
                <Strike p={1} {...STRIKE} /></div> : null}
            </Rip>
          </div>
        </AbsoluteFill>
      </Stage>
      <Tag t={t} at={site.tagAt} end={Math.min(E - 0.02, site.tagAt + 2.8)} tool={site.tool} path={site.path} fact={site.fact} roll={site.roll * 1.4}
        side={['relay', 'haveli', 'ride'].includes(id) ? 'r' : 'l'} top={id === 'barish' || id === 'relay' ? 250 : 232} />
    </AbsoluteFill>
  );
};
