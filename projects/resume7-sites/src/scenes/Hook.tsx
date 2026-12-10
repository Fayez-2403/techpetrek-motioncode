// Hook (the user's line): "Sirf resume leke ghum rahe ho? Banao khud ka portfolio, blog aur website, aur flex karo apne
// projects, in GitHub tools ke saath. Woh bhi zero AI slop!"
//   resume carried around → it rips on "Banao" → Kabir's real portfolio underneath → whip to the blog, whip to the hotel
//   → "flex karo": all seven demos fan out as a deck → "GitHub tools": the three tools' REAL pages slam down (our grabs,
//   7 Dec 2026) → "Woh bhi zero AI slop": three AI-slop pages pile on, the last one is struck through in marker. The
//   struck portfolio slop is exactly where the folio beat picks it up. Every time is a spoken word.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { SceneProps } from './index';
import { ws } from '../reel/sites';
import { span } from '../reel/timeline';
import { Clip, CY, Desk, Ground, Rip, Stage, STRIKE, Strike, WIN, Win, slam } from '../components/World';
import { RES, Resume } from '../components/Resume';
import { easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from '../animation/anim';

const uv = (X: number, Y: number) => ({ u: (X - WIN.x) / WIN.w, v: (Y - WIN.y) / WIN.h });
export const DECK: { id: string; x: number; y: number; r: number }[] = [
  { id: 'folio', x: 300, y: 430, r: -6 }, { id: 'relay', x: 785, y: 540, r: 5 }, { id: 'ink', x: 295, y: 790, r: 4 },
  { id: 'haveli', x: 780, y: 900, r: -4 }, { id: 'barish', x: 300, y: 1150, r: -3 }, { id: 'ride', x: 790, y: 1255, r: 6 },
  { id: 'chai', x: 540, y: 1560, r: -2 },
];
const RECEIPTS = [
  { img: 'receipts/mengto_skills.png', url: 'github.com/MengTo/Skills', word: 'GitHub', dx: -10, dy: -60, r: -2.5 },
  { img: 'receipts/magicui.png', url: 'magicui.design', word: 'tools', dx: 18, dy: 20, r: 2 },
  { img: 'receipts/aceternity.png', url: 'ui.aceternity.com', word: 'ke', dx: -14, dy: 95, r: -1 },
];
const SLOPS = [
  { id: 'slop_niche_saas', url: 'aiflow.ai-slop · our example', word: 'Woh', dx: 30, dy: -70, r: 3.5 },
  { id: 'slop_niche_blog', url: 'myblog.ai-slop · our example', word: 'bhi', dx: -26, dy: 50, r: -4 },
];

export const Hook: React.FC<SceneProps> = ({ f }) => {
  const { t1: END } = span('hook');
  const t = f / 60;
  const tB = ws('h01', 'Banao'), tBlog = ws('h01', 'blog'), tWeb = ws('h01', 'website'), tDeck = ws('h01', 'aur', 1);
  const tGit = ws('h01', 'GitHub'), tWoh = ws('h01', 'Woh'), tZero = ws('h01', 'zero'), tSlop = ws('h01', 'slop');

  // ---- camera, by segment
  let cam = { d: 0, u: 0.5, v: 0.5, z: 1, r: 0 };
  if (t < tB) {
    const push = easeInOutCubic(invLerp(0.85, tB, t));
    const a = uv(540, 960), b = uv(560, 935);
    cam = { d: 0, u: lerp(a.u, b.u, push), v: lerp(a.v, b.v, push), z: lerp(1.1, 1.42, push), r: lerp(-1, 0.5, push) };
  } else if (t < tB + 0.55) {
    const e = easeInOutCubic(invLerp(tB + 0.05, tB + 0.55, t)), b = uv(560, 935);
    cam = { d: 0, u: lerp(b.u, 0.5, e), v: lerp(b.v, 0.5, e), z: lerp(1.42, 1.04, e), r: lerp(0.5, 0, e) };
  } else if (t < tDeck) {
    const segs = [tB + 0.55, tBlog, tWeb, tDeck], i = segs.findIndex((s, k) => t >= s && t < segs[k + 1]);
    cam.z = lerp(1.04, 1.13, easeOutCubic(invLerp(segs[i], segs[i + 1], t)));
  } else if (t < tGit) {
    cam.z = lerp(1.0, 1.05, invLerp(tDeck, tGit, t)); cam.v = lerp(0.56, 0.47, easeInOutCubic(invLerp(tDeck, tGit, t)));
  } else if (t < tWoh) {
    cam.z = lerp(0.97, 1.06, easeOutCubic(invLerp(tGit, tWoh, t)));
  } else {
    cam.z = lerp(0.94, 1.0, easeOutCubic(invLerp(tWoh, END, t)));
  }

  // ---- whip between the three quick windows (portfolio → blog → website): old leaves left, new arrives from the right
  const whip = (tc: number) => (t < tc ? -1300 * easeInCubic(invLerp(tc - 0.1, tc, t)) : 1300 * (1 - easeOutQuint(invLerp(tc, tc + 0.2, t))));
  let wx = 0, blur = 0;
  for (const tc of [tBlog, tWeb]) if (t > tc - 0.1 && t < tc + 0.2) { wx = whip(tc); blur = Math.min(40, Math.abs(wx) / 18); }

  // ---- layers (after the strike the pile under the struck page falls away, so only that page is handed on)
  const drop = easeInCubic(invLerp(tSlop + 0.3, tSlop + 0.8, t));
  const ripP = invLerp(tB, tB + 0.42, t);
  const quick = t < tBlog ? { id: 'folio', url: 'kabirrao.dev · demo site, fictional person', s: t - tB, dark: true, roll: -0.6 }
    : t < tWeb ? { id: 'ink', url: 'ghatnotes.in · demo site, fictional blog', s: t - tBlog + 0.9, dark: false, roll: 0.8 }
    : { id: 'haveli', url: 'havelisarang.com · demo site, fictional hotel', s: t - tWeb + 1.2, dark: false, roll: -0.8 };
  const sway = t < tB + 0.4 ? { x: 16 * Math.sin(2 * Math.PI * 0.55 * t), y: 12 * Math.abs(Math.sin(2 * Math.PI * 1.1 * t)), r: -4 + 2.2 * Math.sin(2 * Math.PI * 1.1 * t) } : null;

  let ground: React.ReactNode = <Desk />;
  if (t >= tB + 0.15 && t < tDeck) ground = <Ground id={quick.id} s={quick.s} dim={quick.dark ? 0.5 : 0.36} />;
  else if (t >= tGit && t < tWoh) { const top = [...RECEIPTS].reverse().find((r) => t >= ws('h01', r.word)) ?? RECEIPTS[0]; ground = <Ground img={top.img} dim={0.4} />; }
  else if (t >= tWoh) ground = <Ground id={t >= tZero ? 'slop_niche_portfolio' : t >= ws('h01', 'bhi') ? 'slop_niche_blog' : 'slop_niche_saas'} s={Math.min(1.5, t - tWoh)} dim={0.45} />;

  return (
    <AbsoluteFill>
      {ground}
      <svg width={0} height={0} style={{ position: 'absolute' }}><filter id="whip"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <Stage cam={cam} t={t}>
        {/* the quick windows: under the resume, then whipped */}
        {t >= tB && t < tDeck + 0.32 ? (
          <AbsoluteFill style={{ transformOrigin: `540px ${CY}px`, filter: blur > 0.5 ? 'url(#whip)' : undefined,
            transform: `translateX(${wx}px) rotate(${quick.roll}deg)` + (t >= tDeck ? deckShrink(t, tDeck) : '') }}>
            <Win url={quick.url} dark={quick.dark}><Clip id={quick.id} s={quick.s} /></Win>
          </AbsoluteFill>
        ) : null}

        {/* the resume, carried around, then torn */}
        {sway && ripP < 1 ? (
          <div style={{ position: 'absolute', left: 540 - RES.w / 2 + sway.x, top: 960 - RES.h / 2 + sway.y, width: RES.w, height: RES.h,
            transform: `rotate(${sway.r}deg)`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.55))' }}>
            <Rip p={ripP} W={RES.w} H={RES.h} seed={3} edge="#FFFFFF"><Resume loop={easeOutCubic(invLerp(ws('h01', 'ho') - 0.05, ws('h01', 'ho') + 0.3, t))} /></Rip>
          </div>
        ) : null}

        <AbsoluteFill style={{ transformOrigin: `540px ${CY}px`, transform: `translateY(${1500 * drop}px) rotate(${7 * drop}deg)` }}>
        {/* the deck: all seven demos fan out on "flex karo apne projects" */}
        {t >= tDeck ? DECK.map((c, k) => {
          if (c.id === 'haveli' && t < tDeck + 0.32) return null;          // the live haveli window is shrinking into this slot
          const p = c.id === 'haveli' ? 1 : easeOutQuint(invLerp(tDeck + 0.04 * k, tDeck + 0.04 * k + 0.34, t));
          return (
            <div key={c.id} style={{ position: 'absolute', left: c.x - 240, top: c.y + 900 * (1 - p) - 150, width: 480, height: 320, borderRadius: 10, overflow: 'hidden',
              transform: `rotate(${c.r + 10 * (1 - p)}deg)`, boxShadow: '0 30px 60px rgba(0,0,0,.55)', background: '#111' }}>
              <div style={{ height: 20, background: '#1C1C1F', display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px' }}>
                {['#FF5F57', '#FEBC2E', '#28C840'].map((col) => <span key={col} style={{ width: 6, height: 6, borderRadius: 3, background: col }} />)}
              </div>
              <Img src={staticFile(`stills/${c.id}.jpg`)} style={{ width: 480, height: 300, objectFit: 'cover', display: 'block' }} />
            </div>
          );
        }) : null}

        {/* the tools' real pages slam down: GitHub, tools, ke saath */}
        {RECEIPTS.map((r) => {
          const at = ws('h01', r.word); if (t < at) return null;
          const s = slam(t, at, 0.15);
          return (
            <AbsoluteFill key={r.img} style={{ transformOrigin: `540px ${CY}px`, transform: `translate(${r.dx}px, ${r.dy}px) rotate(${r.r}deg)` }}>
              <Win url={r.url} dark style={{ transform: `scale(${s.s}) rotate(${s.r}deg)` }}>
                <Img src={staticFile(r.img)} style={{ width: WIN.w, height: WIN.h, objectFit: 'cover', objectPosition: 'top' }} />
              </Win>
            </AbsoluteFill>
          );
        })}

        {/* AI slop piles on; the last (the portfolio) lands where the folio beat takes it, and is struck through */}
        {SLOPS.map((r) => {
          const at = ws('h01', r.word); if (t < at) return null;
          const s = slam(t, at, 0.14);
          return (
            <AbsoluteFill key={r.id} style={{ transformOrigin: `540px ${CY}px`, transform: `translate(${r.dx}px, ${r.dy}px) rotate(${r.r}deg)` }}>
              <Win url={r.url} dark={false} style={{ transform: `scale(${s.s}) rotate(${s.r}deg)` }}><Clip id={r.id} s={t - at} /></Win>
            </AbsoluteFill>
          );
        })}
        </AbsoluteFill>
        {t >= tZero ? (() => {
          const s = slam(t, tZero, 0.16);
          return (
            <AbsoluteFill style={{ transformOrigin: `540px ${CY}px`, transform: 'rotate(-1.2deg)' }}>
              <div style={{ position: 'absolute', left: WIN.x, top: WIN.y - WIN.bar, width: WIN.w, height: WIN.h + WIN.bar, transformOrigin: '50% 50%', transform: `scale(${s.s}) rotate(${s.r}deg)` }}>
                <Win url="kabir-dev.ai-slop · our example" dark={false} style={{ left: 0, top: 0 }}><Clip id="slop_niche_portfolio" s={Math.min(1.5, t - tZero)} /></Win>
              </div>
              <Strike p={easeOutCubic(invLerp(tSlop - 0.05, tSlop + 0.26, t))} {...STRIKE} />
            </AbsoluteFill>
          );
        })() : null}
      </Stage>
      {/* a soft vignette so the desk reads as lit */}
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(130% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)' }} />
    </AbsoluteFill>
  );
};

/** the haveli window shrinks into its deck slot (x 780, y 900, roll -4, half size) on "aur flex karo" */
function deckShrink(t: number, tDeck: number) {
  const p = easeInOutCubic(invLerp(tDeck, tDeck + 0.32, t));
  return ` translate(${(780 - 540) * p}px, ${(900 - CY) * p}px) scale(${lerp(1, 0.5, p)}) rotate(${-4 * p}deg)`;
}
