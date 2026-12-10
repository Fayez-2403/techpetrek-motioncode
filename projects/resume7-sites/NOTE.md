# NOTE: Sirf resume? 7 sites, zero AI slop (v1)

## The one idea, and why
**An AI-slop page tears open on the tool's name, and a real page is underneath.**
- The same grammar runs seven times. It is the ONE BALL format the user asked for (repo18): one repeated joint, so a
  list reel reads at a glance and gets saved.
- The hook is the user's own line. "Sirf resume" is literal: a fresher resume on a desk, ripped on "Banao".
- Every site is our own build, made with the tools the posts name:
  - Aceternity UI: folio;
  - Magic UI: relay;
  - MengTo/Skills: ink, haveli, barish, ride, chai.
- Each site is captured frame by frame on virtual time, so each beat's picture is timed to the spoken words.

## Beats and what each buys (times from SCENE_TIMINGS.json; every cue is `ws(line, word)`)
| Beat | Time | Buys: the viewer… |
|---|---|---|
| hook | 0-9.25 | …recognises "just a resume", then sees the 7 alternatives, then the real GitHub tool pages, then the AI-slop pile they replace |
| folio | 9.25-15.5 | …sees Aceternity's free components make a portfolio (the name fills, the scroll, the tablet straightens on "seedhi") |
| relay | 15.5-23.5 | …sees Magic UI's terminal type itself and the beams reach each tool |
| ink | 23.5-30 | …sees one MengTo skill ink a blog's drawing on scroll |
| haveli | 30-36.5 | …sees the neoclassical skill give a hotel a book-like page and a ledger booking |
| barish | 36.5-43.75 | …believes the keyboard is 3D, not a photo: beads hold on the caps, then drip off |
| ride | 43.75-49.5 | …sees an endless road, and the scroll widen the lens to a fisheye |
| chai | 49.5-54.25 | …sees a cursor sweep turn the chai into steam (particles, not video) |
| cta | 54.25-61.75 | …knows to comment SITES (the DM holds the 3 public links) and to follow Tech pe Trek |

## What is real, and what is illustrative
**Real:**
- The three tools and their facts: docs/factcheck.md F1-F6, from the GitHub API and the tools' own sites, 7 Dec 2026.
- The tool pages in the hook: our screenshots of github.com/MengTo/Skills, magicui.design and ui.aceternity.com, logged
  in public/receipts/receipts.json.
- The components and skills named on each tag. Each site's `sites/src/sites/<id>/ASSETS.md` lists what was used.
- Every picture inside the sites is public domain or CC0 (docs/credits.md).

**Illustrative:**
- The 7 sites are demos. Their brands and people (Kabir Rao, relay.run, Ghat Notes, Haveli Sarang, barish.co, High Pass,
  Café Mehr) are fictional, and the address bar says so.
- The "AI-slop" pages are our own deliberate parody, labelled "our example".
- The resume is fictional.

**Not shown or named:** the owners of the X posts that tipped us off.

**Generated:** no generated images or video. Every screen and 3D model is built in code.

## Gates (numbers from the scripts, on out/resume7-sites_v1_preview_540x960_60fps.mp4, 8 Dec 2026)
- **G0 render exists: PASS.** 61.75 s matches `--expect 61.75`; AAC audio present (look.py).
- **G1 proof readable (by eye on out/look/sheet.jpg):**
  - The site fragments are magnified by the camera: 1.5-2.6× zoom, each filling ≥ 0.55 W.
  - Tag type is ≥ 0.04 H on the 1080 frame.
  - The address-bar small print is small by design; it is a label, not proof.
- **G2 no empty frame: PASS.** No run of more than 3 flat frames.
- **G3 end card short: PASS.** The final shot is 11.42 s = 18 % of the film. The resolved hold after "Trek" is
  60.58-61.55 s = 0.97 s.
- **G4 one hero per frame (by eye):**
  - each beat has one window;
  - the hook's deck and the CTA wall are one group seen as a whole, with the camera moving across them;
  - the tag steps back to 0.74× after 1.6 s.
- **G5 no page chrome:** lint.mjs reads HyperFrames HTML and does not apply to this Remotion source, so it was not run.
  By eye there is no HUD, no counters and no corner labels. The address bars are the windows' own chrome.
- **Other measurements:**
  - reel_qa 5/7: 540 size and 61.75 s are the fails; 0 silences, −14.1 LUFS, 0 flat frames.
  - Cut sync 18/18 (100 %).
  - measure.py strobe 0 frames.
  - The loudest quarter is 2.00-2.25 s (the rip on "Banao").
  - True peak −1.9 dBFS.
  - Scribe read back all 9 lines.

## Frame descriptions (out/look/sheet.jpg, 16 frames)
1. The fictional Kabir Rao resume, filling the frame, with a red marker loop around its three projects. The hero is the
   loop; it would pass as a document, not a slide.
2. The deck of 7 demos, with the real github.com/MengTo/Skills page slammed on top; caption "in GitHub tools ke saath".
3. The portfolio AI-slop page on a purple gradient, struck through in marker; caption "Portfolio ke liye Aceternity".
4. kabirrao.dev torn open: the giant "Kabir Rao" name and the cursor, pushed in.
5. relay.run "Every step, on the record" being typed, with the Magic UI tag crashing in.
6. relay's terminal typing its trace; caption "aur beams ek-ek tool".
7. Ghat Notes' ink drawing of the ghat, with the MengTo/Skills animate-ink-landscapes tag.
8. The boats drawing painting itself in on scroll; caption "khud banti hai".
9. Haveli Sarang's "Nine rooms," heading and arch, with the neoclassical tag.
10. The KeyPro slop page ("The Future of Typing is Here") before its rip on "Ye".
11. barish.co's 3D keyboard with rain beads, and the rain-on-controls tag stepped back.
12. The Wanderlust slop page before its rip on "endless".
13. High Pass "Manali to Leh": the rider on the endless road, with the fisheye on the caption "fisheye ban jaata hai".
14. Café Mehr's particle chai lifting into steam under the cursor.
15. The CTA wall: all 7 demos on a tilted plane, each labelled with its tool.
16. The Tech pe Trek avatar with "Tech" landing and Follow → Following; caption "Tech pe Trek."

## What I would still improve
- **Length:** 61.75 s. A tighter barish line ("Ye keyboard photo nahi, poora 3D hai") would bring it under 60 s, but
  needs a re-voice.
- **Slop pages:** the seven share one purple-gradient template. Varying the slop by niche (a stock-photo hotel, a
  bootstrap blog) would make each rip feel newer.
- **G5:** a lint for Remotion sources would let G5 be measured instead of judged by eye.
