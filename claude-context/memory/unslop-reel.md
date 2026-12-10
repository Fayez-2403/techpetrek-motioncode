---
name: unslop-reel
description: "unslop skill installed (tools/unslop -> .claude/skills/unslop, CC BY @heydamir) + 60 s 'AI WEBSITE SAB EK JAISI?!' reel (projects/unslop-reel); v2 preview (developer hook) done 2026-11-05, full render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-04T14:00:12.591Z
---

On 2026-11-04 the user asked to install unslop (github.com/heydamir/unslop, CC BY 4.0) and make a reel on it: "remove this unnecessary AI slop, use unslop".

**The skill:**
- Vendored at commit a6f121e in tools/unslop, with a junction at .claude/skills/unslop.
- Its scripts need `CHROME_PATH` set to the installed Chrome on Windows.
- Credit "unslop by @heydamir" is required in every video.

**The reel:**
- **Hero:** our real unslop run on the repo's own examples/dashboard.html (unslop-story/story.html), rendered by its story.mjs.
- **Design:** the reel opens as slop and unslops itself. After the turn: graphite, ivory, one redline-red accent, Instrument Sans 500, no deck titles.
- **v2 hook (user, 2026-11-05):** start with the developer. "Ek developer, Damir Sokolovsky, ne ek skill banaya aur ek hafte mein 8,000 se zyada GitHub stars!" over his real GitHub profile (repos) and a lens on the repo's stars. Say "ek hafte", not "6 din".
- **Outputs:** preview at out/preview/unslop_v2_preview_540x960.mp4 (v1 is kept). Post kit: post/caption_unslop.txt, cover_unslop.png, unslop_v1.srt.
- **Full render:** `node scripts/render_unslop.mjs` awaits the user's OK.

**Gotchas:**
- Liam reads "unslop" as "unslope" or "onslop". Spell it अन-स्लॉप in the TTS, and check v06 at seed 33.
- Daily Launch is third-party: label the +1.2k stars as a snapshot.

**Why:** the user's direction is that unslop's rules govern our own reel design too, so no slop look outside the deliberate hook.
**How to apply:** future reels avoid purple gradients, glow, tracked caps and deck titles unless the slop is the point. See [[benchmark-repo-studio]].
