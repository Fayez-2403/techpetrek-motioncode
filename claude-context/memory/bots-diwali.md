---
name: bots-diwali
description: "Happy Diwali from the bots (projects/bots-diwali, 2026-11-08): Claude voxel bot + GROK/MUSE (grokbot rig) + Dots walk up with phuljhari, crackers of all types, 16 s, all code-built"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-08T08:28:29.567Z
---

**The request (2026-11-08, Diwali day):** "Claude bot, Muse bot, Grok bot and Dots bot come forward and wish Happy Diwali with phuljhari in their hands, bursting crackers of all types".

**Who's who:**
- **Claude bot:** Claude Code's pixel creature (`assets/claude bot face.png`), built as 3D voxels in `src/bots/claude.ts`.
- **Muse:** Meta's Muse Spark model, which has no mascot. It's an original Meta-blue bot.
- **Grok:** a charcoal and white bot. Grok and Muse are new specs on the copied Grok Bot crew rig (`src/bots/grokbots.ts`).
- **Dots:** one felt Dots mascot (`src/bots/dots.ts`). The copies use local shims; the `app/` engine is untouched.

**How it's built:**
- `src/world/fx.ts`: a deterministic particle engine (sparkler, rocket peony/willow/crackle/ring, anaar, chakri, ladi).
- `src/world/plan.ts`: the timeline, which the Python mix reads through `src/data/plan.json` (`npx tsx scripts/dump_plan.ts`).

**Voices:** eleven_v3 lines "Happy Diwali!" plus a chorus, all Scribe-clean.

| Bot | Voice |
|---|---|
| Claude | Liam |
| Muse | Sarah |
| Grok | Eric |
| Dots | Laura |

**Look lessons:**
- Bloom 0.55 / threshold 0.92. Higher than that washes the bots out.
- Burst apex 5.5–9.5 m, so they open inside the 9:16 frame.
- The camera starts close and retreats faster than the bots walk.

See [[grok-bot-reel]], [[dots-heist]], [[motion-flex]].
