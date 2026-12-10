---
name: dsa-sliding-window
description: "Sliding Window Pehchaan reel (projects/dsa-sliding-window): built from docs/prompts/BRO_BHAI_CONCEPT_REEL.md; Mumbai local-train khidki over cricket overs, 5 real interview question types, CTA = 10 problems across LeetCode/GFG/Codeforces (all page-verified)"
metadata:
  type: project
---

**The brief (2026-11-23).** The user asked for a "hi-fi super animation" reel on sliding window, at the same level as [[dsa-binary-search]] v2, with a perfect CTA and problems from all platforms. It follows [[bro-bhai-concept-format]].

**Built:**
- **Hero object:** a Mumbai local coach slice with a barred window (`src/sw/Khidki.tsx`) over 8 cricket overs (4 9 2 7 12 3 8 6, k = 3 → 15 18 21 22 23, best 23). It arrives with a horn and clack.
- **Quiz:** 5 cards worded like the real statements (GFG max sum size k, LC 3, LC 209, LC 438, "contiguous"), each with a live mini-khidki demo.
- **CTA:** chips for LeetCode 5 · GFG 3 · Codeforces 2.
- **Problem titles:** 11 pages were opened in Playwright (`docs/problems.json`). LC 76 hit a Cloudflare check, so it was left out.

**Pronunciation fixes:**
- "size k" is heard as "size के", so the lines say "size fixed" / "fixed size".
- "Isme toh sum hi nahi" was heard as "samajh hi nahi", so it is now "numbers hi nahi hain".
- "LeetCode" is heard as "Lead code" and "ten sliding" as "then", so the CTA is reworded.

**Status (2026-11-23):** preview done: out/dsa-sliding-window_v1_preview_540x960_60fps.mp4, 75.4 s, QA 5/7 (size + length, both expected), look.py G0/G2/G3 PASS, 0 strobe frames, Scribe on the mix clean. The post kit is `post/caption.txt` + `post/dm_window.txt` (templates tested). Full render only on "render".
