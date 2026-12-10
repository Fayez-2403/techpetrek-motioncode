---
name: money-order
description: Ek Baar Bheja, Do Baar Kata — second ink-cel system-design fable (payment idempotency as a 1930s money order), built start to finish 2026-11-27; preview done, full render awaits OK
metadata:
  type: project
---

**Request (2026-11-27):** "start and finish with yet another reel now". I picked the topic myself: payment idempotency.

**The story:**
- Hariram's money order; the telegraph snaps; Munshi-ji resends; Tara pays twice; a duplicate request.
- The fix: a receipt number 417 plus a PAID register.
- The twist: a new form gets a new number 418 and is paid twice again.
- The rule: one key, reused on every retry (Stripe's Idempotency-Key, verified on docs.stripe.com).

**Location:** `projects/money-order` (new_reel.py scaffold). The ink-cel engine is copied in from berth-42 (ink/, film/engine, render, props) plus film/props2.py and film/shots.py (24 shots).
- **Cast:** cast/hariram, munshi, tara, mohan.
- **Sets:** sets/village, line, city.
- **Palette:** new (periwinkle, hot pink, cream, khaki, post-box red).

**Voice:** Liam, 20 lines, a conversational flowing script (`join` + pause 0.10/0.20), all STT-correct. KEY was heard as "kee", so the CTA keyword is **RETRY**. The idempotency key is placed mid-sentence.

**Status:**
- Preview `out/money-order_v1_preview_540x960_60fps.mp4`, 77.9 s.
- QA: reel_qa 5/7, G0/G2/G3 pass, 0 strobe, -14.5 LUFS, cut sync 38 %.
- Post kit: post/caption.txt, DM/RETRY__money-order.txt.
- **The full 1080 render awaits the user's OK.**
- film/render.py now names outputs by the project folder.

**v2 (2026-11-27):** the user asked to "begin with something more amazing... real screen grabs from viral and famous Indian platforms".
- **The cold open:** real mobile screen grabs inside the inked phone.
  - Paytm support "Money Deducted But No Train Ticket on Paytm", including "Do not rebook immediately".
  - Google Pay Help: "in progress, wait for five working days".
  - The PhonePe guide headline.
- **The captures:** `scripts/grab_focus.mjs` (412x880 @2.5, the key-sentence box in `docs/grab_boxes.json`). `Frame.image()` is in the engine.
- **The script:** `voScript.v2.json` (h1, h2 + bridge n01).
- **Preview:** `out/money-order_v2_preview_540x960_60fps.mp4`, 84.4 s, QA clean. Caption: `post/caption_v2.txt`.
- **Caution:** shots.py is now v2-anchored.
- **Rule:** the user likes reels that open on REAL screens from famous Indian apps (official help pages), with the double-charge reasoning marked as ours.

Related: [[berth-42]], [[script-flow]], [[dm-folder]]
