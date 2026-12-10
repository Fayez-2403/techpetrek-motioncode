// tldraw (tldraw/tldraw): the real tldraw SDK, an infinite canvas where the reel gets planned. window.board(step) adds the
// storyboard one piece at a time (frames, sticky notes, arrows, a hand-drawn camera path) so the capture can record it.
import { createRoot } from 'react-dom/client';
import { Tldraw, createShapeId, toRichText } from 'tldraw';
import 'tldraw/tldraw.css';

const steps = [];
const id = (n) => createShapeId(n);
const frame = (n, x, y, name) => ({ id: id(n), type: 'frame', x, y, props: { w: 300, h: 420, name } });
const note = (n, x, y, text, color) => ({ id: id(n), type: 'note', x, y, props: { richText: toRichText(text), color, size: 'm' } });
const arrow = (n, x, y, ex, ey, color) => ({ id: id(n), type: 'arrow', x, y, props: { start: { x: 0, y: 0 }, end: { x: ex, y: ey }, color, size: 'l' } });
const geo = (n, x, y, w, h, kind, color, text) => ({ id: id(n), type: 'geo', x, y, props: { w, h, geo: kind, color, fill: 'semi', richText: toRichText(text || ''), size: 'm' } });

steps.push([frame('f1', 0, 0, '1 · HOOK'), frame('f2', 360, 0, '2 · 17 STATIONS'), frame('f3', 720, 0, '3 · PREMIERE')]);
steps.push([note('n1', 40, 60, 'Ye 17 GitHub repos...', 'yellow')]);
steps.push([geo('g1', 400, 60, 220, 140, 'ellipse', 'violet', 'sketch → scan')]);
steps.push([geo('g2', 400, 230, 220, 140, 'cloud', 'light-green', 'style → animate')]);
steps.push([note('n2', 760, 60, 'Tech pe Trek', 'orange')]);
steps.push([geo('g3', 770, 250, 200, 120, 'star', 'red', 'CTA')]);
steps.push([arrow('a1', 300, 210, 70, 0, 'black'), arrow('a2', 660, 210, 70, 0, 'black')]);
steps.push([{ id: id('d1'), type: 'draw', x: 60, y: 300, props: { color: 'blue', size: 'l', segments: [{ type: 'free', points:
  Array.from({ length: 40 }, (_, k) => ({ x: k * 22, y: 40 * Math.sin(k / 4), z: 0.5 })) }] } }]);

function App() {
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Tldraw hideUi={false} onMount={(editor) => {
        window.editor = editor;
        window.board = (n) => {
          for (let i = 0; i < n && i < steps.length; i++) {
            const fresh = steps[i].filter((s) => !editor.getShape(s.id));
            if (fresh.length) editor.createShapes(fresh);
          }
          editor.zoomToFit({ animation: { duration: 0 } });
          return steps.length;
        };
        window.boardReady = true;
      }} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
