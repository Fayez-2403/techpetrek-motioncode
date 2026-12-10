// The rangoli is drawn by the real p5.js (instance mode, unmodified library), ring by ring, as a pure function of u (0..1):
// draw(u) repaints the whole p5 canvas from scratch, so any seek gives the same pixels.
import p5 from 'p5';

const COL = { pink: [242, 140, 184], yellow: [244, 211, 94], mint: [142, 227, 200], lilac: [185, 163, 242], white: [243, 241, 234], sky: [134, 197, 244], peach: [246, 167, 127] };
export function makeRangoli(size = 720) {
  return new Promise((res) => {
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-99999px;top:0;width:1px;height:1px;overflow:hidden'; document.body.appendChild(host);
    new p5((p) => { p.setup = () => { p.pixelDensity(1); const c = p.createCanvas(size, size); p.noLoop(); res({ canvas: c.elt, draw: (u) => paint(p, u, size) }); }; p.draw = () => {}; }, host);
  });
}
function paint(p, u, S) {
  const k = S / 720, ring = (a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  p.clear(); p.push(); p.translate(S / 2, S / 2); p.scale(k);
  const petals = (n, r, w, h, col, a, off = 0) => { const m = Math.floor(n * a + 1e-6); for (let i = 0; i < m; i++) { p.push(); p.rotate((p.TWO_PI * i) / n + off); p.translate(0, -r); p.fill(...col); p.ellipse(0, 0, w, h); p.pop(); } };
  p.noStroke();
  const a0 = ring(0.0, 0.14); if (a0 > 0) { p.fill(...COL.yellow); p.circle(0, 0, 84 * a0); p.fill(...COL.peach); p.circle(0, 0, 40 * a0); }
  petals(8, 78, 46, 92, COL.pink, ring(0.1, 0.32));
  const a2 = ring(0.28, 0.5); if (a2 > 0) { const m = Math.floor(12 * a2); for (let i = 0; i < m; i++) { p.push(); p.rotate((p.TWO_PI * i) / 12 + p.PI / 12); p.translate(0, -158); p.fill(...COL.mint);
    p.beginShape(); p.vertex(0, -46); p.bezierVertex(30, -14, 22, 30, 0, 40); p.bezierVertex(-22, 30, -30, -14, 0, -46); p.endShape(p.CLOSE); p.fill(...COL.white); p.circle(0, 6, 12); p.pop(); } }
  petals(16, 236, 30, 64, COL.lilac, ring(0.46, 0.7));
  const a4 = ring(0.66, 0.86); if (a4 > 0) { const m = Math.floor(48 * a4); for (let i = 0; i < m; i++) { const th = (p.TWO_PI * i) / 48; p.fill(...(i % 2 ? COL.white : COL.yellow)); p.circle(Math.cos(th) * 290, Math.sin(th) * 290, i % 2 ? 12 : 16); } }
  const a5 = ring(0.82, 1.0); if (a5 > 0) { p.noFill(); p.stroke(...COL.sky); p.strokeWeight(10); const m = Math.floor(24 * a5); for (let i = 0; i < m; i++) { const th = (p.TWO_PI * i) / 24; p.arc(Math.cos(th) * 330, Math.sin(th) * 330, 60, 60, th - p.HALF_PI, th + p.HALF_PI); } p.noStroke(); }
  p.pop();
}
