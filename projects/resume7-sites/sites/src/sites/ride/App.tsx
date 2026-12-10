// High Pass: nine-day motorbike tours, Manali to Leh (a fictional company, built as a design demo).
// Hero: an endless Three.js ride built in code (MengTo/Skills 3d/endless-riding-parallax, 3d/scroll-fisheye-dolly-zoom,
// 3d/ride-particles-and-clouds, 3d/3d-sky-background, 3d/control-camera-lenses). Scrolling widens a rider-locked
// fisheye, and the headline's width axis widens with it. Below: the route's real altitude profile draws itself.
import './ride.css';
import { useEffect, useRef } from 'react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import gsap from 'gsap';
import { registerTour, markReady, onTourStart, isCapture } from '@/lib/tour';
import { RideWorld, lehKm } from './scene/World';
import { STOPS, DAYS, ROUTE_KM, kmAt, dayAt, altAt, DEPARTURES } from './data';

addCollection(solar as never);

const DOLLY = 760;   // px of scroll that take the lens from normal (w = 0) to wide (w = 1)
const PIN = 1100;    // px of scroll the itinerary stays pinned while the route draws

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const fmt = (n: number) => Math.round(n).toLocaleString('en-IN');

function Words({ text }: { text: string }) {
  const ws = text.split(' ');
  return (<><span className="sr-only">{text}</span><span aria-hidden="true">{ws.map((w, i) => <span key={i}><span className="w">{w}</span>{i < ws.length - 1 ? ' ' : ''}</span>)}</span></>);
}

function Stone({ h = 30 }: { h?: number }) {   // the brand mark: an Indian highway km stone, yellow-topped
  return (
    <svg width={(h * 22) / 30} height={h} viewBox="0 0 22 30" aria-hidden="true">
      <path d="M1.2 11 A9.8 9.8 0 0 1 20.8 11 Z" fill="#f2c21b" />
      <rect x="1.2" y="11" width="19.6" height="16.6" fill="#f6f0e5" />
      <rect x="0" y="27.6" width="22" height="2.4" fill="#f6f0e5" opacity="0.55" />
      <rect x="5" y="16" width="12" height="2" fill="#111c33" /><rect x="7" y="21" width="8" height="2.4" fill="#111c33" />
    </svg>
  );
}

// ---------- the stage profile ----------
const CW = 1328, CH = 350, PL = 74, PR = 24, PT = 52, PB = 40;
const X = (km: number) => PL + (km / ROUTE_KM) * (CW - PL - PR);
const Y = (alt: number) => PT + ((5600 - alt) / (5600 - 1500)) * (CH - PT - PB);
const linePts = STOPS.map((s) => `${X(s.km).toFixed(1)},${Y(s.alt).toFixed(1)}`).join(' ');
const areaPts = `${X(0)},${CH - PB} ${linePts} ${X(ROUTE_KM)},${CH - PB}`;

function Profile({ clipRef, markRef, dropRef, readRef, readGRef, labelRefs }: { clipRef: React.RefObject<SVGRectElement | null>; markRef: React.RefObject<SVGGElement | null>; dropRef: React.RefObject<SVGLineElement | null>; readRef: React.RefObject<SVGTextElement | null>; readGRef: React.RefObject<SVGGElement | null>; labelRefs: React.RefObject<(SVGGElement | null)[]> }) {
  const labelled = STOPS.map((s, i) => ({ s, i })).filter(({ s }) => s.label !== 'none');
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label="Altitude profile of the Leh–Manali Highway from Manali (1,950 m) over Baralacha La (4,850 m), Lachulung La (5,059 m) and Tanglang La (5,328 m) to Leh (3,500 m), 430 km">
      <defs><clipPath id="hp-drawn"><rect ref={clipRef} x="0" y="-40" width="0" height={CH + 80} /></clipPath></defs>
      {[2000, 3000, 4000, 5000].map((a) => (
        <g key={a}>
          <line x1={PL} x2={CW - PR} y1={Y(a)} y2={Y(a)} stroke="rgba(246,240,229,0.13)" strokeDasharray="2 6" />
          <text x={PL - 14} y={Y(a) + 5} textAnchor="end" className="tnum" fill="rgba(246,240,229,0.58)" style={{ font: '500 14px "HP Archivo"' }}>{fmt(a)} m</text>
        </g>
      ))}
      {[0, 100, 200, 300, 400].map((k) => (
        <text key={k} x={X(k)} y={CH - 10} textAnchor="middle" className="tnum" fill="rgba(246,240,229,0.58)" style={{ font: '500 14px "HP Archivo"' }}>{k} km</text>
      ))}
      <polyline points={linePts} fill="none" stroke="rgba(246,240,229,0.3)" strokeWidth="1.5" strokeDasharray="3 5" />
      <g clipPath="url(#hp-drawn)">
        <polygon points={areaPts} fill="#183a74" />
        <polyline points={linePts} fill="none" stroke="#f6f0e5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {labelled.map(({ s, i }) => {
        const x = X(s.km), y = Y(s.alt), up = s.label === 'up';
        const anchor = s.km === 0 ? 'start' : s.km === ROUTE_KM ? 'end' : 'middle';
        return (
          <g key={i} ref={(el) => { labelRefs.current![i] = el; }} style={{ opacity: 0 }}>
            <circle cx={x} cy={y} r={s.pass ? 5 : 4} fill={s.pass ? '#f6f0e5' : '#10295a'} stroke="#f6f0e5" strokeWidth="2" />
            {up ? (
              <>
                <g transform={`translate(${x - 17}, ${y - 52})`}>{['#2f62b0', '#eee9dd', '#c23a2e', '#2e8a57', '#e8b923'].map((c, j) => <rect key={j} x={j * 7} y={j % 2 ? 1 : 0} width="6" height="8" fill={c} />)}</g>
                <text x={x} y={y - 26} textAnchor={anchor} fill="#f6f0e5" style={{ font: '600 17px "HP Archivo"' }}>{s.name} <tspan className="tnum" fill="rgba(246,240,229,0.72)" style={{ fontWeight: 500 }}>{fmt(s.alt)} m</tspan></text>
              </>
            ) : (
              <text x={x + (anchor === 'start' ? -4 : 0)} y={y + 30} textAnchor={anchor} fill="#f6f0e5" stroke="#183a74" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" style={{ font: '600 16px "HP Archivo"' }}>{s.name} <tspan className="tnum" fill="rgba(246,240,229,0.66)" style={{ fontWeight: 500 }}>{fmt(s.alt)} m</tspan></text>
            )}
          </g>
        );
      })}
      <g ref={markRef}>
        <line ref={dropRef} x1="0" y1="10" x2="0" y2="200" stroke="#f2c21b" strokeWidth="1.5" strokeDasharray="3 4" />
        <circle r="7" fill="#f2c21b" stroke="#10295a" strokeWidth="3" />
      </g>
      <g ref={readGRef} transform={`translate(${PL}, 0)`} style={{ opacity: 0 }}>
        <g transform="scale(0.72)"><path d="M1.2 11 A9.8 9.8 0 0 1 20.8 11 Z" fill="#f2c21b" /><rect x="1.2" y="11" width="19.6" height="17" fill="#f6f0e5" /></g>
        <text ref={readRef} x="26" y="19" className="tnum" fill="#f2c21b" style={{ font: '700 24px "HP Anybody"', fontVariationSettings: "'wdth' 96" }}>km 0 · 1,950 m</text>
      </g>
    </svg>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const ledeRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const inviewRef = useRef<HTMLParagraphElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const mmRef = useRef<HTMLSpanElement>(null);
  const odoRef = useRef<HTMLSpanElement>(null);
  const daysRef = useRef<HTMLElement>(null);
  const daysHeadRef = useRef<HTMLHeadingElement>(null);
  const clipRef = useRef<SVGRectElement>(null);
  const markRef = useRef<SVGGElement>(null);
  const readRef = useRef<SVGTextElement>(null);
  const readGRef = useRef<SVGGElement>(null);
  const dropRef = useRef<SVGLineElement>(null);
  const labelRefs = useRef<(SVGGElement | null)[]>([]);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerTour({
      duration: 9,
      note: 'ride + title, the lens widens on scroll (rider-locked dolly zoom), then the route profile draws',
      keys: [
        { t: 0, y: 0, mx: 0.78, my: 0.86 },
        { t: 1.35, mx: 0.15, my: 0.735 },
        { t: 2.7, mx: 0.155, my: 0.738 },
        { t: 3.0, y: 0 },
        { t: 3.5, mx: 0.6, my: 0.62 },
        { t: 5.5, y: DOLLY },
        { t: 6.05, y: DOLLY },
        { t: 6.9, y: '#days', dy: 0 },
        { t: 9, y: '#days', dy: -PIN, ease: 'linear' },
        { t: 9.0, mx: 0.64, my: 0.8 },
      ],
    });
    gsap.ticker.lagSmoothing(0);
    const reduce = !isCapture && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let world: RideWorld | null = null, disposed = false, raf = 0;
    let started = false, t0 = 0, lastNow = -1, w = 0;
    const words = (el: Element | null) => (el ? Array.from(el.querySelectorAll<HTMLElement>('.w')) : []);
    const headWords = words(headRef.current), inWords = words(inviewRef.current), dayHeadWords = words(daysHeadRef.current);
    const revealHeads = Array.from(document.querySelectorAll<HTMLElement>('.hp [data-rv]')).map((el) => ({ el, ws: words(el) }));
    const strip = stripRef.current ? Array.from(stripRef.current.children) as HTMLElement[] : [];

    (async () => {
      await Promise.all([
        document.fonts.load('900 100px "HP Anybody"'), document.fonts.load('700 40px "HP Anybody"'),
        document.fonts.load('400 20px "HP Archivo"'), document.fonts.load('600 20px "HP Archivo"'),
        document.fonts.load('600 64px "HP Khand"', 'लेह LEH 150 NH 3'),
      ]);
      await document.fonts.ready;
      if (disposed) return;
      try {
        const wd = new RideWorld(canvasRef.current!, { latin: '"HP Khand"', deva: '"HP Khand"' });
        const st = stageRef.current!;
        wd.resize(st.clientWidth, st.clientHeight);
        await wd.init();
        world = wd;
        world.frame(0, 0);   // the first rendered frame exists before we say ready
      } catch (e) { console.warn('WebGL unavailable, showing the static stage', e); world = null; }
      markReady();
    })();

    const offStart = onTourStart(() => {
      started = true; t0 = performance.now();
      if (reduce) return;
      const tl = gsap.timeline();
      tl.from(words(ledeRef.current), { y: 16, opacity: 0, duration: 0.7, stagger: 0.022, ease: 'power3.out' }, 0.2)
        .from(ctaRef.current!.children, { y: 14, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.62)
        .from(hudRef.current!.children, { y: 10, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.8);
    });

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = lastNow < 0 ? 0 : Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
      const time = started && !reduce ? (now - t0) / 1000 : 0;
      const vh = window.innerHeight, sy = window.scrollY;

      // ---- hero: the lens width follows the scroll, eased with elapsed time ----
      const target = reduce ? 0 : clamp(sy / DOLLY);
      w += (target - w) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - w) < 1e-4) w = target;
      const we = ease(w);
      headWords.forEach((el, i) => {
        const inn = reduce ? 1 : easeOut(clamp((time - i * 0.09) / 1.4));
        const wi = ease(clamp((w * 1.18 - i * 0.07) / 1.0));
        el.style.fontVariationSettings = `'wdth' ${(52 + 14 * inn + 74 * wi).toFixed(2)}`;
        if (i === 2) el.style.marginLeft = `${(0.24 + 0.36 * wi).toFixed(3)}em`;   // the word space widens with the letters
      });
      if (ledeRef.current) { ledeRef.current.style.opacity = String(1 - clamp((we - 0.06) / 0.3)); ledeRef.current.style.translate = `0 ${(-24 * clamp(we / 0.4)).toFixed(1)}px`; }
      if (ctaRef.current) { ctaRef.current.style.opacity = String(1 - clamp((we - 0.1) / 0.3)); ctaRef.current.style.pointerEvents = we > 0.3 ? 'none' : ''; }
      inWords.forEach((el, i) => { const e = easeOut(clamp((w - 0.32 - i * 0.022) / 0.25)); el.style.opacity = String(e); el.style.translate = `0 ${((1 - e) * 14).toFixed(1)}px`; });
      if (world) {
        const heroVisible = sy < vh + DOLLY + 4;
        if (heroVisible) {
          const st = stageRef.current!; world.resize(st.clientWidth, st.clientHeight);
          world.frame(time, w);
        }
        if (mmRef.current) mmRef.current.textContent = String(Math.round(world.rig.focalMM()));
        if (odoRef.current) odoRef.current.textContent = lehKm(world.travel).toFixed(1);
      }

      // ---- itinerary: heading words rise as it arrives, then the route draws through the pin ----
      const days = daysRef.current;
      if (days) {
        const top = days.getBoundingClientRect().top;
        const arrive = reduce ? 1 : clamp((vh * 0.92 - top) / (vh * 0.62));
        dayHeadWords.forEach((el, i) => { const e = easeOut(clamp(arrive * 1.5 - i * 0.14)); el.style.opacity = String(e); el.style.translate = `0 ${((1 - e) * 46).toFixed(1)}px`; });
        const p = reduce ? 1 : clamp(-top / PIN);
        const km = kmAt(p), alt = altAt(km);
        if (clipRef.current) clipRef.current.setAttribute('width', (X(km) + 2).toFixed(1));
        if (markRef.current) { markRef.current.setAttribute('transform', `translate(${X(km).toFixed(1)}, ${Y(alt).toFixed(1)})`); markRef.current.style.opacity = String(clamp(arrive * 2 - 0.6)); }
        if (dropRef.current) dropRef.current.setAttribute('y2', (CH - PB - Y(alt)).toFixed(1));   // down to the axis, clear of the labels above
        if (readGRef.current) readGRef.current.style.opacity = String(clamp(arrive * 2 - 0.6));
        if (readRef.current) {
          // only sourced numbers: the km along the route and the altitude of the nearest real stop (never an interpolated height)
          const near = STOPS.find((st) => Math.abs(st.km - km) < 4), next = STOPS.find((st) => st.km >= km) ?? STOPS[STOPS.length - 1];
          readRef.current.textContent = near ? `km ${Math.round(km)} · ${near.name}, ${fmt(near.alt)} m` : `km ${Math.round(km)} · next: ${next.name}, ${fmt(next.alt)} m`;
        }
        STOPS.forEach((s, i) => { const el = labelRefs.current[i]; if (!el) return; const e = clamp((km - s.km + 8) / 8) * clamp(arrive * 2 - 0.5); /* fully in when the line reaches the stop */ el.style.opacity = String(e); el.style.translate = `0 ${((1 - e) * 8).toFixed(1)}px`; });
        const d = dayAt(p);
        strip.forEach((el, i) => { const on = i + 1 === d, past = i + 1 < d; el.style.opacity = on ? '1' : past ? '0.7' : '0.55'; el.style.borderTopColor = on ? '#f2c21b' : past ? 'rgba(246,240,229,0.5)' : ''; el.style.borderTopWidth = on ? '3px' : '1px'; el.style.paddingTop = on ? '14px' : '16px'; });
      }
      // ---- section headings below: word by word as each arrives ----
      for (const { el, ws } of revealHeads) {
        const top = el.getBoundingClientRect().top;
        const e0 = reduce ? 1 : clamp((vh * 0.95 - top) / (vh * 0.5));
        ws.forEach((x, i) => { const e = easeOut(clamp(e0 * 1.6 - i * 0.12)); x.style.opacity = String(e); x.style.translate = `0 ${((1 - e) * 40).toFixed(1)}px`; });
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { disposed = true; cancelAnimationFrame(raf); offStart(); world?.dispose(); };
  }, []);

  return (
    <div className="hp">
      <section className="hp-hero" style={{ height: `calc(100vh + ${DOLLY}px)` }} id="top">
        <div className="hp-stage" ref={stageRef} style={{ background: 'linear-gradient(#153a7c, #3f74b8 38%, #c9c3c0 56%, #b08458 57%, #8d6542)' }}>
          <canvas ref={canvasRef} role="img" aria-label="A rider on a loaded adventure motorbike crossing a high plateau at golden hour: a straight road, a yellow-topped milestone, prayer flags and snow peaks." />
          <div className="hp-scrim" aria-hidden="true" />
          <nav className="hp-nav" aria-label="Main">
            <a className="hp-mark" href="#top" aria-label="High Pass, home"><Stone /><span>High Pass</span></a>
            <div className="hp-links"><a href="#days">The route</a><a href="#days">Nine days</a><a href="#included">What's included</a><a href="#dates">Dates</a></div>
            <a className="hp-btn" href="#dates" style={{ padding: '12px 18px 12px 20px' }}>Hold a seat <Icon icon="solar:arrow-right-linear" width={19} /></a>
          </nav>
          <h1 className="hp-head disp" ref={headRef}>
            <span className="sr-only">Manali to Leh</span>
            <span aria-hidden="true"><span className="w">Manali</span><br /><span className="w">to</span><span className="w">Leh</span></span>
          </h1>
          <p className="hp-lede" ref={ledeRef}><Words text="Nine days on the 428 km Leh–Manali Highway, over five passes to Tanglang La at 5,328 m. Eight riders, a mechanic, and a van with oxygen behind you." /></p>
          <div className="hp-cta" ref={ctaRef}>
            <a className="hp-btn" href="#dates">Hold a seat for June 2027 <Icon icon="solar:arrow-right-linear" width={20} /></a>
            <a className="hp-textlink" href="#days">See the nine days <Icon icon="solar:arrow-down-linear" width={18} /></a>
          </div>
          <p className="hp-inview" ref={inviewRef} aria-hidden="true"><Words text="In view: the More Plains, a plateau at about 4,700 m where the highway runs flat for some 40 km between Pang and Tanglang La." /></p>
          <div className="hp-hud" ref={hudRef}>
            <div>
              <div className="lbl"><Icon icon="solar:mouse-minimalistic-linear" width={18} /> Scroll to widen the lens</div>
              <div className="val tnum"><span ref={mmRef}>37</span><small>mm</small></div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="lbl" style={{ justifyContent: 'flex-end' }}>To Leh, by the milestones</div>
              <div className="val tnum"><span ref={odoRef}>150.0</span><small>km</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="hp-days" id="days" ref={daysRef} style={{ height: `calc(100vh + ${PIN}px)` }} aria-labelledby="days-h">
        <div className="hp-pin">
          <h2 className="disp" id="days-h" ref={daysHeadRef}><Words text="Nine days," /><br /><Words text="one road north." /></h2>
          <p className="intro">The line is the highway itself: height above sea level against distance from Manali, stop by stop, from the route table on Wikipedia's Leh–Manali Highway page. Scroll, and it rides.</p>
          <div className="hp-chart"><Profile clipRef={clipRef} markRef={markRef} dropRef={dropRef} readRef={readRef} readGRef={readGRef} labelRefs={labelRefs} /></div>
          <div className="hp-strip" ref={stripRef}>
            {DAYS.map((d) => (
              <div className="d" key={d.n}><div className="n tnum">DAY {String(d.n).padStart(2, '0')}</div><div className="t">{d.title}</div><div className="l">{d.line}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="hp-paper" id="included" aria-labelledby="inc-h">
        <h2 className="disp" id="inc-h" data-rv><Words text="Everything but" /><br /><Words text="the altitude." /></h2>
        <div className="hp-cols">
          <ul className="hp-list">
            {[
              ['solar:wheel-linear', 'A 400 cc adventure tourer each', 'serviced before every departure, with panniers and crash bars.'],
              ['solar:gas-station-linear', 'Fuel for the whole route', 'carried in the van across the long stretch without pumps.'],
              ['solar:bed-linear', 'Eight nights', 'two in Manali, two in Jispa, one in a Sarchu camp, three in Leh.'],
              ['solar:chef-hat-linear', 'Breakfast and dinner', 'every day; lunch at the dhabas on the way.'],
              ['solar:wrench-linear', 'A ride lead and a mechanic', 'on their own bikes, at the front and the back.'],
              ['solar:delivery-linear', 'A support van', 'with your bags, spares, a first-aid kit and medical oxygen.'],
            ].map(([ic, b, t]) => (
              <li key={b}><Icon icon={ic} width={26} style={{ marginTop: 1, color: '#2a3550' }} /><span><b>{b}</b>, {t}</span></li>
            ))}
            <li><Icon icon="solar:close-circle-linear" width={26} style={{ marginTop: 1, opacity: 0.5 }} /><span style={{ opacity: 0.75 }}>Not included: flights to Manali and from Leh, travel insurance, lunch.</span></li>
          </ul>
          <div className="hp-price">
            <div style={{ fontWeight: 600 }}>Per rider, on our bike</div>
            <div className="big tnum">₹1,64,000</div>
            <div style={{ opacity: 0.8, maxWidth: 440 }}>₹1,18,000 if you ride your own. Groups of eight. We sleep at Jispa twice before going high, because the plains after Darcha are where altitude sickness starts.</div>
            <a className="hp-btn" href="#dates" style={{ marginTop: 34 }}>Hold a seat <Icon icon="solar:arrow-right-linear" width={20} /></a>
          </div>
        </div>
        <div className="hp-ledger" id="dates">
          <h3 className="disp" data-rv><Words text="Six departures, 2027" /></h3>
          {DEPARTURES.map(([a, b]) => (
            <div className="hp-row" key={a}><span className="dt tnum">{a} – {b}</span><span>9 days, 8 nights</span><span className="tnum">8 seats</span><a href="#dates">Hold a seat <Icon icon="solar:arrow-right-linear" width={18} /></a></div>
          ))}
        </div>
      </section>

      <footer className="hp-foot">
        <p className="big disp" data-rv><Words text="See you on" /><br /><Words text="Tanglang La." /></p>
        <div className="row">
          <div className="small">
            High Pass is a fictional company, made as a design demo. Pass names, altitudes and distances are from Wikipedia: the
            Leh–Manali Highway route table and the articles on each pass. The highway is usually open from early May to October.
          </div>
          <a className="hp-btn" href="#dates">Hold a seat for June 2027 <Icon icon="solar:arrow-right-linear" width={20} /></a>
        </div>
      </footer>
    </div>
  );
}
