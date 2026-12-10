# Voiceover: 10 Repos, 1 AAA Game Studio

1. **The Hinglish-first VO.** src/config/voScript.json is the source: `cap` is the Roman caption, `tts` is Devanagari plus English words.
2. **The timecoded script,** filled from SCENE_TIMINGS.json after the take: shot | words | emotion | visual proof.
3. **TTS-clean text,** with no markup the voice would read out.
4. **An ElevenLabs v3 performance version** (optional, text only). The channel voice is Liam on eleven_turbo_v2_5, the user's pick.
5. **Subtitles** come from the REAL audio timings (scripts/export_kit.py -> post/captions.srt), never guessed.

**House voice:**
- an energetic Indian tech creator;
- short, purposeful sentences;
- technical names pronounced right;
- a mini-pause before the payoff number;
- a punchy final question.

"Tech पे Trek" must be spoken correctly. Check every take with STT.

## The take (Liam, energetic: stability 0.32, similarity 0.78, speed 1.2, seed 5; every line STT-checked, faster-whisper medium en + hi)
| Line | Time (s) | Caption (Roman) | What the picture proves |
|---|---|---|---|
| hook | 0.10-6.21 | ChatGPT aur Codex se AAA-style game? Ye 10 GitHub repos milke banate hain tumhara poora game studio! | four real 3AGameFactory games (Unity, UE5, Godot, three.js), cut on the words; pull-back to the studio wall |
| r01 | 6.21-13.84 | GameFactory-3A: ek requirement do, aur coding agent Unity, Unreal, Godot aur three.js mein game bana deta hai. | each screen powers on with its engine's real gameplay on its name; whip pans |
| r02 | 13.84-19.67 | Unity MCP, Godot AI aur Unreal MCP se Codex teeno engines ke editor live chalata hai. | the agent core beams into three screens; each shows its bridge's own demo / README |
| r05 | 19.67-23.87 | Scenario ki skills textures, skyboxes aur 3D models bana deti hain. | grid paints into a texture, the editor void becomes a dusk sky, Scenario's 4 CC BY models drop in |
| r06 | 23.87-28.68 | Terrain3D se Godot mein pahaad, ghaas aur zameen, saadhe painsath kilometer tak. | hills rise, grass grows, the Terrain3D README art + "up to 65.5 × 65.5 km" |
| r07 | 28.68-34.36 | Physics ke liye Jolt: wahi engine jo Horizon Forbidden West aur Death Stranding 2 mein chala. | 84 bodies simulated by real Jolt WASM; the two games' README art on their names |
| r08 | 34.36-38.61 | ozz-animation characters ko chalata hai: skeleton, blending aur foot IK. | three live ozz samples (skinning, blend, foot IK) recorded from its site |
| r09 | 38.61-42.44 | Recast Navigation NPCs ko raasta dikhata hai, poori crowd ke saath. | a real navmesh of this level, Recast's computed paths, a DetourCrowd of 26 agents |
| r10 | 42.44-46.59 | meshoptimizer ke gltfpack se hamare models 46 percent chhote ho gaye. | scan rings swap each model for its gltfpack twin; counter 8.47 → 4.62 MB, −46% |
| flex | 46.74-49.78 | 10 repos, ek level, ek poora game studio. | the 10-name recap; crane back to the whole studio |
| cta | 49.88-53.34 | Saare 10 links chahiye? Comment karo GAME, aur follow karo. | the board, COMMENT "GAME", then Follow / Like / Share / Save presses |

Pronunciation fixes in the TTS text: ट्रिपल-ए (AAA), थ्री-डी, जोल्ट, ओज़-animation, होराइज़न फ़ॉरबिडन वेस्ट, डेथ स्ट्रैंडिंग टू, साढ़े पैंसठ, छियालीस.
