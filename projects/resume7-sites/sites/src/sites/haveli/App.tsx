// Haveli Sarang: nine rooms around one courtyard in Jaipur's walled city (site `haveli`).
// Built with MengTo/Skills: design-neoclassical-pages (the Folio I spread, plate + separated foreground for parallax),
// neoclassical-ledger-ui (paper, ink, rules, the bahi-khata ledger with a season switch), masked-reveal (headings and
// the cusped-arch image reveals of the register), number-details (01-03 markers). Plates logged in ASSETS.md.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady, onTourStart } from '@/lib/tour';
import ArchPlate, { archPath } from './ArchPlate';
import Figure from './Figure';
import './haveli.css';

addCollection(solar as never);

function Words({ text, base = 0 }: { text: string; base?: number }) {
  // masked reveal: each word rises through its own overflow mask; the sentence stays whole for assistive tech
  let i = 0;
  return (
    <span aria-label={text}>
      {text.split(/(\s+)/).map((p, k) => (p.trim()
        ? <span key={k} className="mw" aria-hidden="true"><span className="mi" style={{ ['--i' as string]: i++, ['--d' as string]: `${base}s` }}>{p}</span></span>
        : p))}
    </span>
  );
}

const SEASONS = [
  { id: 'winter', name: 'Winter', span: 'Oct–Mar' },
  { id: 'summer', name: 'Summer', span: 'Apr–Jun' },
  { id: 'monsoon', name: 'Monsoon', span: 'Jul–Sep' },
];
const ROOMS = [
  { no: '01', name: 'Jharokha Room', note: 'A carved window over the lane', sleeps: 2, of: 3, rate: [14500, 8900, 10400] },
  { no: '02', name: 'Chowk Room', note: 'Opens straight onto the courtyard', sleeps: 2, of: 4, rate: [11800, 7200, 8600] },
  { no: '03', name: 'Terrace Suite', note: 'Up the stair, beside the roof', sleeps: 3, of: 2, rate: [21000, 13400, 15800] },
];
const ARCH = archPath();

function Rule() {   // a broken ink rule between register entries
  return (
    <svg className="hv-rule" viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6 H318 M332 6.4 H604 M612 5.8 H884 M898 6.2 H1000" stroke="rgba(44,36,27,.32)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
    </svg>
  );
}

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const [season, setSeason] = useState(0);
  const [count, setCount] = useState([1, 0, 1]);
  const [nights, setNights] = useState(3);

  // readiness: fonts + both hero layers + the three register plates decoded
  const ready = useMemo(() => {
    const left = new Set(['plate', 'reg']);
    const fonts = Promise.all([
      document.fonts.load('600 152px "HV Sans"'), document.fonts.load('500 15px "HV Sans"'), document.fonts.load('400 15px "HV Sans"'),
      document.fonts.load('400 31px "HV Serif"'), document.fonts.load('italic 400 31px "HV Serif"'),
      document.fonts.load('400 12px "HV Mono"'), document.fonts.load('400 12px "HV Mono"', '₹'), document.fonts.load('500 12px "HV Mono"'),
    ]).then(() => document.fonts.ready);
    const done = (k: string) => () => { left.delete(k); if (!left.size) fonts.then(() => requestAnimationFrame(() => markReady())); };
    return { plate: done('plate'), reg: done('reg') };
  }, []);

  useEffect(() => {
    const ims = [...root.current!.querySelectorAll<HTMLImageElement>('.hv-arch img')];
    Promise.all(ims.map((im) => im.decode())).then(ready.reg);
  }, [ready]);

  useEffect(() => {
    registerTour({
      duration: 9,
      note: 'heading lands as the arcade settles -> the ledger: cursor to Summer, figures roll, one more night -> scroll the register',
      keys: [
        { t: 0, y: 0, mx: 0.70, my: 0.62 },
        { t: 1.0, mx: 0.80, my: 0.46 },
        { t: 1.95, y: 0, mx: 0.73, my: 0.58 },
        { t: 2.75, y: '#ledger-sheet', dy: 96, mx: 0.64, my: 0.30 },
        { t: 3.3, mx: 0.765, my: 0.172, click: true },
        { t: 3.85, mx: 0.80, my: 0.42 },
        { t: 4.45, mx: 0.570, my: 0.782, click: true },
        { t: 5.15, y: '#ledger-sheet', dy: 96, mx: 0.52, my: 0.80 },
        { t: 6.0, y: '#register', dy: -150, mx: 0.56, my: 0.66, ease: 'inOut' },
        { t: 7.2, y: '#reg-1', dy: 120, mx: 0.62, my: 0.58, ease: 'linear' },
        { t: 8.35, y: '#reg-2', dy: 120, mx: 0.58, my: 0.52, ease: 'linear' },
        { t: 9.0, y: '#reg-2', dy: 40, mx: 0.56, my: 0.50, ease: 'out' },
      ],
    });
    const el = root.current!;
    const off = onTourStart(() => el.classList.add('go'));
    let raf = 0;
    const tick = () => {   // scroll-position reveals checked every frame; the masked-reveal trigger is 82% of the viewport
      if (el.classList.contains('go')) {
        const vh = innerHeight;
        el.querySelectorAll<HTMLElement>('[data-rv]:not(.in)').forEach((n) => { if (n.getBoundingClientRect().top < vh * 0.82) n.classList.add('in'); });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { off(); cancelAnimationFrame(raf); };
  }, []);

  const bump = useCallback((i: number, d: number) => setCount((c) => c.map((v, k) => (k === i ? Math.max(0, Math.min(ROOMS[k].of, v + d)) : v))), []);
  const rooms = count.reduce((a, b) => a + b, 0);
  const sum = ROOMS.reduce((a, r, k) => a + r.rate[season] * count[k], 0) * nights;

  return (
    <div className="hv" ref={root}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <clipPath id="hv-arch" clipPathUnits="objectBoundingBox"><path d={ARCH} /></clipPath>
      </svg>

      <header className="hv-nav">
        <a className="hv-mark" href="#top" aria-label="Haveli Sarang, home">
          <svg viewBox="0 0 22 26" aria-hidden="true"><path d={'M1 25 V11 C1 5 6 1 11 1 C16 1 21 5 21 11 V25'} fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M6 25 V13 C6 9.5 8.3 7 11 7 C13.7 7 16 9.5 16 13 V25" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
          Haveli Sarang
        </a>
        <nav className="hv-links" aria-label="Sections">
          <a href="#register">Rooms</a><a href="#reg-2">Courtyard</a><a href="#reg-3">Kitchen</a><a href="#ledger">Ledger</a>
        </nav>
        <a className="hv-reserve" href="#ledger">Reserve <Icon icon="solar:arrow-right-linear" width={17} /></a>
      </header>

      <section className="hv-hero" id="top" aria-label="Haveli Sarang">
        <div className="hv-hero-copy">
          <span className="mono hero-in fade" style={{ ['--d' as string]: '.2s' }}>Folio I · Old City, Jaipur</span>
          <h1 className="hv-h1 hero-in" aria-label="Nine rooms,">
            <span className="ln"><Words text="Nine" base={-0.9} /></span>
            <span className="ln"><Words text="rooms," base={0.06} /></span>
          </h1>
          <p className="hv-lede hero-in"><Words text="around one courtyard in the walled city, with a kitchen that cooks to the season." base={0.3} /></p>
          <div className="hv-acts hero-in fade" style={{ ['--d' as string]: '1.3s' }}>
            <a className="hv-btn" href="#ledger">Open the ledger <Icon icon="solar:arrow-down-linear" width={17} /></a>
            <span className="hv-from">from <b>₹7,200</b> a night</span>
          </div>
        </div>
        <ArchPlate onReady={ready.plate} />
        <p className="hv-cap"><b>Plate I.</b> Sisodia Rani ka Bagh, Jaipur · photograph Jose Varghese, CC0</p>
      </section>

      <section className="hv-sec" id="ledger" aria-labelledby="ledger-h">
        <div className="hv-ledger">
          <div className="hv-ledger-copy">
            <div className="hv-label fade" data-rv><span className="no">Folio II</span><span className="hair" /><span className="mono">The ledger</span></div>
            <h2 className="hv-h2" id="ledger-h" data-rv><Words text="Kept by" /><br /><Words text="season." base={0.14} /></h2>
            <p className="fade" data-rv style={{ ['--d' as string]: '.25s' }}>The house keeps its rates the way a bahi-khata keeps accounts: by season, line by line. Choose a season,
              the rooms and the nights, and the sum is written out for you.</p>
            <p className="note fade" data-rv style={{ ['--d' as string]: '.35s' }}>Rates are per room, per night, with breakfast in the courtyard.
              Winter runs October to March, summer April to June, the monsoon July to September.</p>
          </div>

          <div className="hv-sheet" id="ledger-sheet">
            <div className="hv-sheet-top">
              <span className="mono">Account of your stay</span>
              <div className="hv-seasons" role="radiogroup" aria-label="Season" style={{ ['--k' as string]: season }}>
                <span className="ind" aria-hidden="true" />
                {SEASONS.map((s, k) => (
                  <button key={s.id} type="button" role="radio" aria-checked={season === k} onClick={() => setSeason(k)}>
                    <b>{s.name}</b><small>{s.span}</small>
                  </button>
                ))}
              </div>
            </div>
            <table className="hv-table">
              <thead>
                <tr><th scope="col">No.</th><th scope="col">Room</th><th scope="col" className="hide-s sl">Sleeps</th><th scope="col" className="r">A night</th><th scope="col" className="r">Rooms</th><th scope="col" className="r">Line</th></tr>
              </thead>
              <tbody>
                {ROOMS.map((r, k) => (
                  <tr key={r.no}>
                    <td className="no">{r.no}</td>
                    <td className="room"><b>{r.name}</b><small>{r.note} · {r.of} in the house</small></td>
                    <td className="hide-s sl" style={{ fontFamily: 'var(--sans)', fontSize: 16, color: 'var(--body)' }}>{r.sleeps}</td>
                    <td className="r rate"><Figure value={r.rate[season]} /></td>
                    <td className="r">
                      <span className="hv-step">
                        <button type="button" aria-label={`One fewer ${r.name}`} disabled={count[k] === 0} onClick={() => bump(k, -1)}><Icon icon="solar:minus-circle-linear" width={22} /></button>
                        <output aria-live="polite">{count[k]}</output>
                        <button type="button" aria-label={`One more ${r.name}`} disabled={count[k] === r.of} onClick={() => bump(k, 1)}><Icon icon="solar:add-circle-linear" width={22} /></button>
                      </span>
                    </td>
                    <td className="r line"><Figure value={r.rate[season] * count[k] * nights} dash /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="hv-sum">
              <div className="hv-nights">
                <span className="mono">Nights</span>
                <span className="hv-step" id="nights">
                  <button type="button" aria-label="One night fewer" disabled={nights === 1} onClick={() => setNights((n) => Math.max(1, n - 1))}><Icon icon="solar:minus-circle-linear" width={22} /></button>
                  <output aria-live="polite">{nights}</output>
                  <button type="button" aria-label="One night more" disabled={nights === 14} onClick={() => setNights((n) => Math.min(14, n + 1))}><Icon icon="solar:add-circle-linear" width={22} /></button>
                </span>
              </div>
              <div className="hv-total">
                <span className="mono">{rooms} {rooms === 1 ? 'room' : 'rooms'} × {nights} {nights === 1 ? 'night' : 'nights'} · {SEASONS[season].name.toLowerCase()}</span>
                <Figure value={sum} className="fig" />
              </div>
            </div>
            <div className="hv-book">
              <p>Held for a day while the house writes back to confirm.</p>
              <button type="button" className="hv-reserve" disabled={rooms === 0}>Reserve these rooms <Icon icon="solar:arrow-right-linear" width={17} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="hv-sec" id="register" aria-labelledby="reg-h">
        <div className="hv-reg-head">
          <div>
            <div className="hv-label fade" data-rv><span className="no">Folio III</span><span className="hair" /><span className="mono">The register</span></div>
            <h2 className="hv-h2" id="reg-h" data-rv><Words text="Rooms, court" /><br /><Words text="and kitchen." base={0.14} /></h2>
          </div>
          <p className="fade" data-rv style={{ ['--d' as string]: '.2s' }}>Three entries from the house register: where you sleep, where the day passes, and where it is cooked.</p>
        </div>
        <div className="hv-entries">
          {[
            { id: 'reg-1', no: '01', label: 'The rooms · 9', h: 'Three kinds of room.', img: '/haveli/plates/reg_rooms.webp', alt: 'A tall wooden window thrown open, with a fanlight above and hills and a town far below.',
              p: 'Three rooms look over the lane through carved windows, four open straight onto the courtyard, and two sit up the stair beside the roof. Each has its own bath and a door that locks with a brass key.',
              c: 'Plate II. A half-arched window over the Aravalli hills. Photograph: Bigul Malayi, CC0.' },
            { id: 'reg-2', no: '02', label: 'The courtyard · 1', h: 'One courtyard.', img: '/haveli/plates/reg_court.webp', alt: 'A stone courtyard enclosed by carved walls, a rounded tower and arched doorways, with potted plants along the edge.',
              p: 'The house is built around it. Breakfast is laid there at eight, the lamps are lit there at dusk, and the shade moves round its walls through the day like the hand of a clock.',
              c: 'Plate III. Entrance court, Bagore-ki-Haveli, Udaipur. Photograph: Apoorvapal, CC0.' },
            { id: 'reg-3', no: '03', label: 'The kitchen · by season', h: 'A seasonal kitchen.', img: '/haveli/plates/reg_kitchen.webp', alt: 'A hand pounding red and green chillies and garlic in a white marble mortar, a wooden spoon beside it.',
              p: 'The kitchen cooks to the ledger’s seasons: ker sangri and bajra roti in winter, a cooling kadhi in the heat, and pakoras when the monsoon comes in.',
              c: 'Plate IV. Chillies and garlic in a marble mortar. Photograph: Rama Khandkar, CC0.' },
          ].map((e, k) => (
            <div key={e.id}>
              {k > 0 && <Rule />}
              <article className={`hv-entry${k === 1 ? ' flip' : ''}`} id={e.id} aria-labelledby={`${e.id}-h`}>
                <div className="gut" aria-hidden="true"><span className="no">{e.no}</span><span className="hair" /></div>
                <figure className="hv-arch" data-rv style={{ margin: 0 }}>
                  <div className="clip"><div className="shape"><img src={e.img} alt={e.alt} decoding="async" /></div></div>
                  <svg className="line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                    <path d={ARCH} fill="none" stroke="rgba(168,132,63,.7)" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="translate(-0.02 -0.016) scale(1.04 1.032)" />
                  </svg>
                </figure>
                <div>
                  <span className="mono fade" data-rv>{e.label}</span>
                  <h3 id={`${e.id}-h`} data-rv><Words text={e.h} base={0.1} /></h3>
                  <p className="fade" data-rv style={{ ['--d' as string]: '.3s' }}>{e.p}</p>
                  <p className="credit fade" data-rv style={{ ['--d' as string]: '.4s' }}>{e.c}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <footer className="hv-foot" id="foot">
        <p className="hv-foot-big" data-rv><Words text="Haveli" /><br /><Words text="Sarang" base={0.12} /></p>
        <div className="hv-foot-row">
          <p className="mono" style={{ margin: 0 }}>Nine rooms · one courtyard · Old City, Jaipur<br />Write to the house and it writes back.</p>
          <form onSubmit={(e) => e.preventDefault()} aria-label="Write to the house">
            <input type="email" placeholder="you@example.com" aria-label="Email address" />
            <button type="submit">Write to us <Icon icon="solar:letter-linear" width={18} /></button>
          </form>
        </div>
      </footer>
    </div>
  );
}
