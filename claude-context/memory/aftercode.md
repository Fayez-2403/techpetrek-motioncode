---
name: aftercode
description: "AFTERCODE Face Dance Studio app (projects/aftercode/web) + 70 s reel (?reel=1) + FINAL 46 s cast-battle reel (aftercode-final/, ?reel=final); Vercel deploy needs a non-git copy"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-27T13:37:54.316Z
---

Built 2026-10-27 from the user's big AFTERCODE spec ("match the aura of astra.exe"; built fresh, not on ASTRA).
- App: projects/aftercode/web (Vite + R3F, `bun run dev` on :54210). Face→avatar dancing, 8 worlds, CMU mocap, Kevin MacLeod CC BY library.
- Mode Soundtracks (user asked for "different real bollywood songs on different modes"): per-world slots in IndexedDB, filled by the user's own files.
  Suggestions are labels only: Stage=Naatu Naatu, Dream=Chaleya, Tunnel=Jhoome Jo Pathaan, Office=Kala Chashma, City=Sapphire, Bloom=Kesariya, Galaxy=Tum Hi Ho, Chrome=Malhari.
  Only UI world picks (buttons, keys 1-8) switch the song, so capture scripts that setState({world}) keep their track.
- Reel: the hook "Bhai, coding se break liya… aur poori development team ko DANCE karwa diya!". Faces are the app's default avatars. V2 (user asked 'switch songs when the mode switches'): reel.ts SONGS gives each mode its own CC BY Kevin MacLeod song: Elevator → Realizer at DANCE 3.44 → Electro Cabello 14.96 → Monkeys Spinning Monkeys 24.56 → Smooth Move 28.40 → Realizer 34.16 (drop at 38.00) → Funk Game Loop 62.96. Song-switched shots are recaptured on each song's beats (prepare() + seek); the v1 clips are in reel/clips_v1. Bloom camera is raised (open petals blocked it).
  Clips come from reel/clips; the Remotion copies in reel/edit/public/clips must be re-encoded with `-g 30 -bf 0`, or the Remotion compositor fails with "No frame found at position".
  `node scripts/render_reel.mjs [--scale 0.333 --out preview.mp4]` resumes from finished chunks; output goes to projects/aftercode/output.

- Hosted 2026-10-27 on Vercel: https://aftercode-one.vercel.app (project 'aftercode', team mfkfayezgmailcoms-projects, CLI user mfkfayez-4714). Redeploy from web/ with `npx vercel@latest deploy --prod --yes`.
  web/vercel.json sets the camera Permissions-Policy and caching. The phone layout (≤820 px) puts the stage on top with Music/Dancers/Worlds tabs. test-assets/smoke.ts [url] (PHONE=1) is the live check.

- 2026-11-01 FINAL version (user's request): app UI rebuilt (grid shell, collapsible panels [ ], dock, fits 1280-1920 at 100 %),
  character builder upgraded (drawn faces that blink + rap on the beat, chest fix: CMU Neck has offset 0 so Spine1 draws to Neck1,
  new hair/facial hair/outfits suit kurta lehenga leather sweater, outfit colour, build/height), 5 CAST presets from src/dance/cast.ts.
  The user asked for real celebrity faces (Altman/Musk, Trump/Putin, Modi/Rahul, Aishwarya/Salman, FRIENDS) and then CHOSE original
  characters; their photos sit unused in projects/aftercode/assets (gitignored). Never put real faces back without asking.
- Final reel: projects/aftercode/aftercode-final (master-studio folder). web/src/reel/final.ts builds the timeline from measured
  downbeats at prepare(); capture with REEL_URL=...?reel=final OUT=../aftercode-final/public/clips PLAN=../aftercode-final/src/config/plan.json
  bun scripts/capture.ts; builder UI: scripts/capture_ui_final.ts (?uireel=final, phone layout at 2x). Edit: Final composition;
  mix: scripts/audio/mix.py + sync_check.py (Disco Medusae's app grid is 52 ms late; mix slides it). Clips need -g 30 -bf 0 re-encode.
- Vercel: deploys from the repo are BLOCKED ("commit author doesn't have permission": git email [email redacted] not on the
  Vercel account). Deploy from a clean non-git copy of web/ (scratchpad, keep .vercel/) or ask the user to add the email to Vercel.

**Why:** a long multi-session build; this records where things live and the non-obvious gotchas.
**How to apply:** re-encode any recaptured clip before an edit render; never bundle commercial songs (see [[music-trending-songs]]); run the reel through [[reel-pipeline]].
