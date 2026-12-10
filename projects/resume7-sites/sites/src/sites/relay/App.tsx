// relay: "Relay", a flight recorder for AI coding agents (fictional). Built with Magic UI (MIT): terminal, animated-beam,
// animated-list, number-ticker, border-beam, flickering-grid, each copied into ./ui and restyled to paper, ink and
// international orange. Orange means one thing on this page: a step that was recorded.
import './clock';
import { Fragment, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Icon, addCollection } from '@iconify/react';
import solar from '@iconify-json/solar/icons.json';
import { registerTour, markReady } from '@/lib/tour';
import { Terminal, TypingAnimation, AnimatedSpan } from './ui/terminal';
import { AnimatedBeam } from './ui/animated-beam';
import { AnimatedList } from './ui/animated-list';
import { NumberTicker } from './ui/number-ticker';
import { BorderBeam } from './ui/border-beam';
import { FlickeringGrid } from './ui/flickering-grid';
import { REC_AT, REPLAY_TRIGGER, RUN, STEPS, TERM_AT, TOOL_ICON, TOOL_LABEL, TYPE_MS, fireTime, savedTime, stepsDone, type Tool } from './run';
import { EASE, reduced, tourTime, useScrollTrigger, useTourAt, useTourStarted } from './lib';
import './relay.css';

addCollection(solar as Parameters<typeof addCollection>[0]);

const TOUR = {
  duration: 9,
  note: 'terminal types the agent run -> scroll, beams fire tool by tool as the trace streams -> pricing, cursor rests on Team',
  // beats fitted to the reel's voiceover; the run's own timing lives in run.ts
  keys: [
    { t: 0, y: 0, mx: 0.64, my: 0.5 },
    { t: 4.6, y: 0, mx: 0.64, my: 0.5 },
    { t: 5.1, y: '#replay-head', dy: 44, mx: 0.66, my: 0.42 },
    { t: 7.6, y: '#replay-head', dy: 44 },
    { t: 7.7, mx: 0.66, my: 0.42 },
    { t: 8.35, mx: 0.505, my: 0.56 },
    { t: 8.4, y: '#price-head', dy: 44, ease: 'inOut' as const },
    { t: 9, mx: 0.51, my: 0.565, ease: 'out' as const },
  ],
};

const d = (s: number) => (reduced ? 0 : s);

function Words({ text, on, delay = 0, stagger = 0.03, dur = 0.6 }: { text: string; on: boolean; delay?: number; stagger?: number; dur?: number }) {
  const words = text.split(' ');
  return (
    <span aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden>
            <motion.span style={{ display: 'inline-block' }} initial={{ y: reduced ? '0%' : '110%' }} animate={on ? { y: '0%' } : undefined} transition={{ duration: d(dur), ease: EASE, delay: d(delay + i * stagger) }}>{w}</motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  );
}

function Fade({ on, delay = 0, y = 12, children, className, style, id }: { on: boolean; delay?: number; y?: number; children: React.ReactNode; className?: string; style?: React.CSSProperties; id?: string }) {
  return (
    <motion.div id={id} className={className} style={style} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : y }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={{ duration: d(0.6), ease: EASE, delay: d(delay) }}>
      {children}
    </motion.div>
  );
}

/** the headline is set twice: a pale draft, and an inked copy revealed by an orange record head sweeping each line */
function RecordedLine({ children, from, dur, on }: { children: React.ReactNode; from: number; dur: number; on: boolean }) {
  const ink = useRef<HTMLSpanElement>(null), head = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const tick = () => {
      const t = reduced ? 99 : tourTime(), u = Math.min(1, Math.max(0, (t - from) / dur)), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
      if (ink.current) ink.current.style.clipPath = `inset(-10% ${(1 - e) * 100}% -10% 0)`;
      if (head.current) { head.current.style.left = `${e * 100}%`; head.current.style.opacity = u > 0 && u < 1 ? '1' : '0'; }
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, from, dur]);
  return (
    <span className="ln">
      <span className="draft" aria-hidden>{children}</span>
      <span className="inked" ref={ink} style={{ clipPath: 'inset(-10% 100% -10% 0)' }}>{children}</span>
      <span className="head" ref={head} style={{ opacity: 0 }} aria-hidden />
    </span>
  );
}

function useRunState(start: number) {
  const [state, set] = useState({ done: 0, saved: false });
  useEffect(() => {
    if (start < 0) return;
    let raf = 0;
    const tick = () => {
      const t = tourTime(), done = stepsDone(start, t), saved = t >= savedTime(start);
      set((p) => (p.done === done && p.saved === saved ? p : { done, saved }));
      if (!saved) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start]);
  return state;
}

function TraceRow({ i }: { i: number }) {
  const s = STEPS[i];
  return (
    <div className="r-ev">
      <span className="n r-num">{String(i + 1).padStart(2, '0')}</span>
      <span className="ic"><Icon icon={TOOL_ICON[s.tool]} width={18} /></span>
      <span className="what"><b>{s.verb}</b> <span style={{ color: 'var(--ink3)', fontSize: 14 }}>{TOOL_LABEL[s.tool]}</span><code>{s.target}</code></span>
      <span className={`res r-num${s.fail ? ' fail' : ''}`}>{s.meta}</span>
    </div>
  );
}

function ReplayWindow({ start }: { start: number }) {
  const { done, saved } = useRunState(start);
  const graph = useRef<HTMLDivElement>(null), agent = useRef<HTMLDivElement>(null);
  const nodes = { repo: useRef<HTMLDivElement>(null), tests: useRef<HTMLDivElement>(null), db: useRef<HTMLDivElement>(null), browser: useRef<HTMLDivElement>(null) };
  const ph = useRef<HTMLSpanElement>(null), doneBar = useRef<HTMLSpanElement>(null), clock = useRef<HTMLSpanElement>(null), wallRef = useRef<HTMLElement>(null);
  useEffect(() => {   // playhead: interpolate the real run's seconds between recorded steps
    if (start < 0) return;
    let raf = 0;
    const tick = () => {
      const t = tourTime(); let sec = 0;
      for (let i = 0; i < STEPS.length; i++) {
        const a = fireTime(start, i), b = i + 1 < STEPS.length ? fireTime(start, i + 1) : savedTime(start), nx = i + 1 < STEPS.length ? STEPS[i + 1].at : RUN.wall;
        if (t >= a) sec = STEPS[i].at + (nx - STEPS[i].at) * Math.min(1, (t - a) / (b - a));
      }
      const u = (sec / RUN.wall) * 100;
      if (ph.current) ph.current.style.left = `${u}%`;
      if (doneBar.current) doneBar.current.style.width = `${u}%`;
      if (clock.current) clock.current.textContent = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
      if (wallRef.current) wallRef.current.textContent = `${Math.floor(sec / 60)}m ${String(Math.floor(sec % 60)).padStart(2, '0')}s`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start]);

  const last = done > 0 ? STEPS[done - 1] : null;
  const byTool = (tool: Tool) => STEPS.slice(0, done).filter((s) => s.tool === tool);
  const fires = (tool: Tool) => (start < 0 ? [] : STEPS.map((s, i) => (s.tool === tool ? fireTime(start, i) : -1)).filter((x) => x >= 0));
  const tests = byTool('tests').length;
  // the agent sits left; the tools stack on the right in the order the run first calls them
  const NODE_POS: Record<Tool, React.CSSProperties> = { repo: { right: 40, top: 38 }, tests: { right: 40, top: 147 }, db: { right: 40, top: 256 }, browser: { right: 40, top: 365 } };
  return (
    <div className="r-app" role="region" aria-label="Relay trace viewer, sample run">
      <div className="r-app-bar">
        <span className="crumbs"><span className="r-brand" style={{ fontSize: 15 }}><span className="mark" style={{ width: 18, height: 18 }}><i style={{ width: 6, height: 6 }} /></span></span>
          {RUN.repo}<span>/</span>traces<span>/</span><b className="r-mono" style={{ fontSize: 14 }}>{RUN.id}</b><span style={{ marginLeft: 8, color: 'var(--ink2)' }}>{RUN.task}</span></span>
        <span className="acts">
          <span className="r-chip"><Icon icon="solar:branching-paths-up-linear" width={16} />Diff with tr_7d10aa</span>
          <span className="r-chip"><Icon icon="solar:link-linear" width={16} />Share</span>
          <span className="r-chip ink"><Icon icon="solar:play-linear" width={15} />Replay 1×</span>
        </span>
      </div>
      <div className="r-stats">
        <div><small>Steps</small><strong><NumberTicker value={done} stiffness={320} damping={36} /></strong></div>
        <div><small>Tokens</small><strong><NumberTicker value={last ? last.tokens : 0} stiffness={170} damping={26} /></strong></div>
        <div><small>Files changed</small><strong><NumberTicker value={done >= 6 ? 1 : 0} stiffness={320} damping={36} /></strong></div>
        <div><small>Test runs</small><strong><NumberTicker value={tests} stiffness={320} damping={36} /></strong></div>
        <div><small>Wall time</small><strong className="r-num" ref={wallRef}>0m 00s</strong></div>
      </div>
      <div className="r-app-body">
        <div className="r-graph" ref={graph}>
          <FlickeringGrid squareSize={3} gridGap={9} flickerChance={0.6} color="#15130f" maxOpacity={0.09} active={start >= 0} seed={11} />
          {(Object.keys(NODE_POS) as Tool[]).map((tool) => {
            const calls = byTool(tool), hot = last?.tool === tool && !saved;
            const lastCall = calls[calls.length - 1];
            return (
              <div key={tool} ref={nodes[tool]} className="r-node" style={{ ...NODE_POS[tool], boxShadow: hot ? 'inset 0 0 0 1.5px var(--rec), 0 8px 20px -10px rgba(255,79,0,0.45)' : undefined }}>
                <span className="ic" style={hot ? { background: 'var(--rec-dim)', color: 'var(--rec)' } : undefined}><Icon icon={TOOL_ICON[tool]} width={20} /></span>
                <span><span className="t">{TOOL_LABEL[tool]}</span><span className="s" style={{ display: 'block' }}>{lastCall ? `${lastCall.verb} ${lastCall.target}` : 'no calls yet'}</span></span>
                <span className="cnt r-num">{calls.length ? `×${calls.length}` : ''}</span>
              </div>
            );
          })}
          <div className="r-agent" ref={agent} style={{ left: 72, top: 'calc(50% - 66px)' }}>
            <span>
              <Icon icon="solar:cpu-bolt-linear" width={34} />
              <small>{saved ? 'run saved' : last ? `step ${done} of ${STEPS.length}` : 'waiting'}</small>
            </span>
          </div>
          <div className="r-agent-cap" style={{ left: 38, top: 'calc(50% + 82px)' }}>
            agent{last && !saved ? ' is calling' : ''}<b>{saved ? `${STEPS.length} calls, all recorded` : last ? `${TOOL_LABEL[last.tool]} · ${last.verb}` : 'not started'}</b>
          </div>
          {(['repo', 'tests', 'db', 'browser'] as Tool[]).map((tool) => (
            <AnimatedBeam key={tool} containerRef={graph} fromRef={agent} toRef={nodes[tool]} fires={fires(tool)} shape="s" keepLit
              startXOffset={66} endXOffset={-125} duration={0.62} />
          ))}
        </div>
        <div className="r-trace">
          <div className="r-trace-head"><b>Trace</b><span className="r-mono r-num">{done + (saved ? 1 : 0)} {done + (saved ? 1 : 0) === 1 ? 'event' : 'events'} · newest first</span></div>
          <AnimatedList count={done + (saved ? 1 : 0)}>
            {[...STEPS.map((_, i) => <TraceRow key={`s${i}`} i={i} />),
              <div key="saved" className="r-ev saved"><span className="n">··</span><span className="ic"><Icon icon="solar:check-circle-linear" width={18} /></span>
                <span className="what"><b>Run saved</b><code>{STEPS.length} steps · 12,408 tokens · replay with relay open {RUN.id}</code></span><span className="res" style={{ color: 'var(--paper)', boxShadow: 'inset 0 0 0 1px rgba(242,238,229,0.3)' }}>1m 52s</span></div>]}
          </AnimatedList>
          <div className="r-trace-fade" />
        </div>
      </div>
      <div className="r-scrub">
        <span className="r-num" ref={clock}>0:00</span>
        <span className="track">
          <span className="base" /><span className="done" ref={doneBar} />
          {STEPS.map((s, i) => <span key={i} className={`mk${i < done ? ' on' : ''}`} style={{ left: `${(s.at / RUN.wall) * 100}%` }} />)}
          <span className="ph" ref={ph} />
        </span>
        <span className="r-num">1:52</span>
      </div>
    </div>
  );
}

const PLANS = [
  { name: 'Solo', price: '₹0', per: 'a month', unit: 'One developer', for: 'For one developer trying it on their own agent.', cta: 'Start recording', feats: ['200 recorded runs a month', 'Traces kept for 7 days', 'Replay, scrub and diff', 'Local viewer, nothing uploaded'] },
  { name: 'Team', price: '₹1,200', per: 'per seat a month', unit: 'Billed monthly, cancel any time', for: 'For teams that review agent work in pull requests.', cta: 'Start a 14-day trial', pick: true, feats: ['Unlimited recorded runs', 'Traces kept for 90 days', 'Trace links inside pull requests', 'Secrets redacted before upload', 'SSO and an audit log'] },
  { name: 'Self-hosted', price: 'Custom', per: '', unit: 'Annual contract', for: "For code that can't leave your network.", cta: 'Talk to us', feats: ['Runs in your own cloud', 'Traces never leave it', 'Retention you set', 'A named engineer for support'] },
];

export default function App() {
  const on = useTourStarted();
  const termOn = useTourAt(on, TERM_AT), recOn = useTourAt(on, REC_AT);
  const [replayRef, replayStart] = useScrollTrigger<HTMLDivElement>(on, REPLAY_TRIGGER);
  const [replayHeadRef, replayHeadAt] = useScrollTrigger<HTMLDivElement>(on, 0.95);
  const [priceRef, priceAt] = useScrollTrigger<HTMLDivElement>(on, 0.92);
  const [bandRef, bandAt] = useScrollTrigger<HTMLDivElement>(on, 0.9);

  useEffect(() => {
    document.title = 'Relay, the flight recorder for AI coding agents';
    document.body.style.background = '#f2eee5';
    registerTour(TOUR);
    const faces = ['600 150px Switzer', '400 18px Switzer', '500 18px Switzer', '700 18px Switzer', '400 15px "IBM Plex Mono"', '500 15px "IBM Plex Mono"', '600 15px "IBM Plex Mono"'];
    Promise.all(faces.map((f) => document.fonts.load(f, 'Every step ₹1,200'))).then(() => document.fonts.ready)
      .then(() => requestAnimationFrame(() => requestAnimationFrame(() => markReady())));
  }, []);

  const holds = [0.06, 0.05, 0.11, 0.06, 0.07, 0.08, 0.11, 0.07];
  return (
    <div className="relay">
      <nav className="r-nav" aria-label="Primary">
        <a className="r-brand" href="#top"><span className="mark"><i /></span>Relay</a>
        <span className="links"><a href="#replay">Product</a><a href="#docs">Docs</a><a href="#pricing">Pricing</a><a href="#changelog">Changelog</a></span>
        <span className="right"><a href="#signin">Sign in</a><a className="r-btn" href="#start">Start recording</a></span>
      </nav>

      <header className="r-hero" id="top">
        <h1 className="r-h1" aria-label="Every step, on the record.">
          <RecordedLine on={on} from={0.04} dur={0.62}>Every step,</RecordedLine>
          <RecordedLine on={on} from={0.5} dur={0.72}>on the record<span className="period" /></RecordedLine>
        </h1>
        <div className="r-hero-row">
          <div className="r-hero-copy">
            <p><Words on={on} delay={0.85} stagger={0.022} text="Relay is a flight recorder for AI coding agents. Every tool call, file write and test run lands on a trace you can scrub, replay and share in review." /></p>
            <Fade on={on} delay={1.45} className="r-hero-cta">
              <a className="r-btn lg" href="#start">Start recording<Icon icon="solar:arrow-right-linear" width={18} /></a>
              <a className="r-link" href="#replay">Watch a recorded run</a>
            </Fade>
            <Fade on={on} delay={1.65} className="r-hero-note"><span className="r-dot" style={{ width: 8, height: 8 }} />Free for one developer. Works with any agent that runs in your terminal.</Fade>
          </div>
          <Terminal className="r-term" start={termOn}
            bar={<div className="r-term-bar"><span>zsh · ~/payments-api</span>{recOn
              ? <span className="rec"><span className="r-dot" style={{ width: 9, height: 9 }} />REC {RUN.id}</span>
              : <span className="rec" style={{ color: 'var(--term-dim)' }}><span style={{ width: 9, height: 9, borderRadius: '50%', boxShadow: 'inset 0 0 0 1.5px var(--term-dim)', display: 'inline-block' }} />ready</span>}</div>}>
            <TypingAnimation duration={TYPE_MS} prefix={<span className="dim">$ </span>}>{RUN.command}</TypingAnimation>
            <AnimatedSpan hold={0.06} duration={0.08}><span><span style={{ color: 'var(--rec)' }}>rec</span><span className="dim">  trace {RUN.id} · {RUN.repo}@{RUN.branch} · {RUN.started}</span></span></AnimatedSpan>
            {STEPS.map((s, i) => (
              <AnimatedSpan key={i} hold={holds[i]} duration={0.08} className="step">
                <span className="n r-num">{String(i + 1).padStart(2, '0')}</span><span>{s.verb}</span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.target}</span>
                <span className={`meta r-num${s.fail ? ' fail' : ''}`}>{s.meta}</span>
              </AnimatedSpan>
            ))}
            <AnimatedSpan hold={0.08} duration={0.08}><span><span style={{ color: 'var(--rec)' }}>saved</span><span className="ok">  8 steps · 12,408 tokens · 1m 52s</span></span></AnimatedSpan>
            <AnimatedSpan hold={0.05} duration={0.08}><span className="dim">replay  relay open {RUN.id}</span></AnimatedSpan>
          </Terminal>
        </div>
      </header>

      <section className="r-sec" id="product">
        <div className="r-sec-head" id="replay-head" ref={replayHeadRef}>
          <h2 style={{ gridColumn: '1 / 13', fontSize: 84 }}><Words on={replayHeadAt >= 0} text="Replay the run, tool by tool." stagger={0.04} /></h2>
        </div>
        <div id="replay" ref={replayRef}><ReplayWindow start={replayStart} /></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24, marginTop: 28 }}>
          <p style={{ gridColumn: '1 / 7', margin: 0, fontSize: 19, color: 'var(--ink2)' }}>Each step lands in order: what the agent read, what it ran, what it changed. Scrub back to the failing test, then forward to the fix.</p>
          <p className="r-why" style={{ gridColumn: '8 / 13', margin: 0 }}><span className="r-dot" />Orange marks a step Relay recorded, and nothing else. Flight recorders are painted bright orange so they can be found after the fact.</p>
        </div>
      </section>

      <section className="r-price" id="pricing" ref={priceRef}>
        <div className="r-price-head" id="price-head">
          <h2><Words on={priceAt >= 0} text="Pay per seat, never per step." stagger={0.04} /></h2>
          <Fade on={priceAt >= 0} delay={0.2} style={{ gridColumn: '9 / 13' }}><p>Every plan records every step of every run. You pay for the people who review the traces.</p></Fade>
        </div>
        <div className="r-plans" id="plans">
          {PLANS.map((p, i) => (
            <Fade key={p.name} on={priceAt >= 0} delay={0.1 + i * 0.07} y={24} className={`r-plan${p.pick ? ' pick' : ''}`}>
              {p.pick && on && <><BorderBeam size={240} duration={6} borderWidth={3} radius={16} initialOffset={56} /><BorderBeam size={240} duration={6} borderWidth={3} radius={16} initialOffset={6} /></>}
              <h3>{p.name}{p.pick && <small>Our pick for a team</small>}</h3>
              <p className="for">{p.for}</p>
              <div className="amt"><strong>{p.price}</strong>{p.per && <span>{p.per}</span>}</div>
              <div className="unit">{p.unit}</div>
              <ul>{p.feats.map((f) => <li key={f}><span className="ic"><Icon icon="solar:check-read-linear" width={16} /></span>{f}</li>)}</ul>
              <a className={`r-btn${p.pick ? '' : ' ghost'}`} href="#start">{p.cta}{p.pick && <span className="go"><Icon icon="solar:arrow-right-linear" width={18} /></span>}</a>
            </Fade>
          ))}
        </div>
        <p className="r-foot-note">A run is one <span className="r-mono">relay record</span> session, however many steps it takes. Prices in ₹, before GST.</p>
      </section>

      <section className="r-band" ref={bandRef}>
        <FlickeringGrid squareSize={4} gridGap={6} flickerChance={0.35} color="#f2eee5" maxOpacity={0.2} active={bandAt >= 0} seed={23} fade="right" />
        <h2><Words on={bandAt >= 0} text="Your agent's next run, on the record." stagger={0.05} /></h2>
        <Fade on={bandAt >= 0} delay={0.35} className="act">
          <a className="r-btn lg" href="#start">Start recording<Icon icon="solar:arrow-right-linear" width={18} /></a>
          <a className="r-btn lg ghost" href="#docs">Read the docs</a>
        </Fade>
      </section>
      <footer className="r-legal"><span>Relay is a fictional product, made as a demo. The run on this page is sample data.</span><span>Components: Magic UI (MIT), restyled.</span></footer>
    </div>
  );
}
