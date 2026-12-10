// Barish K1: product page for a fictional glass-keycap keyboard. Three.js hero built in code (scene.ts), rain beads (rain.ts).
import './barish.css';
import { useEffect, useRef, useState } from 'react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady, onTourStart } from '@/lib/tour';
import { createBarish, type FrameState, type Clock } from './scene';

addCollection(solar);

const WORD = 'barish';
const LABELS: [string, string][] = [
  ['Glass cap', 'frosted, acid-etched legend'],
  ['Top housing', 'clear polycarbonate'],
  ['Stem', 'linear, 45 gf'],
  ['Spring', 'stainless steel'],
  ['Bottom housing', '3-pin, hot-swap'],
];
const SPECS: [string, string, string][] = [
  ['Layout', '75 %, function row, rotary knob', '82 keys'],
  ['Keycaps', 'Frosted glass, acid-etched legends', ''],
  ['Case', 'CNC 6063 aluminium, bead-blasted graphite', ''],
  ['Size', 'Width, depth, height at the back', '326 × 139 × 34 mm'],
  ['Typing angle', 'Built into the case', '5.3°'],
  ['Mount', 'Gasket, FR4 plate', ''],
  ['Switches', 'Barish Linear, hot-swap, 3-pin', '45 gf'],
  ['Travel', 'To bottom-out', '3.6 mm'],
  ['Splash rating', 'Assembled board', 'IPX4'],
  ['Connection', 'USB-C, 2.4 GHz, Bluetooth 5.3', ''],
  ['Battery', 'Backlight off: about 60 hours', '4,000 mAh'],
  ['Weight', 'Without cable', '1.86 kg'],
];

function Words({ text }: { text: string }) {
  return <span aria-label={text}>{text.split(' ').map((w, i) => <span key={i} aria-hidden className="w" style={{ ['--i' as string]: i }}>{w}{i < text.split(' ').length - 1 ? ' ' : ''}</span>)}</span>;
}

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const specs = useRef<HTMLElement>(null);
  const [cart, setCart] = useState(0);
  const [sw, setSw] = useState<'linear' | 'tactile'>('linear');

  useEffect(() => {
    registerTour({
      duration: 9,
      note: 'drops bead while the camera settles; the cursor leans the board as the keys type BARISH; scroll lifts the H key off its switch, then the spec sheet',
      keys: [
        { t: 0, y: 0, mx: 0.5, my: 0.64 },
        { t: 2.3, mx: 0.54, my: 0.62 },
        { t: 3.35, mx: 0.86, my: 0.55 },
        { t: 4.6, mx: 0.82, my: 0.57 },
        { t: 5.0, y: 0, mx: 0.68, my: 0.6 },
        { t: 6.7, y: 940, mx: 0.66, my: 0.56 },
        { t: 7.35, y: 940 },
        { t: 9.0, y: '#specs', dy: 30, mx: 0.72, my: 0.62 },
      ],
    });
    const clock: Clock = { started: false, t0: 0 };
    const off = onTourStart(() => { clock.started = true; clock.t0 = performance.now(); root.current?.classList.add('is-on'); });
    let api: Awaited<ReturnType<typeof createBarish>> | null = null;
    let dead = false;
    const apply = (s: FrameState) => {
      const r = root.current; if (!r) return;
      r.style.setProperty('--x', s.explode.toFixed(4));
      r.style.setProperty('--xo', Math.min(1, Math.max(0, (s.explode - 0.55) / 0.3)).toFixed(4));
      s.letters.forEach((l, i) => {
        const el = letters.current[i]; if (!el) return;
        el.style.setProperty('--p', l.press.toFixed(4));
        el.style.setProperty('--l', l.lit > 0 ? '1' : '0');
        el.style.setProperty('--hot', Math.max(0, (l.lit - 0.3) / 0.7).toFixed(4));
      });
      const c = s.labels[s.labels.length - 1];
      r.style.setProperty('--sx', `${c.x.toFixed(0)}px`); r.style.setProperty('--sy', `${c.y.toFixed(0)}px`);
      s.labels.forEach((l, i) => {
        const el = labels.current[i]; if (!el) return;
        const col = c.x + 210;   // labels hang in one column right of the stack, leader lines run out to it
        el.style.transform = `translate(${(l.x + 8).toFixed(1)}px, ${(l.y - 11).toFixed(1)}px)`;
        el.style.setProperty('--len', `${Math.max(28, col - l.x - 8).toFixed(0)}px`);
        el.style.opacity = l.on.toFixed(3);
      });
      const sp = specs.current;
      if (sp && !sp.classList.contains('in') && sp.getBoundingClientRect().top < innerHeight * 0.92) sp.classList.add('in');
    };
    (async () => {
      await Promise.all([document.fonts.load('680 200px Archivo'), document.fonts.load('600 18px Archivo')]);
      if (dead || !canvas.current) return;
      api = await createBarish(canvas.current, clock, apply);
      if (dead) { api.dispose(); return; }
      await api.firstFrame;
      await document.fonts.ready;
      markReady();
    })();
    return () => { dead = true; off(); api?.dispose(); };
  }, []);

  const add = () => setCart((c) => c + 1);

  return (
    <div className="barish" ref={root}>
      <section className="b-stage" id="top" aria-label="Barish K1">
        <div className="b-sticky">
          <h1 className="b-title" aria-label="barish">
            {WORD.split('').map((c, i) => <span key={i} aria-hidden className="ch" ref={(el) => { letters.current[i] = el; }}>{c}</span>)}
          </h1>
          <canvas className="b-canvas" ref={canvas} aria-hidden />
          <div className="b-scrim" aria-hidden />
          <header className="b-nav">
            <a className="b-mark" href="#top">barish <small>K1</small></a>
            <nav aria-label="Sections"><a href="#switch">Switch</a><a href="#specs">Specs</a><a href="#order">Order</a></nav>
            <a className="b-cartlink" href="#order" aria-label={`Cart, ${cart} items`}><span className={cart ? 'dot on' : 'dot'} /> Cart <b className="tn">{cart}</b></a>
          </header>
          <div className="b-aside b-fade">
            <p className="b-in" style={{ ['--d' as string]: '0.25s' }}><strong>Barish K1</strong> is a 75 % keyboard with frosted-glass keycaps on a machined aluminium case.</p>
            <p className="b-in" style={{ ['--d' as string]: '0.4s' }}>Rain beads on the glass and runs off the edges. The keys under it keep typing.</p>
          </div>
          <div className="b-buy b-fade">
            <div className="b-price tn b-in" style={{ ['--d' as string]: '0.55s' }}>₹18,490<small>incl. GST, free shipping in India</small></div>
            <button className="b-cta b-in" style={{ ['--d' as string]: '0.7s' }} onClick={add}>
              <Icon icon="solar:cart-large-minimalistic-linear" aria-hidden /> Add to cart
            </button>
          </div>
          <div className="b-note b-fade"><span className="b-in" style={{ ['--d' as string]: '0.9s' }}><Icon icon="solar:arrow-down-linear" aria-hidden /> Scroll to lift a key</span></div>
          <div className="b-explain" id="switch">
            <h2>Lift a key.</h2>
            <p>Each glass cap sits on a <strong>linear switch in a clear housing</strong>, so the light under it reaches the frosted glass. The sockets are hot-swap: every switch pulls out by hand.</p>
          </div>
          {LABELS.map(([b, s], i) => <div key={b} className="b-label" ref={(el) => { labels.current[i] = el; }} style={{ opacity: 0 }}><b>{b}</b><span>{s}</span></div>)}
        </div>
      </section>

      <section className="b-specs" id="specs" ref={specs} aria-labelledby="specs-h">
        <div className="b-specs-head">
          <h2 id="specs-h"><Words text="Spec sheet" /></h2>
          <p>Machined from one block of 6063 aluminium and finished in bead-blasted graphite. These are the numbers for the board in the box.</p>
        </div>
        <dl className="b-ledger">
          {[0, 1].map((col) => (
            <div key={col}>
              {SPECS.slice(col * 6, col * 6 + 6).map(([k, d, v], i) => (
                <div className="b-row" key={k} style={{ ['--i' as string]: i + col * 2 }}><dt>{k}</dt><dd>{d}</dd><dd className="v">{v}</dd></div>
              ))}
            </div>
          ))}
        </dl>
        <div className="b-order" id="order">
          <div className="big">₹18,490<small>Barish K1, graphite, with 82 glass caps. Incl. GST, free shipping in India.</small></div>
          <div className="b-pick">
            <div className="b-seg" role="group" aria-label="Switch">
              <button aria-pressed={sw === 'linear'} onClick={() => setSw('linear')}>Linear<span>45 gf</span></button>
              <button aria-pressed={sw === 'tactile'} onClick={() => setSw('tactile')}>Tactile<span>55 gf</span></button>
            </div>
            <button className="b-cta" onClick={add}><Icon icon="solar:cart-large-minimalistic-linear" aria-hidden /> Add to cart</button>
            <div className="b-added" aria-live="polite">{cart ? `Added. ${cart} in your cart, ${sw} switches.` : ''}</div>
          </div>
        </div>
      </section>

      <footer className="b-foot">
        <p className="huge" aria-hidden>barish</p>
        <div className="meta"><span><em lang="hi">बारिश</em> (barish): rain, in Hindi and Urdu.</span><span>A design study. Barish K1 is not a shipping product.</span></div>
      </footer>
    </div>
  );
}
