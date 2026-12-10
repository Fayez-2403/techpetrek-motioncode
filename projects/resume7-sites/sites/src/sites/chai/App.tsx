// Café Mehr: a fictional old Bombay Irani café. Hero = a CC0 chai photo as a Three.js point cloud (cloud.ts).
// Skills: MengTo 3d/hover-particle-dissolve, web-design/ambient-section-particles, staggered-word-reveal, marquee-loop.
import './chai.css';
import { useEffect, useRef } from 'react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady, onTourStart } from '@/lib/tour';
import { createCloud, mulberry32, type Clock, type Layout } from './cloud';

addCollection(solar);

type Item = { en: string; hi?: string; p: number; d?: string };
const BOARD: { h: string; hi: string; items: Item[] }[] = [
  { h: 'Chai & drinks', hi: 'चाय', items: [
    { en: 'Irani chai', hi: 'ईरानी चाय', p: 40, d: 'Brewed strong, the milk boiled in. Served in a glass.' },
    { en: 'Pudina chai', hi: 'पुदीना चाय', p: 45 },
    { en: 'Black coffee', p: 50 },
    { en: 'Lemon soda', p: 60, d: 'Sweet or salted, never both.' },
    { en: 'Raspberry soda', p: 70, d: 'The pink one, from the bottle.' },
  ] },
  { h: 'From the oven', hi: 'भट्टी', items: [
    { en: 'Bun maska', hi: 'बन मस्का', p: 55, d: 'A soft bun split and buttered to order.' },
    { en: 'Brun maska', p: 65, d: 'The crusty one. Same butter.' },
    { en: 'Mawa cake', hi: 'मावा केक', p: 45 },
    { en: 'Khari biscuit', p: 40 },
    { en: 'Nankhatai', p: 30 },
  ] },
  { h: 'From the tawa', hi: 'तवा', items: [
    { en: 'Akuri on toast', p: 160, d: 'Soft spiced eggs, Parsi style.' },
    { en: 'Kheema pav', hi: 'कीमा पाव', p: 210, d: 'Mutton mince, two pav. Gone by nine.' },
    { en: 'Cheese omelette', p: 140 },
    { en: 'Mutton cutlet', p: 180, d: 'Two cutlets, onions, a wedge of lime.' },
  ] },
];
const RULES = [
  'One glass of chai buys the table for an hour. The second glass buys the next.',
  'No combing your hair at the table.',
  'No credit. Not for regulars, and especially not for regulars.',
  'Argue about cricket, but not louder than the radio.',
  'Share the newspaper, and fold it back the way you found it.',
  'Do not move the chairs. They have stood there longer than you have.',
  'No smoking, no spitting, no bargaining.',
  'Pay at the counter. The cashier remembers faces, not orders.',
];
const HOURS: [string, string][] = [
  ['Monday to Saturday', '6:30 am – 11:00 pm'],
  ['Sunday', '7:00 am – 10:00 pm'],
  ['Tawa kitchen', '8:00 am – 10:30 pm'],
  ['Bun maska', 'from 6:30 am, until the buns run out'],
];
const MARQ = ['Irani chai', 'ईरानी चाय', 'Bun maska', 'बन मस्का', 'Kheema pav', 'कीमा पाव', 'Mawa cake', 'मावा केक', 'Akuri on toast', 'Raspberry soda', 'खारी बिस्कुट'];
const MARQ_H = 66;

function Words({ text, base = 0 }: { text: string; base?: number }) {
  const w = text.split(' ');
  // the space sits between the inline-block words, not inside them (an inline-block drops its trailing space)
  return <span aria-label={text}>{w.map((x, i) => <span key={i}><span aria-hidden className="w" style={{ ['--i' as string]: i + base }}>{x}</span>{i < w.length - 1 ? ' ' : ''}</span>)}</span>;
}
const rupee = (n: number) => `₹${n}`;

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const motes = useRef<HTMLCanvasElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    registerTour({
      duration: 9,
      note: 'the chai glass pours itself in from the air; the cursor sweeps the glass and steam peels off and settles back; scroll evaporates the glass and brings in the menu board',
      keys: [
        { t: 0, y: 0, mx: 0.975, my: 0.58 },
        { t: 1.9, mx: 0.965, my: 0.5 },
        { t: 2.45, mx: 0.6, my: 0.3, ease: 'out' },
        { t: 3.4, mx: 0.8, my: 0.52 },
        { t: 4.0, mx: 0.63, my: 0.7 },
        { t: 4.5, mx: 0.93, my: 0.4 },
        { t: 5.3, y: 0 },
        { t: 7.3, y: '#menu', dy: 0, mx: 0.86, my: 0.4 },
        { t: 9.0, y: '#menu', dy: -70, mx: 0.8, my: 0.46 },
      ],
    });
    const clock: Clock = { started: false, t0: 0 };
    const now = () => (clock.started ? (performance.now() - clock.t0) / 1000 : 0);
    const off = onTourStart(() => { clock.started = true; clock.t0 = performance.now(); root.current?.classList.add('is-on'); });

    const layout = (): Layout => {
      const W = innerWidth, H = innerHeight;
      if (W < 820) { const w = Math.min(W * 0.92, 420); const h = (w * 456) / 380; return { x: (W - w) / 2, y: H - MARQ_H - h + 40, w, h }; }
      const h = Math.round(Math.min((H - MARQ_H) * 0.9, 830)); const w = (h * 380) / 456;   // air above the rim for steam
      return { x: W - Math.max(48, W * 0.06) - w, y: H - MARQ_H - h + 6, w, h };
    };

    // ambient section particles (canvas 2D, seeded, a pure function of time): steam motes in the board's margins
    const mrng = mulberry32(0xbada55);
    const M = Array.from({ length: 70 }, () => ({ x: mrng(), ph: mrng(), T: 9 + mrng() * 9, sw: 10 + mrng() * 26, r: 0.8 + mrng() ** 2 * 2.6, a: 0.12 + mrng() * 0.3, w: 0.3 + mrng() * 0.5 }));
    let mctx: CanvasRenderingContext2D | null = null; let mW = 0, mH = 0;
    const sizeMotes = () => {
      const c = motes.current, s = menu.current; if (!c || !s) return;
      const d = Math.min(devicePixelRatio || 1, 1.5); mW = s.clientWidth; mH = s.clientHeight;
      c.width = Math.round(mW * d); c.height = Math.round(mH * d); mctx = c.getContext('2d'); mctx?.setTransform(d, 0, 0, d, 0, 0);
    };
    sizeMotes();
    const ro = new ResizeObserver(sizeMotes); if (menu.current) ro.observe(menu.current);
    let px = -1e4, py = -1e4;
    const onMove = (e: MouseEvent) => { px = e.clientX; py = e.clientY; };
    window.addEventListener('mousemove', onMove);

    let raf = 0;
    const tick = () => {
      const t = now();
      if (track.current) { const half = track.current.scrollWidth / 2; track.current.style.transform = `translate3d(${(-((t * 58) % half)).toFixed(2)}px,0,0)`; }
      root.current?.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.86) el.classList.add('in'); });
      const s = menu.current;
      if (mctx && s) {
        const r = s.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          mctx.clearRect(0, 0, mW, mH);
          for (const m of M) {
            const k = (t / m.T + m.ph) % 1;
            let x = m.x * mW + Math.sin(t * m.w + m.ph * 6.283) * m.sw, y = mH + 20 - k * (mH + 40);
            const dx = x - (px - r.left), dy = y - (py - r.top), dd = dx * dx + dy * dy;
            if (dd < 160 * 160) { const f = (1 - Math.sqrt(dd) / 160) * 22; const l = Math.sqrt(dd) || 1; x += (dx / l) * f; y += (dy / l) * f; }
            const a = m.a * Math.sin(Math.PI * k) ** 1.2;
            mctx.fillStyle = `rgba(239,227,203,${a.toFixed(3)})`;
            mctx.beginPath(); mctx.arc(x, y, m.r, 0, 6.283); mctx.fill();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    let api: Awaited<ReturnType<typeof createCloud>> | null = null; let dead = false;
    (async () => {
      await Promise.all([
        document.fonts.load('400 200px "Rozha One"', 'Café Mehr'), document.fonts.load('400 40px "Rozha One"', 'मेहर ₹'),
        document.fonts.load('400 19px Hind', 'a ₹'), document.fonts.load('500 16px Hind', 'a'), document.fonts.load('600 16px Hind', 'a ₹'),
        document.fonts.load('500 18px Hind', 'ईरानी चाय'),
      ]);
      const imgs = Array.from(root.current?.querySelectorAll('img') ?? []);
      await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
      if (dead) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce && canvas.current) {
        try { api = await createCloud(canvas.current, clock, layout); if (dead) { api.dispose(); return; } await api.firstFrame; root.current?.classList.add('has-gl'); }
        catch { root.current?.classList.remove('has-gl'); }
      }
      await document.fonts.ready;
      markReady();
    })();
    return () => { dead = true; off(); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('mousemove', onMove); api?.dispose(); };
  }, []);

  return (
    <div className="chai" ref={root}>
      <canvas className="c-gl" ref={canvas} aria-hidden />
      <section className="c-hero" id="top" aria-label="Café Mehr">
        <header className="c-nav">
          <a className="c-mark" href="#top"><span className="c-tile" aria-hidden lang="hi">मेहर</span>Café Mehr</a>
          <nav aria-label="Sections"><a href="#menu">Menu</a><a href="#rules">House rules</a><a href="#hours">Hours</a><a href="#find">Find us</a></nav>
        </header>
        <div className="c-hero-copy">
          <p className="c-kicker c-in" style={{ ['--d' as string]: '0.1s' }}>Irani café, Fort, Bombay</p>
          <h1 className="c-h1"><span>Café</span><span>Mehr</span></h1>
          <p className="c-lede c-in" style={{ ['--d' as string]: '0.35s' }}>Chai poured into a glass, bun maska with more butter than bun, and a marble table you can keep for as long as your chai lasts.</p>
          <div className="c-act c-in" style={{ ['--d' as string]: '0.55s' }}>
            <a className="c-cta" href="#menu">See the menu <Icon icon="solar:arrow-right-down-linear" aria-hidden /></a>
            <span className="c-open"><Icon icon="solar:clock-circle-linear" aria-hidden /> Open daily from 6:30 am</span>
          </div>
        </div>
        <img className="c-poster" src="/chai/chai-poster.jpg" alt="A glass of Irani chai on a dark table" />
        <p className="c-cap c-in" style={{ ['--d' as string]: '0.8s' }}><b>Irani chai, <span className="tn">₹40</span> a glass</b><span>Photo: Amit Kumar Singh, CC0</span></p>
        <div className="c-marq" aria-label="Irani chai, bun maska, kheema pav, mawa cake, akuri on toast, raspberry soda">
          <div className="c-track" ref={track} aria-hidden>
            {[0, 1].map((k) => <div className="c-set" key={k}>{MARQ.map((m, i) => <span key={i}><i className="c-chk" />{m}</span>)}</div>)}
          </div>
        </div>
      </section>

      <section className="c-menu" id="menu" ref={menu} aria-labelledby="menu-h">
        <canvas className="c-motes" ref={motes} aria-hidden />
        <header className="c-sec-head" data-reveal>
          <h2 id="menu-h"><Words text="Chai first, then the rest of the board." /></h2>
          <p>Prices in rupees, taxes included. The bun maska is buttered to order and the kheema runs out by nine.</p>
        </header>
        <div className="c-board" data-reveal>
          <div className="c-board-in">
            <div className="c-board-top"><span>Café Mehr, Fort</span><b>Menu</b><span>Rate in ₹</span></div>
            <div className="c-cols">
              {BOARD.map((g, gi) => (
                <div className="c-col" key={g.h}>
                  <h3 style={{ ['--i' as string]: gi * 2 }}>{g.h} <span lang="hi">{g.hi}</span></h3>
                  <ul>
                    {g.items.map((it, i) => (
                      <li key={it.en} style={{ ['--i' as string]: gi * 2 + i + 1 }}>
                        <div className="row"><span className="nm">{it.en}{it.hi && <small lang="hi">{it.hi}</small>}</span><span className="dots" aria-hidden /><span className="pr tn">{rupee(it.p)}</span></div>
                        {it.d && <p>{it.d}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="c-board-foot">Water is free. Ask for the second glass before the first one is empty.</p>
          </div>
        </div>
      </section>

      <section className="c-rules" id="rules" aria-labelledby="rules-h">
        <div className="c-enamel" data-reveal>
          <h2 id="rules-h">House rules</h2>
          <p className="c-enamel-sub">Irani cafés have always hung their rules on the wall. These are ours.</p>
          <ol>{RULES.map((r, i) => <li key={i} style={{ ['--i' as string]: i }}><b className="tn">{i + 1}</b><span>{r}</span></li>)}</ol>
          <p className="c-sign">By order, the management</p>
        </div>
        <figure className="c-plate" data-reveal>
          <img src="/chai/chair-1870.jpg" alt="A bentwood side chair with a cane seat and a scrolled back" width={620} height={900} />
          <figcaption><b>The chair.</b> Bentwood chairs like this one are part of the Irani café look. This one is a side chair by Henry I. Seymour, New York, 1870–78, in hickory and ash. The Met, public domain.</figcaption>
        </figure>
      </section>

      <section className="c-visit" aria-label="Hours and address">
        <div className="c-hours" id="hours" data-reveal>
          <h2>Hours</h2>
          <dl>{HOURS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="tn">{v}</dd></div>)}</dl>
          <p className="c-note">Closed one day a year, on Navroz.</p>
        </div>
        <div className="c-find" id="find" data-reveal>
          <h2>Find us</h2>
          <p className="c-addr">Fort, Mumbai 400 001. Two lanes behind the old Town Hall. Ask anyone for the café with the red tiles.</p>
          <figure className="c-map">
            <div className="c-map-img">
              <img src="/chai/fort-1914.jpg" alt="The Fort area of Bombay on a 1914 Admiralty chart" width={1230} height={1320} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path className="route" d="M40.2 23 L37.4 31.5 L34.6 41.8 L37.6 48.8 L40.6 53.4" /></svg>
              <span className="c-pin" style={{ left: '40.6%', top: '53.4%' }}><i /><b>Café Mehr</b></span>
              <span className="c-from" style={{ left: '41.5%', top: '21.2%' }}>from the station</span>
            </div>
            <figcaption>Port of Bombay, Admiralty chart, 1914 (surveyed 1892–93). Public domain. The café is ours; the streets are real.</figcaption>
          </figure>
        </div>
      </section>

      <footer className="c-foot">
        <div className="c-floor" aria-hidden />
        <p className="huge" aria-hidden>Café Mehr</p>
        <div className="meta"><span><em lang="hi">मेहर</em> (mehar): kindness, from the Persian <i>mehr</i>.</span><span>A design study. Café Mehr is not a real café.</span></div>
      </footer>
    </div>
  );
}
