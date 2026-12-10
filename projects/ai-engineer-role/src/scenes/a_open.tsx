// 0-10 s. Hook: LinkedIn's real 2026 India list counts down 25 -> 2 and locks on AI Engineer on the spoken "AI";
// the real LinkedIn entry slides up as the receipt. Chat: the real ChatGPT start page, a prompt typed in its own box.
// Nahi: that box was one cell of a bigger system: @undefinedKi's 9-concept grid zooms out from its first cell.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, FPS } from '../themes/tokens';
import { at } from '../audio/cue';
import type { SceneProps } from './index';
import { Credit, Finish, Grab, Ground, UKWindow, clamp, easeInCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from './kit';

// LinkedIn Jobs on the Rise 2026, India (published 8 Jan 2026): the ranks exactly as the page lists them
export const LI_TITLES = ['Prompt Engineer', 'AI Engineer', 'Software Engineer', 'Manager of Artificial Intelligence', 'Strategic Advisor', 'Media Buyer',
  'Sales Specialist', 'Behavioural Therapist', 'Veterinarian', 'Solar Consultant', 'Brand Strategist', 'Legal Specialist', 'Cyber Security Specialist',
  'Founder', 'Director of Business Development', 'Wedding Planner', 'Manufacturing Quality Manager', 'Application Specific Integrated Circuit Engineer',
  'Human Resources Manager', 'Sustainability Manager', 'Account Manager', 'Marketing Consultant', 'Urban Designer', 'Commercial Advisor', 'Risk Management Consultant'];

export const Hook: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tAI = at('h01', /^AI$/), tEng = at('h01', /^ENGINEER/);
  const u = clamp(t / tAI), p = lerp(24, 1, 1 - (1 - u) ** 3);           // rank index at the slot: 25 -> 2, decelerating into the lock
  const speed = (69 * (1 - u) ** 2) / tAI;                               // rows per second (derivative of p)
  const lock = easeOutQuint(invLerp(tAI, tAI + 0.32, t));
  const ROW = 128, CY = 700;
  const up = easeOutQuint(invLerp(tAI + 0.15, tAI + 0.6, t));            // the board lifts to make room for the receipt
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1B2233" />
      <AbsoluteFill style={{ opacity: 0.22, transform: `scale(${1.15 + 0.04 * u})`, filter: 'blur(18px)' }}>
        <Img src={staticFile('grabs/linkedin_list.jpg')} style={{ width: 1080, height: 1350, objectFit: 'cover', marginTop: 280 }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', top: 262 - 40 * up, width: 1080, textAlign: 'center', fontFamily: FONT.display, fontWeight: 700, fontStretch: '82%',
        fontSize: 58, color: C.ink, opacity: easeOutCubic(invLerp(-0.25, 0.15, t)), transform: `translateY(${(1 - easeOutQuint(invLerp(-0.25, 0.3, t))) * 30}px)` }}>
        India ke fastest-growing jobs, 2026
      </div>
      <Credit t={t} at={-0.1} y={338 - 40 * up} text="LinkedIn Jobs on the Rise 2026 · India · 8 Jan 2026" />
      {/* the board: a window over the ranked list */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${-150 * up}px)`,
        maskImage: `linear-gradient(180deg, transparent ${CY - 300}px, black ${CY - 170}px, black ${CY + 170}px, transparent ${CY + 300}px)` }}>
        {LI_TITLES.map((title, i) => {
          const d = i - p, y = CY + d * ROW;
          if (Math.abs(d) > 3.2) return null;
          const isAI = i === 1, hot = isAI ? lock : 0;
          const long = title.length > 22;
          return (
            <div key={i} style={{ position: 'absolute', left: 90, width: 900, top: y - 56, height: 112, display: 'flex', alignItems: 'center', gap: 26,
              opacity: clamp(1 - Math.abs(d) * 0.28), filter: `blur(${Math.min(7, speed * 0.22) * (1 - hot)}px)` }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 44, color: isAI && hot > 0.5 ? C.accent : C.ink2, width: 92, textAlign: 'right' }}>#{i + 1}</div>
              <div style={{ fontFamily: FONT.display, fontWeight: 800, fontStretch: long ? '66%' : '76%', fontSize: (long ? 70 : 88) * (1 + 0.16 * hot),
                color: isAI ? `color-mix(in srgb, ${C.accent} ${hot * 100}%, ${C.ink})` : C.ink, whiteSpace: 'nowrap', transformOrigin: '0 50%',
                textShadow: hot ? `0 0 ${36 * hot}px ${C.accent}88` : 'none' }}>{title}</div>
            </div>
          );
        })}
        {/* the slot */}
        <div style={{ position: 'absolute', left: 78, width: 924, top: CY - 66, height: 132, borderRadius: 22, border: `3px solid ${C.accent}`,
          boxShadow: `0 0 ${20 + 40 * lock}px ${C.accent}${lock > 0.5 ? '66' : '22'}, inset 0 0 40px ${C.accent}18`, opacity: 0.6 + 0.4 * lock }} />
      </div>
      {/* the receipt: LinkedIn's own entry for #2, marked on "ENGINEER" */}
      <Grab id="linkedin_ai" t={t} x={70} y={900} w={940} h={380} inAt={tAI + 0.18} zoomAt={tAI + 0.2} zoomDur={0.55} markAt={tEng + 0.2} which={[0, 1]}
        fit={0.94} focusDy={-120} label="2. AI Engineer" />
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Chat: React.FC<SceneProps> = ({ f, t0, n }) => {
  const t = t0 + f / FPS, t1 = t0 + n / FPS;
  const tPr = at('h02', /^prompts/), tQ = at('h02', /^AI$/);
  const typed = 'Mera resume improve karo';
  const k = Math.max(0, Math.min(typed.length, Math.floor((t - tPr) * 17)));
  const caret = Math.floor(t * 2.2) % 2 === 0 || (k > 0 && k < typed.length);
  const out = easeInCubic(invLerp(t1 - 0.32, t1, t));                     // leave: the box falls toward the grid's first cell
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#232838" />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 - 0.55 * out}) translate(${-260 * out}px, ${-330 * out}px)`, transformOrigin: '50% 40%' }}>
        <Grab id="chatgpt" t={t} x={40} y={360} w={1000} h={700} inAt={t0 - 0.05} zoomAt={t0 - 0.05} zoomDur={2.4} markAt={1e9} fit={0.96}
          focus={{ x: 1035, y: 1180, w: 980, h: 240 }}
          from="none" label="Where should we begin?">
          {t >= tPr ? <>
            <div style={{ position: 'absolute', left: 640, top: 1206, width: 760, height: 74, background: '#fff' }} />
            <div style={{ position: 'absolute', left: 658, top: 1216, fontFamily: 'Segoe UI, Inter, sans-serif', fontSize: 33, color: '#0d0d0d', whiteSpace: 'pre' }}>
              {typed.slice(0, k)}{caret ? <span style={{ display: 'inline-block', width: 3, height: 38, background: '#0d0d0d', verticalAlign: -7, marginLeft: 2 }} /> : null}
            </div>
          </> : null}
        </Grab>
      </div>
      {/* "...AI Engineering hai?" the question lands as one lime mark beside the box */}
      <div style={{ position: 'absolute', left: 820, top: 1110, fontFamily: FONT.display, fontWeight: 900, fontSize: 220, color: C.accent,
        opacity: clamp(easeOutQuint(invLerp(tQ, tQ + 0.3, t)) * 1.5) * (1 - out), transform: `scale(${lerp(2.4, 1, easeOutQuint(invLerp(tQ, tQ + 0.34, t)))}) rotate(8deg)`,
        textShadow: `0 0 40px ${C.accent}66` }}>?</div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Nahi: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const W0 = 860, s = W0 / 1080, X = (1080 - W0) / 2, Y = 250;
  const k = easeOutQuint(invLerp(t0, t0 + 0.55, t));
  const ox = X + 204 * s, oy = Y + 341 * s;                                // the "Context engineering" cell centre
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#262B3A" />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${lerp(2.9, 1, k)})`, transformOrigin: `${ox}px ${oy}px` }}>
        <UKWindow t={t} at={t0} from={1.0} box={[0, 0, 1080, 1350]} x={X} y={Y} w={W0} radius={30} />
      </div>
      <Credit t={t} at={t0 + 0.3} y={Y + 1350 * s + 16} text="@undefinedKi · AI Engineering in 9 concepts (X, 3 Dec 2026)" />
      <Finish t={t} />
    </AbsoluteFill>
  );
};
