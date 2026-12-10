---
name: design10-landing
description: "\"ONE PAGE, 10 UPGRADES\" reel (projects/design10-landing): @Dionisselamii's 10 AI design resources upgrade one vibe-coded landing page; real site scroll recordings, real Fontshare fonts, Liam, 46.9 s"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-21T07:16:54.672Z
---

**The brief (2026-11-21).** The user asked for a reel at the same level and in the same format as [[repo18-copy-studio]], with more elements and real material, about @Dionisselamii's post on 10 AI design resources.

**Build:**
- **Same format:** one hero upgraded cumulatively (`src/page/Page.tsx`, levels 0-10). "Orbit" is a fictional demo product page.
- **Real material:**
  - each site's homepage, captured live as a screenshot plus a 7 s scroll recording (`scripts/grab_sites.mjs`), played as the docking receipt;
  - figures from each site's own page text (`docs/sites_text.json`);
  - the real Fontshare fonts (Satoshi + Clash Display via api.fontshare.com) applied at level 10.
- **Sound:** the score upgrades with the level (copied from repo18, thresholds remapped to 10 levels).

**Liam fixes:**
- Uizze → "यूइज़" (Scribe hears "UIs")
- shadcn → "shad C N"
- Fontshare → "Font share"
- "रोज़" was misheard as "rows", so say "daily"

**Facts:** ThinkUI's counts in the post are not on its page, so they were dropped.

**Status:** the 540x960 preview is rendering. The full render waits for the user's OK.

Related: [[repo18-copy-studio]], [[benchmark-repo-studio]]
