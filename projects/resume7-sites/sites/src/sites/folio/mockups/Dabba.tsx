// "Dabba", Kabir's tiffin route planner: one lunch box's day on the Western line. Station order and codes are real
// (Wikipedia, Western line); the box, its lid code and every time are the app's own sample data.
import { useEffect, useRef } from 'react';
import { tourTime } from '../lib';

const ST: [string, string][] = [
  ['VLP', 'Vile Parle'], ['STC', 'Santacruz'], ['KHAR', 'Khar Road'], ['BA', 'Bandra'], ['MM', 'Mahim Jn'], ['MRU', 'Matunga Rd'], ['DDR', 'Dadar'],
  ['PBHD', 'Prabhadevi'], ['PL', 'Lower Parel'], ['MX', 'Mahalaxmi'], ['MMCT', 'Mumbai Central'], ['GTR', 'Grant Road'], ['CYR', 'Charni Road'], ['MEL', 'Marine Lines'], ['CCG', 'Churchgate'],
];
const MAJOR = new Set(['VLP', 'BA', 'DDR', 'MMCT', 'CCG']);
const LEGS: [string, string, string, boolean?][] = [
  ['09:15', 'Picked up', 'Home, Vile Parle East'], ['09:52', 'Sorted', 'VLP, platform 1 crate'],
  ['10:02', 'On the train', 'Churchgate slow, coach 1', true], ['12:30', 'At the desk', 'Nariman Point, 4th floor'],
];
export const DABBA_W = 688;
const X0 = 34, X1 = DABBA_W - 62, LINE_Y = 78;   // the right margin leaves room for "Churchgate" at 38°
const xAt = (i: number) => X0 + (i / (ST.length - 1)) * (X1 - X0);
const posAt = (t: number) => 6.18 + Math.min(1, Math.max(0, t) / 9) * 0.5;   // station index of the box: past Dadar, toward Prabhadevi

export function Dabba() {
  const dot = useRef<SVGGElement>(null), done = useRef<SVGLineElement>(null);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const x = xAt(posAt(tourTime()));
      dot.current?.setAttribute('transform', `translate(${x} ${LINE_Y})`);
      done.current?.setAttribute('x2', String(x));
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div style={{ background: '#141413', borderRadius: 14, boxShadow: 'inset 0 0 0 1px var(--line)', width: DABBA_W, fontFamily: 'var(--text)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'baseline' }}>
          <span style={{ fontWeight: 700, fontSize: 17 }}>Box 07</span>
          <span className="f-mono" style={{ color: 'var(--ink3)' }}>lid VLP · 4E · 07</span>
        </div>
        <span style={{ display: 'inline-flex', gap: 9, alignItems: 'center', fontSize: 15, fontWeight: 500 }}>
          <i style={{ width: 9, height: 9, background: 'var(--live)', borderRadius: '50%', display: 'inline-block' }} />On the train · desk by 12:30
        </span>
      </div>
      <svg width={DABBA_W} height={178} style={{ display: 'block' }} aria-label="Route from Vile Parle to Churchgate">
        <line x1={X0} x2={X1} y1={LINE_Y} y2={LINE_Y} stroke="rgba(242,237,228,0.22)" strokeWidth={2} strokeDasharray="3 5" />
        <line ref={done} x1={X0} x2={X0} y1={LINE_Y} y2={LINE_Y} stroke="var(--ink)" strokeWidth={2.5} />
        {ST.map(([code, name], i) => {
          const x = xAt(i), big = MAJOR.has(code);
          return (
            <g key={code}>
              <line x1={x} x2={x} y1={LINE_Y - (big ? 7 : 4)} y2={LINE_Y + (big ? 7 : 4)} stroke={big ? 'var(--ink)' : 'rgba(242,237,228,0.55)'} strokeWidth={big ? 2 : 1.25} />
              <text x={x} y={LINE_Y - 16} textAnchor="middle" fill={big ? 'var(--ink)' : 'var(--ink3)'} style={{ font: `${big ? 500 : 400} 11px var(--mono)` }}>{code}</text>
              <text transform={`translate(${x + 3} ${LINE_Y + 20}) rotate(38)`} fill={big ? 'var(--ink2)' : 'var(--ink3)'} style={{ font: `${big ? 500 : 400} 11px var(--text)` }}>{name}</text>
            </g>
          );
        })}
        <g ref={dot} transform={`translate(${xAt(posAt(0))} ${LINE_Y})`}>
          <circle r={12} fill="rgba(212,255,58,0.16)" />
          <circle r={5.5} fill="var(--live)" />
        </g>
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: '1px solid var(--line)' }}>
        {LEGS.map(([t, what, where, now], i) => (
          <div key={t} style={{ padding: '16px 18px 18px', borderLeft: i ? '1px solid var(--line)' : 'none' }}>
            <div className="f-num" style={{ fontFamily: 'var(--mono)', fontSize: 13, color: now ? 'var(--live)' : 'var(--ink3)' }}>{t}</div>
            <div style={{ fontSize: 15, fontWeight: 500, marginTop: 6, color: 'var(--ink)' }}>{what}</div>
            <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2, lineHeight: 1.35 }}>{where}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
