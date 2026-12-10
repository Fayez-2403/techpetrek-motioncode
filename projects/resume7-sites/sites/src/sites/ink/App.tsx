// Ghat Notes: a slow travel & food journal of India's river ghats at first light (site `ink`).
// Built with MengTo/Skills: animate-ink-landscapes (hero), paint-ink-on-scroll (boats), reveal-ink-on-hover (kettles),
// staggered-word-reveal (headings), book-serif-index (the index). Fonts self-hosted; plates logged in ASSETS.md.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady, onTourStart } from '@/lib/tour';
import HeroInk from './HeroInk';
import PaintOnScroll from './PaintOnScroll';
import InkHover from './InkHover';
import './ink.css';

addCollection(solar as never);

function Words({ text, base = 0 }: { text: string; base?: number }) {
  // staggered-word-reveal: words only, 0.07 s stagger, 20 px rise; the sentence stays readable to assistive tech
  let i = 0;
  return (
    <span aria-label={text}>
      {text.split(/(\s+)/).map((p, k) => (p.trim() ? <span key={k} className="w" aria-hidden="true" style={{ ['--i' as string]: i++, ['--d' as string]: `${base}s` }}>{p}</span> : p))}
    </span>
  );
}

const ENTRIES = [
  { no: '14', t: 'Assi, 5:10 a.m.', dish: 'kachori-sabzi, and chai left on the step to cool', place: 'Assi Ghat, Varanasi', river: 'Ganga', min: 9, cur: true },
  { no: '13', t: "The ferryman's flask", dish: 'poha with sev, eaten standing up', place: 'Ahilya Ghat, Maheshwar', river: 'Narmada', min: 7 },
  { no: '12', t: 'Bells before the bathers', dish: 'aloo puri from a cart that knows the time', place: 'Har Ki Pauri, Haridwar', river: 'Ganga', min: 11 },
  { no: '11', t: 'Ram Ghat in fog', dish: 'sabudana khichdi and a second glass of tea', place: 'Ram Ghat, Ujjain', river: 'Shipra', min: 6 },
  { no: '10', t: 'After the rain at Ramkund', dish: 'misal, far too early and far too hot', place: 'Ramkund, Nashik', river: 'Godavari', min: 8 },
  { no: '09', t: 'Malaiyo, at last', dish: 'a clay cup of malaiyo before the sun took it', place: 'Dashashwamedh Ghat, Varanasi', river: 'Ganga', min: 10 },
];

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const [inkAll, setInkAll] = useState(false);

  // readiness: fonts + every plate decoded + the hero's first WebGL frame
  const ready = useMemo(() => {
    const left = new Set(['hero', 'boats', 'kettles']);
    const fonts = Promise.all([
      document.fonts.load('340 176px "GN Newsreader"'), document.fonts.load('italic 300 96px "GN Newsreader"'),
      document.fonts.load('400 15px "GN Switzer"'), document.fonts.load('500 15px "GN Switzer"'), document.fonts.load('400 40px "GN Tiro"', 'घाट'),
    ]).then(() => document.fonts.ready);
    const done = (k: string) => () => { left.delete(k); if (!left.size) fonts.then(() => requestAnimationFrame(() => markReady())); };
    return { hero: done('hero'), boats: done('boats'), kettles: done('kettles') };
  }, []);

  const heroBoxes = useCallback(() => {
    const el = root.current; if (!el) return [];
    return [...el.querySelectorAll<HTMLElement>('[data-reserve]')].map((n) => [n.getBoundingClientRect(), Number(n.dataset.reserve) || 0.06] as [DOMRect, number]);
  }, []);

  useEffect(() => {
    registerTour({
      duration: 9,
      note: 'ink draws under the headline -> scroll to the essay while the boats ink -> cursor sweeps the kettle plate -> the index',
      keys: [
        { t: 0, y: 0, mx: 0.80, my: 0.88 },
        { t: 2.45, y: 0, mx: 0.78, my: 0.84 },
        { t: 3.55, y: '#essay', dy: -40, mx: 0.83, my: 0.78 },
        { t: 5.0, y: '#essay', dy: -40, mx: 0.62, my: 0.70 },
        { t: 5.6, y: '#kettle-plate', dy: 120, mx: 0.30, my: 0.62 },
        { t: 6.2, mx: 0.17, my: 0.34 },
        { t: 6.75, mx: 0.26, my: 0.55 },
        { t: 7.35, mx: 0.47, my: 0.36 },
        { t: 7.85, mx: 0.60, my: 0.30, y: '#kettle-plate', dy: 120 },
        { t: 8.55, y: '#index', dy: -36, mx: 0.66, my: 0.56 },
        { t: 9.0, y: '#index', dy: -36, mx: 0.68, my: 0.58 },
      ],
    });
    const el = root.current!;
    const off = onTourStart(() => el.classList.add('go'));
    // scroll-position reveals, checked every frame (no IntersectionObserver one-shots)
    let raf = 0;
    const tick = () => {
      if (el.classList.contains('go')) {
        const vh = innerHeight;
        el.querySelectorAll<HTMLElement>('[data-rv]:not(.in)').forEach((n) => { if (n.getBoundingClientRect().top < vh * 0.94) n.classList.add('in'); });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { off(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="gn" ref={root}>
      <header className="gn-nav">
        <a className="gn-mark" href="#top" aria-label="Ghat Notes, home"><span className="gn-chop" aria-hidden="true">घ</span>Ghat <i>Notes</i></a>
        <nav className="gn-links" aria-label="Sections">
          <a href="#essay">Entries</a><a href="#kettles">Kitchens</a><a href="#index">Index</a><a href="#foot">The walker</a>
        </nav>
        <a className="gn-sub" href="#foot">Letters by email <Icon icon="solar:arrow-right-up-linear" width={16} /></a>
      </header>

      <section className="gn-hero" id="top" aria-label="Entry No. 14">
        <div className="gn-draw">
          <HeroInk onReady={ready.hero} boxes={heroBoxes} />
        </div>
        <div className="gn-hero-copy">
          <span className="lbl hero-in fade" style={{ ['--d' as string]: '.05s' }} data-reserve="0.05">No. 14 · Winter 2026 · Assi Ghat, Varanasi</span>
          <h1 className="gn-h1" aria-label="Every ghat has a kettle.">
            <span className="ln" data-reserve="0.17"><Words text="Every ghat" base={0.15} /></span>
            <span className="ln" data-reserve="0.17"><Words text="has a kettle." base={0.29} /></span>
          </h1>
        </div>
        <div className="gn-stand hero-in fade" style={{ ['--d' as string]: '.9s' }} data-reserve="0.02">
          <p>A slow journal of India's river steps at first light: what gets cooked, poured and said on the ghats before the
            city wakes. One walker, one notebook, a new entry each new moon.</p>
          <a className="gn-read" href="#essay">Read No. 14, Assi at 5:10 a.m. <Icon icon="solar:arrow-right-linear" width={18} /></a>
          <p className="gn-cap"><b>Plate I.</b> After William Daniell, <i>Bramha and Nursingdara Ghat, Varanasi</i>, 1788–89
            (Yale Center for British Art, public domain). Ink proof traced from it in code.</p>
        </div>
        <div className="gn-sun" aria-hidden="true" data-reserve="0.1">
          <svg viewBox="0 0 100 100">
            <defs>
              <filter id="gn-rough" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
              </filter>
              <mask id="gn-press"><rect width="100" height="100" fill="white" />
                <filter id="gn-speck"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="5" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.32" /></filter>
                <rect width="100" height="100" filter="url(#gn-speck)" fill="black" />
              </mask>
            </defs>
            <g className="gn-stamp" filter="url(#gn-rough)" mask="url(#gn-press)">
              <circle cx="50" cy="50" r="46" fill="#cf3b25" />
              <text x="50" y="63" textAnchor="middle" fontFamily="GN Tiro" fontSize="38" fill="#f1eadc">घाट</text>
            </g>
          </svg>
        </div>
      </section>

      <section className="gn-essay" id="essay" aria-labelledby="essay-h">
        <span className="gn-folio" aria-hidden="true">Entry 14 · page 1</span>
        <article className="gn-essay-main">
          <span className="lbl fade" data-rv>No. 14 · Assi Ghat, Varanasi · 9 minutes</span>
          <h2 className="gn-h2 wr" id="essay-h" data-rv><Words text="Assi," /> <em><Words text="5:10 a.m." base={0.1} /></em></h2>
          <div className="gn-body fade" data-rv style={{ ['--d' as string]: '.25s' }}>
            <p><span className="sc">The kachori man</span> at the top of the steps lights his coals before the first bell. By the
              time the boatmen have untied their ropes his oil is loud, and there is a queue of four: a priest, a student with
              wet hair, a woman carrying marigolds in a steel tin, and me.</p>
            <p>Nobody says much at this hour. The river is the colour of weak tea and the stone is still cold enough to feel through
              your soles. A boy goes down with a brass lota and comes back up with it full, and for a minute that is the whole city.</p>
            <p>I came for the light and stayed for breakfast: two plates of kachori-sabzi, a jalebi too hot to hold, and chai in a
              clay cup that I set on the step to cool while I wrote this down.</p>
          </div>
        </article>
        <aside className="gn-essay-side">
          <PaintOnScroll src="/ink/plates/boats_ink.png" alt="Ink drawing of wooden boats moored nose to nose, a pigeon lifting off above them." onReady={ready.boats} />
          <p className="gn-figcap">Plate II. The boats wait nose to nose below the steps. Ink proof traced in code from a photograph of
            docked boats in Varanasi by Maryada Sai Indra Reddy (CC0).</p>
          <div className="gn-margin fade" data-rv>
            <span className="dot" aria-hidden="true" />
            <p>Kachori-sabzi, two plates, ₹60. Ask for it without onion and the sabzi comes back with more potato.</p>
            <span className="lbl">Margin, p. 1</span>
          </div>
        </aside>
      </section>

      <section className="gn-kettle" id="kettles" aria-labelledby="kettle-h">
        <div id="kettle-plate">
          <InkHover color="/ink/plates/kettles_color.webp" ink="/ink/plates/kettles_ink.webp" all={inkAll}
            alt="Two dented aluminium chai kettles on a single gas flame at a tea stall." onReady={ready.kettles} />
        </div>
        <div className="gn-kettle-side">
          <span className="lbl fade" data-rv>From the kitchen notes</span>
          <h2 className="gn-h2 wr" id="kettle-h" data-rv><Words text="Two kettles," /> <em><Words text="one flame." base={0.14} /></em></h2>
          <p className="fade" data-rv style={{ ['--d' as string]: '.3s' }}>The stalls I trust keep two going at once: one for the tea, one for the milk that waits beside it. Run a finger
            across the plate and the photograph gives way to the drawing underneath, line for line.</p>
          <button className="gn-btn" type="button" aria-pressed={inkAll} onClick={() => setInkAll((v) => !v)}>
            <Icon icon="solar:pen-new-round-linear" width={18} />{inkAll ? 'Show the photograph' : 'Show the ink proof'}
          </button>
          <p className="gn-figcap" style={{ marginTop: 28 }}>Plate III. A chai stall, New Delhi. Photograph by Shubham Sharma (CC0);
            the ink proof is traced from it in code and registered to it.</p>
        </div>
      </section>

      <section className="gn-index" id="index" aria-labelledby="index-h">
        <div className="gn-rail">
          <h2 id="index-h" className="wr" data-rv><Words text="The" /> <em><Words text="Index" base={0.07} /></em></h2>
          <ul aria-label="Entries by river">
            <li className="on"><span>All rivers</span><span>14</span></li>
            <li><span>Ganga</span><span>08</span></li><li><span>Narmada</span><span>02</span></li>
            <li><span>Shipra</span><span>02</span></li><li><span>Godavari</span><span>02</span></li>
          </ul>
        </div>
        <ol className="gn-list">
          {ENTRIES.map((e, k) => (
            <li key={e.no} className={`gn-row fade${e.cur ? ' cur' : ''}`} data-rv style={{ ['--d' as string]: `${k * 0.06}s` }}>
              <span className="no">No. {e.no}</span>
              <a className="t" href="#essay">{e.t}<i>{e.dish}</i></a>
              <span className="pl">{e.place}<small>{e.river}</small></span>
              <span className="min">{e.min} min</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="gn-foot" id="foot">
        <p className="gn-foot-big">Ghat <em>Notes</em></p>
        <div className="gn-foot-row">
          <small>Written and walked by one person, one river town at a time. Plates are drawn in code from public-domain and CC0
            originals, credited where they appear.</small>
          <form onSubmit={(e) => e.preventDefault()} aria-label="Get the next entry by email">
            <input type="email" placeholder="you@example.com" aria-label="Email address" />
            <button type="submit">Send the next entry <Icon icon="solar:arrow-right-linear" width={18} /></button>
          </form>
        </div>
      </footer>
    </div>
  );
}
