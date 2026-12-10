// The reel's style tokens: ONE world. Graphite night studio, lit panels; Tech पे Trek brand lime as the one accent
// (logo: lime + purple on black). The three layer colours are @undefinedKi's own row colours (knowledge violet,
// action orange, reliability green), so his grid and our panels read as one system.
export const FPS = 60;
export const W = 1080, H = 1920;
export const C = {
  base: '#0A0B0F',     // ground
  base2: '#141722',    // lit ground
  ink: '#F4F2EC',      // text
  ink2: '#9AA0AE',     // secondary text
  accent: '#C5F03A',   // brand lime: the AI engineer / the point
  accent2: '#8B5CF6',  // brand purple, rare
  card: '#11141C',
  line: 'rgba(255,255,255,0.12)',
  warn: '#FF5D5D',
  k: '#9B8CFF',        // knowledge
  a: '#FF9A5A',        // action
  r: '#59D98E',        // reliability
};
export const FONT = {
  display: 'Archivo, Inter, sans-serif',
  ui: 'Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
};
/** soft lifted shadow for panels in the dark studio */
export const lift = (d = 1) => `0 ${24 * d}px ${70 * d}px rgba(0,0,0,0.55), 0 ${4 * d}px ${14 * d}px rgba(0,0,0,0.4)`;
export const ink = (d = 6, col = '#000') => `${d}px ${d}px 0 ${col}`;
/** Instagram 9:16 safe area: keep captions/CTA inside (top 220, bottom 380 for the UI, sides 90) */
export const SAFE = { top: 220, bottom: 1540, left: 90, right: 990 };
