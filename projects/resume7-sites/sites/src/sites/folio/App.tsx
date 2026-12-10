// folio: "Kabir Rao", a design engineer in Pune. His résumé turned into a site that runs. Built with Aceternity UI's free
// components (container-scroll-animation, lens, 3d-card, text-hover-effect), each copied into ./ui and restyled.
import './clock';
import { Fragment, useEffect } from 'react';
import { motion } from 'motion/react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady } from '@/lib/tour';
import { ContainerScroll } from './ui/container-scroll';
import { CardBody, CardContainer, CardItem } from './ui/card-3d';
import { Lens } from './ui/lens';
import { TextHoverEffect } from './ui/text-hover-effect';
import { Monsoon } from './mockups/Monsoon';
import { Dabba } from './mockups/Dabba';
import { Bolo } from './mockups/Bolo';
import { EASE, reduced, useScrollReveal, useTourStarted } from './lib';
import './folio.css';

addCollection(solar as Parameters<typeof addCollection>[0]);

const TOUR = {
  duration: 9,
  note: 'name lands word by word -> scroll, the tablet straightens onto Monsoon -> the Dabba card tilts, the lens follows the train line',
  keys: [
    { t: 0, y: 0, mx: 0.74, my: 0.6 },
    { t: 2.5, y: 0, mx: 0.74, my: 0.6 },
    { t: 5.4, y: '#monsoon-stage', dy: 72, ease: 'inOut' as const },
    { t: 5.85, y: '#monsoon-stage', dy: 72, mx: 0.74, my: 0.6 },
    { t: 6.85, y: '#work-grid', dy: 60, mx: 0.14, my: 0.19 },
    { t: 7.25, mx: 0.13, my: 0.2 },
    { t: 7.75, mx: 0.122, my: 0.47 },
    { t: 8.8, mx: 0.279, my: 0.468 },
    { t: 9, mx: 0.281, my: 0.468, ease: 'out' as const },
  ],
};

const d = (s: number) => (reduced ? 0 : s);

function NameWord({ w, on, delay }: { w: string; on: boolean; delay: number }) {
  return (
    <span className="f-word" aria-hidden>
      <motion.span className="ghost" initial={{ opacity: 1 }} animate={on ? { opacity: 0 } : undefined} transition={{ duration: d(0.5), ease: 'linear', delay: d(delay + 0.95) }}>{w}</motion.span>
      <span className="mask">
        <motion.span className="solid" initial={{ y: reduced ? '0%' : '104%' }} animate={on ? { y: '0%' } : undefined} transition={{ duration: d(1.0), ease: EASE, delay: d(delay) }}>{w}</motion.span>
      </span>
    </span>
  );
}

/** word-by-word rise; the sentence stays readable to assistive tech through aria-label */
function Words({ text, on, delay = 0, stagger = 0.032, dur = 0.72 }: { text: string; on: boolean; delay?: number; stagger?: number; dur?: number }) {
  const words = text.split(' ');
  return (
    <span aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.08em', marginBottom: '-0.08em' }}>
            <motion.span style={{ display: 'inline-block' }} initial={{ y: reduced ? '0%' : '108%' }} animate={on ? { y: '0%' } : undefined} transition={{ duration: d(dur), ease: EASE, delay: d(delay + i * stagger) }}>{w}</motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  );
}

function Fade({ on, delay = 0, y = 14, children, className, style }: { on: boolean; delay?: number; y?: number; children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div className={className} style={style} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : y }} animate={on ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: d(0.7), ease: EASE, delay: d(delay) }}>{children}</motion.div>
  );
}

export default function App() {
  const on = useTourStarted();
  const [workHeadRef, workHeadIn] = useScrollReveal<HTMLDivElement>(on, 0.96);
  const [workRef, workIn] = useScrollReveal<HTMLDivElement>(on, 0.98);
  const [aboutRef, aboutIn] = useScrollReveal<HTMLDivElement>(on, 0.8);
  const [footRef, footIn] = useScrollReveal<HTMLDivElement>(on, 0.85);

  useEffect(() => {
    document.title = 'Kabir Rao, design engineer, Pune';
    document.body.style.background = '#171715';
    registerTour(TOUR);
    const faces = ['600 340px "Clash Display"', '500 92px "Clash Display"', '400 19px Satoshi', '500 19px Satoshi', '700 19px Satoshi', '400 12px "JetBrains Mono"'];
    Promise.all([...faces.map((f) => document.fonts.load(f)), document.fonts.load('500 21px Hind', 'कलसुबह'), document.fonts.load('600 21px Hind', 'क')])
      .then(() => document.fonts.ready)
      .then(() => requestAnimationFrame(() => requestAnimationFrame(() => markReady())));
  }, []);

  return (
    <div className="folio">
      <nav className="f-nav" aria-label="Primary">
        <a className="who" href="#top">Kabir Rao</a>
        <span className="role">Design engineer, Pune</span>
        <span className="links"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></span>
        <a className="cv" href="#resume"><Icon icon="solar:download-minimalistic-linear" width={17} /><span className="f-cvlink">résumé.pdf</span><small>1 page</small></a>
      </nav>

      <header className="f-hero" id="top">
        <div className="f-hero-body">
          <h1 className="f-name" aria-label="Kabir Rao">
            <span className="line"><NameWord w="Kabir" on={on} delay={0.08} /></span>
            <span className="line"><NameWord w="Rao" on={on} delay={0.4} /></span>
          </h1>
          <Fade on={on} delay={1.55} className="f-aside1">
            <span className="f-avail"><i />Taking on new work from January 2027</span>
          </Fade>
          <div className="f-aside2">
            <p className="f-statement">
              <Words on={on} delay={0.95} text="Design engineer in Pune. I draw the interface, then I write the code that ships it:" />{' '}
              <em><Words on={on} delay={1.4} text="a rain radar for Mumbai, a tiffin route planner, a Hindi voice keyboard." /></em>
            </p>
          </div>
        </div>
        <Fade on={on} delay={1.8} y={8} className="f-hero-foot">
          <div className="idx">
            <span><b className="f-num">01</b>Monsoon, rain radar</span>
            <span><b className="f-num">02</b>Dabba, tiffin routes</span>
            <span><b className="f-num">03</b>Bolo, Hindi voice keyboard</span>
          </div>
          <span className="scroll">Scroll to the work<Icon icon="solar:arrow-down-linear" width={16} /></span>
        </Fade>
      </header>

      <section id="work" aria-label="Monsoon">
        <ContainerScroll
          titleComponent={
            <div className="f-cs-head">
              <h2>Monsoon</h2>
              <div className="meta">
                <span className="no">01 / 03</span>
                <p>A rain radar for Mumbai that tells you which street gets wet, and when.</p>
                <dl><dt>Role</dt><dd>Design and front-end</dd><dt>Platform</dt><dd>iPad, web</dd><dt>Year</dt><dd className="f-num">2025</dd></dl>
              </div>
            </div>
          }>
          <Monsoon />
        </ContainerScroll>
      </section>

      <section className="f-work" aria-label="More work">
        <div className="f-work-head" ref={workHeadRef}>
          <h2><Words on={workHeadIn} text="Built end to end, from the first sketch to the shipped code." stagger={0.035} dur={0.6} /></h2>
          <Fade on={workHeadIn} delay={0.25} style={{ gridColumn: '9 / 13' }}><p>Every screen on this page is running code, not a screenshot. Hover a card, and hold the lens over the small print.</p></Fade>
        </div>
        <div className="f-work-grid" id="work-grid" ref={workRef}>
          <Fade on={workIn} delay={0.1} y={40} style={{ gridColumn: '1 / 8' }}>
            <CardContainer divisor={24}>
              <CardBody className="f-card">
                <CardItem translateZ={24}><span className="no">02</span></CardItem>
                <div className="f-card-top">
                  <CardItem translateZ={46}><h3>Dabba</h3></CardItem>
                  <CardItem translateZ={24} className="tags"><span>Android</span><span className="f-num">2024</span><span>Design and build</span></CardItem>
                </div>
                <CardItem translateZ={20}><p className="desc">Plans a tiffin's day across Mumbai's lunch relay: pickup, sorting, the train, the desk.</p></CardItem>
                <CardItem translateZ={64} style={{ marginTop: 26 }}><div className="f-mock"><Lens zoomFactor={2.3} lensSize={176} background="#141413"><Dabba /></Lens></div></CardItem>
              </CardBody>
            </CardContainer>
          </Fade>
          <Fade on={workIn} delay={0.22} y={40} style={{ gridColumn: '8 / 13', marginTop: 48 }}>
            <CardContainer divisor={24}>
              <CardBody className="f-card">
                <CardItem translateZ={24}><span className="no">03</span></CardItem>
                <div className="f-card-top">
                  <CardItem translateZ={46}><h3>Bolo</h3></CardItem>
                  <CardItem translateZ={24} className="tags"><span>iOS and Android</span><span className="f-num">2023</span><span>Design and build</span></CardItem>
                </div>
                <CardItem translateZ={20}><p className="desc">A Hindi voice keyboard that writes what you said in Devanagari, word by word.</p></CardItem>
                <CardItem translateZ={64} style={{ marginTop: 26 }}><div className="f-mock"><Lens zoomFactor={2} lensSize={170} background="#141413"><Bolo startAt={6.6} /></Lens></div></CardItem>
              </CardBody>
            </CardContainer>
          </Fade>
        </div>
      </section>

      <section className="f-about" id="about" ref={aboutRef}>
        <h2><Words on={aboutIn} text="I design for how a city moves, eats and talks." stagger={0.05} /></h2>
        <Fade on={aboutIn} delay={0.25} className="cv">
          <p>Seven years between Figma and the terminal. I prototype in code from day one, so the thing you approve is the thing that ships.</p>
          <table>
            <tbody>
              <tr><td>2025 to now</td><td>Independent design engineer<small>Pune, for teams who need the interface and its front-end</small></td></tr>
              <tr><td>2022 to 2025</td><td>Design engineer, consumer payments app<small>Bengaluru, design system and checkout</small></td></tr>
              <tr><td>2019 to 2022</td><td>Front-end developer, product studio<small>Pune</small></td></tr>
              <tr><td>2015 to 2019</td><td>B.Des, interaction design</td></tr>
              <tr><td>Tools</td><td>Figma, React, TypeScript, Swift, Kotlin, Canvas and WebGL</td></tr>
            </tbody>
          </table>
        </Fade>
      </section>

      <footer className="f-foot" id="contact" ref={footRef}>
        <div className="f-foot-cta">
          <h2><Words on={footIn} text="Got a city-sized problem?" stagger={0.06} /></h2>
          <Fade on={footIn} delay={0.3} className="act">
            <a className="f-btn" href="#contact">Write to Kabir<Icon icon="solar:arrow-right-up-linear" width={18} /></a>
            <a className="f-cvlink" href="#resume" style={{ fontSize: 16, display: 'inline-flex', gap: 8, alignItems: 'center' }}><Icon icon="solar:download-minimalistic-linear" width={16} />résumé.pdf, 1 page</a>
          </Fade>
        </div>
        <div className="f-thover"><TextHoverEffect text="Kabir Rao" play={footIn} /></div>
        <div className="f-legal"><span>Kabir Rao, Pune. A fictional designer, made as a demo.</span><span>Components: Aceternity UI (free), restyled. Map: Natural Earth.</span></div>
      </footer>
    </div>
  );
}
