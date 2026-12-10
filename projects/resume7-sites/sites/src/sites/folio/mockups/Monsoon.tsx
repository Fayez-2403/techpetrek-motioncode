// "Monsoon", Kabir's rain radar for Mumbai: the UI inside the container-scroll tablet. All sample data, labelled as such.
// Map: Natural Earth 1:10m land (public domain) in a real equirectangular projection; locality points from Wikipedia.
// Radar: a dot-matrix of cells (radar data is gridded), a squall band advected ENE, seeded noise, a pure function of time.
import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import geo from '../mumbai.json';
import { fbm, tourTime } from '../lib';

const SIDEBAR = 372, W = 1212 - SIDEBAR, H = 772;
const VB = { w: geo.viewBox[2], h: geo.viewBox[3] };
const S = Math.max(W / VB.w, H / VB.h), OX = (W - VB.w * S) / 2, OY = (H - VB.h * S) / 2;
const [W_LON, S_LAT, E_LON, N_LAT] = geo.bbox;
const K = Math.cos(((S_LAT + N_LAT) / 2) * Math.PI / 180), SX = VB.w / ((E_LON - W_LON) * K);
const lonX = (lon: number) => (lon - W_LON) * K * SX, latY = (lat: number) => (N_LAT - lat) * SX;
const P = geo.places as Record<string, [number, number]>;
const VH = (() => { const x = 0.88, y = -0.4, l = Math.hypot(x, y); return [x / l, y / l]; })(), NP = [-VH[1], VH[0]];
const SPEED = 5.2;   // viewBox units per forecast minute
const minutesAt = (t: number) => 4 + Math.max(0, t) * 3.2;   // forecast minute shown at tour time t

function rainAt(x: number, y: number, m: number) {
  const cx = P.Dadar[0] + VH[0] * SPEED * (m - 18), cy = P.Dadar[1] + VH[1] * SPEED * (m - 18);
  const dx = x - cx, dy = y - cy, s = dx * VH[0] + dy * VH[1], n = dx * NP[0] + dy * NP[1];
  const band = Math.exp(-(s * s) / (2 * 88 * 88)) * (0.45 + 0.55 * Math.exp(-(n * n) / (2 * 380 * 380)));
  const ax = x - VH[0] * SPEED * m * 0.85, ay = y - VH[1] * SPEED * m * 0.85;
  const nz = fbm(ax / 78 + m * 0.012, ay / 78 - m * 0.008);
  const core = Math.exp(-(dx * dx + dy * dy) / (2 * 62 * 62));
  const drizzle = Math.exp(-((s + 170) ** 2) / (2 * 120 * 120)) * 0.5;
  return band * (0.18 + 0.95 * nz) + core * 0.5 * nz + drizzle * nz * 0.75;
}

const NEARBY: [string, string, string, boolean?][] = [
  ['Colaba', 'Light, now', '2'], ['Fort', 'Light in 6 min', '4'], ['Dadar', 'Heavy in 18 min', '24', true], ['Bandra', 'Moderate in 24 min', '11'],
  ['Andheri', 'Moderate in 41 min', '9'], ['Powai', 'Light in 55 min', '3'], ['Thane', 'Dry until 17:30', '0'],
];
const BARS = [3, 4, 6, 14, 22, 26, 24, 21, 17, 12, 9, 8, 7, 6, 5, 4, 4, 3, 2, 2, 1, 1, 0, 0];   // mm/h, 5-min steps from 15:30

export function Monsoon() {
  const cv = useRef<HTMLCanvasElement>(null);
  const head = useRef<HTMLDivElement>(null), headLabel = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr;
    const CELL = 9.5, cols = Math.ceil(VB.w / CELL), rows = Math.ceil(VB.h / CELL);
    let id = 0, last = -999;
    const draw = () => {
      const t = Math.max(0, tourTime()), m = minutesAt(t);
      if (Math.abs(m - last) > 0.02) {
        last = m;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
        ctx.setTransform(S * dpr, 0, 0, S * dpr, OX * dpr, OY * dpr);
        const bands = [new Path2D(), new Path2D(), new Path2D()];
        const g = CELL * 0.74;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const x = i * CELL + CELL / 2, y = j * CELL + CELL / 2, r = rainAt(x, y, m);
          if (r < 0.36) continue;
          bands[r > 0.8 ? 2 : r > 0.56 ? 1 : 0].rect(x - g / 2, y - g / 2, g, g);
        }
        ctx.fillStyle = 'rgba(242,237,228,0.13)'; ctx.fill(bands[0]);
        ctx.fillStyle = 'rgba(242,237,228,0.36)'; ctx.fill(bands[1]);
        ctx.fillStyle = 'rgba(212,255,58,0.92)'; ctx.fill(bands[2]);
        const u = Math.min(1, m / 120);
        if (head.current) head.current.style.left = `${u * 100}%`;
        if (headLabel.current) { const mm = Math.round(m), hh = 15 + Math.floor((30 + mm) / 60), mi = (30 + mm) % 60; headLabel.current.textContent = `+${mm} min · ${hh}:${String(mi).padStart(2, '0')}`; }
      }
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);

  const tf = `translate(${OX} ${OY}) scale(${S})`;
  const lats = [18.9, 19.0, 19.1, 19.2, 19.3], lons = [72.8, 72.9, 73.0, 73.1, 73.2];
  return (
    <div style={{ display: 'flex', height: '100%', fontFamily: 'var(--text)', color: 'var(--ink)' }}>
      <aside style={{ width: SIDEBAR, padding: '30px 30px 26px', background: '#1c1c1a', borderRight: '1px solid var(--line)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--display)', fontWeight: 600, fontSize: 24, letterSpacing: '-0.02em' }}>Monsoon</span>
          <Icon icon="solar:bell-linear" width={20} style={{ color: 'var(--ink2)' }} />
        </div>
        <div className="f-mono" style={{ color: 'var(--ink3)', marginTop: 6 }}>Sample data · 14 Jul, 15:30 IST</div>
        <div style={{ marginTop: 34, fontFamily: 'var(--display)', fontWeight: 500, fontSize: 52, lineHeight: 0.95, letterSpacing: '-0.03em' }}>Dadar</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, fontSize: 18, fontWeight: 500 }}>
          <i style={{ width: 10, height: 10, background: 'var(--live)', borderRadius: 1, display: 'inline-block' }} />Heavy rain in 18 min
        </div>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.45, color: 'var(--ink2)' }}>About 24 mm/h for 40 minutes. Leave before 15:45, or wait until 16:30.</p>
        <div style={{ marginTop: 22, display: 'flex', alignItems: 'flex-end', gap: 3, height: 64 }}>
          {BARS.map((v, i) => <span key={i} style={{ flex: 1, height: Math.max(2, (v / 26) * 64), background: v >= 20 ? 'var(--live)' : v >= 9 ? 'rgba(242,237,228,0.5)' : 'rgba(242,237,228,0.2)', borderRadius: 1 }} />)}
        </div>
        <div className="f-mono f-num" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink3)', marginTop: 8 }}><span>15:30</span><span>16:30</span><span>17:30</span></div>
        <div style={{ marginTop: 26, fontSize: 13, color: 'var(--ink3)', fontWeight: 500 }}>Nearby, mm/h</div>
        <div style={{ marginTop: 6 }}>
          {NEARBY.map(([n, s, v, hot]) => (
            <div key={n} style={{ display: 'grid', gridTemplateColumns: '1fr auto 34px', gap: 12, alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--line)', fontSize: 15 }}>
              <span style={{ fontWeight: 500 }}>{n}</span>
              <span style={{ color: hot ? 'var(--ink)' : 'var(--ink2)', fontSize: 14 }}>{s}</span>
              <span className="f-num" style={{ textAlign: 'right', color: hot ? 'var(--live)' : 'var(--ink3)', fontWeight: hot ? 700 : 400 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: 'var(--ink2)', paddingTop: 14, borderTop: '1px solid var(--line)' }}>
          <span>Alerts for Dadar and Bandra</span>
          <span style={{ width: 36, height: 20, borderRadius: 10, background: 'var(--ink)', position: 'relative' }}><i style={{ position: 'absolute', right: 3, top: 3, width: 14, height: 14, borderRadius: 7, background: '#1c1c1a' }} /></span>
        </div>
      </aside>
      <div style={{ position: 'relative', width: W, height: H, background: '#121211', overflow: 'hidden' }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} aria-hidden>
          <g transform={tf}>
            <path d={geo.land} fill="#22221f" stroke="rgba(242,237,228,0.24)" strokeWidth={1 / S} strokeLinejoin="round" />
            {lats.map((la) => <line key={la} x1={0} x2={VB.w} y1={latY(la)} y2={latY(la)} stroke="rgba(242,237,228,0.06)" strokeWidth={1 / S} />)}
            {lons.map((lo) => <line key={lo} y1={0} y2={VB.h} x1={lonX(lo)} x2={lonX(lo)} stroke="rgba(242,237,228,0.06)" strokeWidth={1 / S} />)}
          </g>
        </svg>
        <canvas ref={cv} style={{ position: 'absolute', inset: 0, width: W, height: H }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} aria-hidden>
          {lats.slice(1, 4).map((la) => <text key={la} x={W - 14} y={OY + latY(la) * S - 6} textAnchor="end" fill="rgba(242,237,228,0.35)" style={{ font: '11px var(--mono)' }}>{la.toFixed(1)}°N</text>)}
          {Object.entries(P).map(([n, [x, y]]) => {
            const sx = OX + x * S, sy = OY + y * S, hot = n === 'Dadar';
            return (
              <g key={n}>
                {hot && <circle cx={sx} cy={sy} r={13} fill="none" stroke="var(--ink)" strokeWidth={1.5} />}
                <circle cx={sx} cy={sy} r={3.2} fill="var(--ink)" />
                <text x={sx + (hot ? 20 : 9)} y={sy + 4.5} fill={hot ? 'var(--ink)' : 'rgba(242,237,228,0.72)'} style={{ font: `${hot ? 600 : 500} ${hot ? 15 : 13}px var(--text)`, paintOrder: 'stroke', stroke: '#121211', strokeWidth: 3 }}>{n}</text>
              </g>
            );
          })}
        </svg>
        <div style={{ position: 'absolute', left: 28, top: 24, display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: 'var(--ink2)' }}>
          <span style={{ color: 'var(--ink)', fontWeight: 500 }}>Radar</span><span className="f-mono">5-min composite · 500 m cells</span>
        </div>
        <div style={{ position: 'absolute', right: 24, top: 20, display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', background: '#1e1e1c', borderRadius: 8, padding: 3, boxShadow: 'inset 0 0 0 1px var(--line)', fontSize: 13, fontWeight: 500 }}>
            <span style={{ padding: '6px 12px', background: 'var(--bg4)', borderRadius: 6 }}>Rain</span><span style={{ padding: '6px 12px', color: 'var(--ink3)' }}>Wind</span>
          </div>
          {['solar:add-linear', 'solar:minus-linear'].map((ic) => <span key={ic} style={{ width: 34, height: 34, display: 'grid', placeItems: 'center', background: '#1e1e1c', borderRadius: 8, boxShadow: 'inset 0 0 0 1px var(--line)', color: 'var(--ink2)' }}><Icon icon={ic} width={16} /></span>)}
        </div>
        <div style={{ position: 'absolute', left: 28, right: 28, bottom: 22, padding: '14px 18px 12px', background: 'rgba(24,24,22,0.94)', borderRadius: 12, boxShadow: 'inset 0 0 0 1px var(--line)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, marginBottom: 12 }}>
            <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center', fontWeight: 500 }}><Icon icon="solar:pause-linear" width={16} />Next 2 hours</span>
            <span style={{ display: 'inline-flex', gap: 16, color: 'var(--ink2)' }}>
              {[['rgba(242,237,228,0.2)', 'Light'], ['rgba(242,237,228,0.5)', 'Moderate'], ['var(--live)', 'Heavy']].map(([c, l]) => <span key={l} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><i style={{ width: 9, height: 9, background: c, borderRadius: 1, display: 'inline-block' }} />{l}</span>)}
            </span>
          </div>
          <div style={{ position: 'relative', height: 26 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 6, height: 2, background: 'var(--line2)' }} />
            {Array.from({ length: 25 }, (_, i) => <span key={i} style={{ position: 'absolute', left: `${(i / 24) * 100}%`, top: i % 3 === 0 ? 1 : 4, width: 1, height: i % 3 === 0 ? 12 : 6, background: 'rgba(242,237,228,0.3)' }} />)}
            <div ref={head} style={{ position: 'absolute', top: -4, left: 0 }}>
              <span style={{ position: 'absolute', left: -1, top: 0, width: 2, height: 22, background: 'var(--live)' }} />
              <span ref={headLabel} className="f-mono f-num" style={{ position: 'absolute', left: 6, top: -3, padding: '1px 6px', background: '#181816', color: 'var(--live)', whiteSpace: 'nowrap' }} />
            </div>
          </div>
          <div className="f-mono f-num" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink3)', marginTop: 2 }}>
            {['Now 15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30'].map((l) => <span key={l}>{l}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
