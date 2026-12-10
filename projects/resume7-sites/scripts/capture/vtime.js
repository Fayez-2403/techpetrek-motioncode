// Injected before any page script (page.evaluateOnNewDocument). Freezes the page clock; the harness advances it.
(() => {
  let now = 0; const T0 = Date.UTC(2026, 11, 7, 10, 0, 0);
  const rafs = new Map(); let rafId = 1;
  const timers = new Map(); let timerId = 1;
  // seeded Math.random (mulberry32), so particles and noise are the same every capture
  let s = 0x2f6b9d13; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const RealDate = Date;
  class VDate extends RealDate { constructor(...a) { if (a.length === 0) super(T0 + now); else super(...a); } static now() { return T0 + now; } }
  window.Date = VDate;
  performance.now = () => now;
  window.requestAnimationFrame = (cb) => { const id = rafId++; rafs.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { rafs.delete(id); };
  const addTimer = (cb, ms, a, every) => { const id = timerId++; timers.set(id, { at: now + Math.max(0, +ms || 0), cb, a, every }); return id; };
  window.setTimeout = (cb, ms, ...a) => addTimer(cb, ms, a, 0);
  window.setInterval = (cb, ms, ...a) => addTimer(cb, ms, a, Math.max(1, +ms || 1));
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestIdleCallback = (cb) => addTimer(() => cb({ didTimeout: false, timeRemaining: () => 8 }), 1, [], 0);
  window.cancelIdleCallback = (id) => timers.delete(id);
  const runTimers = (until) => {
    for (let guard = 0; guard < 10000; guard++) {
      let best = null; for (const [id, tm] of timers) if (tm.at <= until && (!best || tm.at < best[1].at)) best = [id, tm];
      if (!best) return; const [id, tm] = best; now = Math.max(now, tm.at);
      if (tm.every) tm.at += tm.every; else timers.delete(id);
      try { typeof tm.cb === 'function' ? tm.cb(...tm.a) : (0, eval)(tm.cb); } catch (e) { console.error(e); }
    }
  };
  const stepAnimations = (dt) => {
    for (const a of document.getAnimations()) {
      try {
        if (!a.__vt) { a.__vt = true; a.pause(); }
        if (a.playState === 'finished') continue;
        a.currentTime = (a.currentTime || 0) + dt;
        const end = a.effect && a.effect.getComputedTiming().endTime;
        if (Number.isFinite(end) && a.currentTime >= end) a.finish();
      } catch (e) { /* an animation removed mid-step */ }
    }
  };
  window.__vt = {
    now: () => now,
    advance(dt) {           // one frame: timers due, CSS/WAAPI animations, then every rAF callback once
      const target = now + dt; runTimers(target); now = target; stepAnimations(dt);
      const cbs = [...rafs.values()]; rafs.clear();
      for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } }
    },
  };
  document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.scrollBehavior = 'auto'; });
})();
