// The reel's style tokens: ONE world per reel (copy docs/style_guide.md here). Replace every value for the new look;
// never reuse the previous reel's palette. Base, text, one accent, one secondary accent (rarely more).
export const FPS = 60;
export const W = 1080, H = 1920;
export const C = {
  base: '#121114',     // ground: the dark desk the windows lie on
  ink: '#121114',      // text on paper
  ink2: '#6A655C',     // not-yet-spoken caption words
  accent: '#FF4B26',   // the one accent = marker red, "anti-slop": the strike, the rip, keywords, the send/follow
  accent2: '#EDE7DA',  // bone (rare: labels on the dark)
  card: '#F5F1E8',     // paper: captions, tags, the comment box
  warn: '#E5484D',     // caveats / limits
};
export const FONT = {
  display: 'Archivo, Inter, sans-serif',  // condensed display (variable width 62-125 %)
  ui: 'Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
};
/** hard offset shadow, the house "printed" depth */
export const ink = (d = 6, col = C.ink) => `${d}px ${d}px 0 ${col}`;
/** Instagram 9:16 safe area: keep captions/CTA inside (top 220, bottom 380 for the UI, sides 90) */
export const SAFE = { top: 220, bottom: 1540, left: 90, right: 990 };
