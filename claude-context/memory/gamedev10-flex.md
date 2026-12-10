---
name: gamedev10-flex
description: "10 repos = 1 AAA game studio reel (@heyrimsha list): Three.js level that builds itself, real Jolt/Recast/gltfpack, Liam energetic, DM GAME"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-30T13:03:54.413Z
---

The 2026-11-30 reel from https://x.com/heyrimsha/status/2127329199367364962 lives in projects/gamedev10-flex (Vite :54270).

**What it is:** a 54.1 s Three.js scene in web/src/main.js. A dusk island in an editor void sits under a 2×2 studio wall of engine screens. Each repo adds one layer on Liam's words.

**What runs for real:**
- Jolt (official WASM): 84 bodies, precomputed;
- Recast: a community WASM port with computePath plus a DetourCrowd;
- gltfpack: npm `-cc`, 8.47 → 4.62 MB, −46%.

The score's crate impacts come from that simulation (scripts/capture/export_hits.mjs).

**Voice:** Liam energetic (stability 0.32, similarity 0.78).

**Lessons:**
- **jolt.js BodyID:** it comes back by value in one reused temporary. Keep the Body pointers.
- **Triangle winding:** wind terrain triangles to face up. Jolt ignores back faces.
- **Portrait framing:** a ring of screens can't be framed in 9:16 (horizontal FOV is about 33°). Use a wall.

**Not done:** the native gltfpack exe (texture compression) was blocked and needs the user's approval. **Full 1080 render done 2026-12-01** (user: "render the game reel in 1080 p..sharp render"): out/gamedev10-flex_1080x1920_60fps_ig.mp4 (upload copy, 28 Mb/s cap, 193 MB) + the CRF 15 master (445 MB). For "sharp", the clip packs were re-cut at 2× (pack.py) and the frames captured at JPEG q97. The scene's film grain makes CRF 15 balloon to 66 Mb/s, so ship a capped upload copy. reel_qa 7/7.

**Related:** [[repo17-flex]], [[studio10-teardown]], [[dm-folder]].
