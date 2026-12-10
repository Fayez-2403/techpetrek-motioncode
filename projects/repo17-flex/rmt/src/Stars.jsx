import { AbsoluteFill, useCurrentFrame, interpolate, Easing, staticFile } from 'remotion';
import data from './repos.json';

const font = new FontFace('Archivo', `url(${staticFile('Archivo-VF.ttf')})`);
font.load().then((f) => document.fonts.add(f));

const repos = [...data.repos].sort((a, b) => b.stars - a.stars).slice(0, 8);
const max = repos[0].stars;

export const Stars = () => {
  const f = useCurrentFrame();
  const code = '<Composition id="Stars" fps={30} />';
  const typed = Math.floor(interpolate(f, [0, 18], [0, code.length], { extrapolateRight: 'clamp' }));
  return (
    <AbsoluteFill style={{ background: '#0b0b14', fontFamily: 'Archivo, sans-serif', padding: 36 }}>
      <div style={{ fontFamily: 'monospace', fontSize: 24, color: '#9ad', marginBottom: 14 }}>
        {code.slice(0, typed)}<span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>▍</span>
      </div>
      {repos.map((r, i) => {
        const t0 = 14 + i * 4;
        const w = interpolate(f, [t0, t0 + 26], [0, r.stars / max], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
        const n = Math.round(w * max);
        return (
          <div key={r.repo} style={{ display: 'flex', alignItems: 'center', height: 50, marginBottom: 6 }}>
            <div style={{ width: 210, color: '#f4efe4', fontSize: 22, fontWeight: 800, textAlign: 'right', paddingRight: 14 }}>{r.repo.split('/')[1]}</div>
            <div style={{ height: 34, width: `${w * 600}px`, background: i === 0 ? '#bbdd52' : '#5b8cff', borderRadius: 8 }} />
            <div style={{ color: '#e4fd83', fontSize: 22, fontWeight: 800, paddingLeft: 12 }}>{n.toLocaleString('en-US')} ★</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
