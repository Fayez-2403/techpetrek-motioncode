// The "before" of the whole reel: one plain, fictional fresher's resume (Kabir Rao, the same fictional person whose
// portfolio is the first demo). Every line is a cliché on purpose. Paper sheet 820 x 1160, Times on white.
import React from 'react';

export const RES = { w: 820, h: 1160 };
const serif = '"Times New Roman", Times, serif';
const H: React.CSSProperties = { fontFamily: serif, fontWeight: 700, fontSize: 25, letterSpacing: 1, borderBottom: '1.5px solid #222', paddingBottom: 3, marginTop: 30 };
const P: React.CSSProperties = { fontFamily: serif, fontSize: 23, lineHeight: 1.38, marginTop: 8, color: '#1a1a1a' };

/** marker loop drawn around the three cliché projects (p 0..1 = stroke drawn) */
const Loop: React.FC<{ p: number }> = ({ p }) => p <= 0 ? null : (
  <svg width={RES.w} height={RES.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <path d="M 292 490 C 424 478, 424 614, 252 616 C 82 618, 42 538, 68 502 C 98 464, 242 466, 322 490" fill="none" stroke="#FF4B26" strokeWidth={9}
      strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
  </svg>
);

export const Resume: React.FC<{ loop?: number }> = ({ loop = 0 }) => (
  <div style={{ position: 'relative', width: RES.w, height: RES.h, background: '#FBFAF6', padding: '70px 74px', boxSizing: 'border-box', color: '#111',
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.035) 100%)' }}>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 60, textAlign: 'center', letterSpacing: 2 }}>KABIR RAO</div>
    <div style={{ fontFamily: serif, fontSize: 22, textAlign: 'center', marginTop: 4 }}>B.Tech (Computer Science) &nbsp;|&nbsp; Pune, Maharashtra</div>
    <div style={H}>CAREER OBJECTIVE</div>
    <div style={P}>To obtain a challenging position in a reputed organization where I can utilize my skills and grow along with the organization.</div>
    <div style={H}>TECHNICAL SKILLS</div>
    <div style={P}>HTML, CSS, JavaScript, React, C++, MS Office</div>
    <div style={H}>PROJECTS</div>
    <div style={P}>1. To-Do List App<br />2. Weather App<br />3. Calculator</div>
    <div style={H}>HOBBIES</div>
    <div style={P}>Reading, Travelling, Listening to music</div>
    <div style={H}>DECLARATION</div>
    <div style={P}>I hereby declare that the above information is true to the best of my knowledge.</div>
    <div style={{ ...P, marginTop: 26, display: 'flex', justifyContent: 'space-between' }}><span>Place: Pune</span><span>(Kabir Rao)</span></div>
    <Loop p={loop} />
  </div>
);
