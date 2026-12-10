---
name: film-prints
description: "3rd ink-cel system-design fable \"Ek Film, Hazaar Copies\" (CDN + caching, 1936 film prints) in a bioscope-wala chant format; preview v1 done, DM CDN; full 1080 render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-28T09:05:27.652Z
---

projects/film-prints, built 2026-11-28 on the [[berth-42]] / [[money-order]] ink-cel engine.

- **Story:** one master reel in Kamal Studio, Bombay = origin; prints to every town's hall = CDN edges; censor cut + small towns keep the old reel = stale cache; date on each can = TTL (Cache-Control max-age); telegram = purge.
- **Format:** the user pointed at a qawwali reel (IG DgH9dDaR1CM) and said "find a special format on your own". I picked the bioscope-wala chant "Dekho dekho…" on a 104 BPM dholak/taali/chimta groove. Un-joined lines snap to beats (`grid` in voScript.json, timing_reel.py).
- **Real grabs in a brass porthole:** afaqs JioHotstar 55 M peak, Eternal Blinkit 2,700+/400+, Business Today dark stores, Cloudflare CDN definition, MDN max-age.
- **Voice:** Liam take patched by `scripts/audio/fix_vo.py` (3 Scribe-found artefacts); always STT the clean vo.wav AND short windows, because the full-mix STT hides false starts.
- **Outputs:** out/film-prints_v1_preview_540x960_60fps.mp4; post/caption.txt; DM/CDN__film-prints.txt.
- **DM v2 (user asked for "real best practices + resource links"):** 5 messages: concepts, header cheat sheet, origin protection, live HLS TTLs (AWS MediaPackage / Fastly), 9 official links. Every claim is in factcheck F8-F10. The old 2-message DM is kept as DM/CDN__film-prints_v1-old.txt. The cloudflare.com/learning pages return 403 to WebFetch; the "what is a CDN" page was verified by our own browser capture, and the hit-ratio page was left out.

**Why:** the user asked for another story with a new theme, better animation, different apps and real use cases, "viral and perfect".
**How to apply:** for the next fable, change the topic, format and app grabs again; reuse the porthole grab shot and the beat-snapped chant timing.
