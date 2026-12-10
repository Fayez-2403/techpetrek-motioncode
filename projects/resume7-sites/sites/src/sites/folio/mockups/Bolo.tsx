// "Bolo", Kabir's Hindi voice keyboard: listening state, a sentence recognised word by word, Devanagari keys in
// varnamala order (the app's own layout, not a claim about any standard). Pure function of tour time.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { tourTime } from '../lib';

const WORDS = ['कल', 'सुबह', 'आठ', 'बजे', 'की', 'लोकल', 'पकड़नी', 'है'];
const ROWS = [
  ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ए', 'ऐ', 'ओ', 'औ'],
  ['क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ', 'ट', 'ठ'],
  ['ड', 'ढ', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ', 'ब'],
  ['भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'स', 'ह'],
];
export const BOLO_W = 464;
const BARS = 34;

export function Bolo({ startAt = 0 }: { startAt?: number }) {
  const [n, setN] = useState(3);
  const wave = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const t = tourTime(), tt = Math.max(0, t);
      const k = t < 0 ? 3 : Math.min(WORDS.length, 3 + Math.floor(Math.max(0, tt - startAt) / 0.42));
      setN((p) => (p === k ? p : k));
      const el = wave.current;
      if (el) for (let i = 0; i < el.children.length; i++) {
        const a = Math.sin(tt * 7.3 + i * 0.62) * 0.5 + Math.sin(tt * 3.1 - i * 0.31) * 0.35 + Math.sin(tt * 11.7 + i * 1.7) * 0.15;
        const env = Math.sin((i / (BARS - 1)) * Math.PI);
        (el.children[i] as HTMLElement).style.height = `${Math.max(3, (0.25 + 0.75 * Math.abs(a)) * env * 30)}px`;
      }
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [startAt]);
  const key = { height: 40, display: 'grid', placeItems: 'center', background: '#232321', borderRadius: 8, fontFamily: 'Hind, var(--text)', fontSize: 20, fontWeight: 500, color: 'var(--ink)', boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.4)' } as const;
  return (
    <div style={{ background: '#141413', borderRadius: 14, boxShadow: 'inset 0 0 0 1px var(--line)', width: BOLO_W, padding: 16, fontFamily: 'var(--text)' }}>
      <div style={{ background: '#1c1c1a', borderRadius: 10, padding: '12px 16px 14px', minHeight: 96 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: 'var(--ink3)' }}>
          <span>To: Aai</span>
          <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: 'var(--live)', fontWeight: 500 }}>Listening · Hindi</span>
        </div>
        <p lang="hi" style={{ margin: '10px 0 0', fontFamily: 'Hind, var(--text)', fontSize: 26, lineHeight: 1.35, fontWeight: 500, color: 'var(--ink)' }}>
          {WORDS.slice(0, n).join(' ')}
          <span style={{ display: 'inline-block', width: 2, height: 26, background: 'var(--live)', marginLeft: 5, verticalAlign: '-4px' }} />
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '10px 4px 10px' }}>
        <div ref={wave} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, height: 32 }}>
          {Array.from({ length: BARS }, (_, i) => <span key={i} style={{ flex: 1, height: 6, background: 'var(--live)', borderRadius: 2 }} />)}
        </div>
        <span className="f-mono" style={{ color: 'var(--ink3)' }}>hi-IN</span>
      </div>
      <div style={{ display: 'grid', gap: 5 }}>
        {ROWS.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 5 }}>
            {r.map((c) => <span key={c} lang="hi" style={key}>{c}</span>)}
            {i === 3 && <span style={{ ...key, color: 'var(--ink2)' }}><Icon icon="solar:backspace-linear" width={20} /></span>}
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.4fr 5fr 1.8fr', gap: 5 }}>
          <span style={{ ...key, fontFamily: 'var(--text)', fontSize: 14, color: 'var(--ink2)' }}>?123</span>
          <span style={{ ...key, background: 'var(--live)', color: '#171715' }}><Icon icon="solar:microphone-3-linear" width={21} /></span>
          <span style={{ ...key, fontSize: 15, color: 'var(--ink3)' }}>हिन्दी · English</span>
          <span style={{ ...key, fontFamily: 'var(--text)', fontSize: 14, color: 'var(--ink2)' }}>Send</span>
        </div>
      </div>
    </div>
  );
}
