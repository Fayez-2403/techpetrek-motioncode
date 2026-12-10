# Project archive (2026-12-08)

On 2026-12-08 the user asked to "delete earlier heavy reels and multiple previews and delete earlier projects and JoS
projects files.. only keep videos and save the procedure contexts". What was done:

- **Kept whole:**
  - chalk15 (the current reel), and jos-yateem, resume7-sites and sarvam-47-roles (their 1080 renders still await an OK).
    Their superseded previews were deleted.
  - repo-studio (the benchmark) and the six downloads those reels cite.
- **Every other project was pruned.**
  - **Kept:** the newest video (the 1080 upload copy `_ig` if a final exists, else the newest preview), and all of the
    procedure context: README.md, NOTE.md, docs/, post/, and the code (src/, web/src/, scripts/, text/code files up to
    1 MB). Fonts also stay.
  - **Deleted:** older versions and previews, frames, render segments and bundles, audio (VO takes, mixes, scores),
    images and screenshots, source/stock clips, VOD fragments (`.part`), 3D models, node_modules, the other `_dl_*`
    downloads, and `_refs`.
  - Sets stay together: the Amazon Ergo reel + 4 carousel pages, the fod-24 v6 language × music versions, the Tahajjud
    delivery files, and the GTA 6 / KreekCraft / RakaZone clips.
- **Top level:**
  - `out/` keeps the finished engine-reel videos. Its `wip_*`, `parts_*`, `backup_*` and `*_test` folders, the
    `mix_*.wav` files, the `_old-voice` parts and the motion-flex animatic were deleted.
  - `audio/` keeps only `sfx/` (the shared effects kit) and the take `.json` records.
- **Shared installs:** the two shared node_modules moved to `projects/_shared/` (`node_modules_remotion`: Remotion
  4.0.538; `node_modules_web`: three 0.180 + Vite 6.3.5). The kept reels link to them.
- **Freed:** about 31 GB (C: went from 5.3 GB to 35 GB free).

## Rebuilding a pruned reel
The code and docs show how each reel was made, but a pruned reel cannot be re-rendered as it is.
1. Re-fetch the sources listed in its `docs/asset_manifest.csv` or `FACTS.md` (page captures, stock clips, downloads).
2. Re-make the voice with its `scripts/audio/vo*.py`. This costs ElevenLabs credits, and the new takes differ from
   the old ones, so re-time from the new word timings.
3. Re-make the score and mix with its score and mix scripts.
4. Link node_modules to the shared install:
   - Remotion projects: `New-Item -ItemType Junction -Path node_modules -Target ..\_shared\node_modules_remotion`.
   - three.js/Vite `web/` pages: `New-Item -ItemType Junction -Path web\node_modules -Target ..\..\_shared\node_modules_web`
     (or `npm install` in `web/`).

## Projects

| Project | What | State | Kept video(s) | Procedure context kept |
|---|---|---|---|---|
| `projects/_dl_DgGMB-_NZRO` |  | source download cited by jos-yateem | `projects/_dl_DgGMB-_NZRO/ref.mp4` (20.3 s, 6 MB) | - |
| `projects/_dl_hadith_b5304` |  | source download cited by jos-yateem | (none; it had no rendered video) | - |
| `projects/_dl_hiring-2129854835` |  | source download cited by sarvam-47-roles | (none; it had no rendered video) | - |
| `projects/_dl_landing-posts` |  | source download cited by resume7-sites | (none; it had no rendered video) | - |
| `projects/_dl_quran_2_286` |  | source download cited by jos-yateem | (none; it had no rendered video) | - |
| `projects/_dl_x_woodxbt_2130074973821669682` |  | source download cited by chalk15 | `projects/_dl_x_woodxbt_2130074973821669682/ref.mp4` (34.8 s, 45 MB) | - |
| `projects/ai-engineer-role` | What does an AI Engineer do? | pruned 2026-12-08: video + docs + code only | `projects/ai-engineer-role/out/ai-engineer-role_v1_preview_540x960_60fps.mp4` (81.6 s, 28 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/ai-factory-line` | Anatomy of an AI Software Factory: one ticket down the line | pruned 2026-12-08: video + docs + code only | `projects/ai-factory-line/out/ai-factory-line_1080x1920_60fps_ig.mp4` (69.2 s, 144 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/ai-roadmap-cta` | 2027 se pehle: AI Engineering Roadmap | pruned 2026-12-08: video + docs + code only | `projects/ai-roadmap-cta/out/ai-roadmap-cta_v1_reel_1080x1920_60fps_ig.mp4` (72.0 s, 63 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/ai30-model` | ONE MODEL, 30 LECTURES | pruned 2026-12-08: video + docs + code only | `projects/ai30-model/out/ai30-model_1080x1920_60fps_ig.mp4` (68.2 s, 242 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/amazon-ergo` | Amazon Ergo: one prompt, no human input | pruned 2026-12-08: video + docs + code only | `projects/amazon-ergo/out/amazon-ergo_1080x1920_60fps_ig.mp4` (39.0 s, 126 MB)<br>`projects/amazon-ergo/out/amazon-ergo_carousel_p1_1080x1350_60fps.mp4` (8.6 s, 26 MB)<br>`projects/amazon-ergo/out/amazon-ergo_carousel_p2_1080x1350_60fps.mp4` (11.9 s, 45 MB)<br>`projects/amazon-ergo/out/amazon-ergo_carousel_p3_1080x1350_60fps.mp4` (9.9 s, 30 MB)<br>`projects/amazon-ergo/out/amazon-ergo_carousel_p4_1080x1350_60fps.mp4` (5.9 s, 19 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/astra-nightshift` | Astra nightshift: the earlier GPT-6.2 Astra cuts | pruned 2026-12-08: video + docs + code only | `projects/astra-nightshift/out/astra-workflow-preview/astra-workflow-preview.mp4` (56.0 s, 45 MB)<br>`projects/astra-nightshift/out/cutting-preview/aakhri-cutting-preview.mp4` (24.8 s, 29 MB)<br>`projects/astra-nightshift/out/preview/nightshift-preview.mp4` (24.8 s, 20 MB) | README.md, docs, post, scripts, src |
| `projects/berth-42` | Berth 42: Ek Seat, Do Ticket | pruned 2026-12-08: video + docs + code only | `projects/berth-42/out/berth42_v2_preview_540x960_60fps.mp4` (74.4 s, 128 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/big8-encryption` | 8 companies, 1 warning: upgrade your encryption | pruned 2026-12-08: video + docs + code only | `projects/big8-encryption/out/preview/big8-encryption_preview_v2_540x960.mp4` (42.2 s, 134 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/bisleri-obby-news` | Paani Ka QA Fail: Bisleri x Obby Breaking News | pruned 2026-12-08: video + docs + code only | `projects/bisleri-obby-news/out/bisleri-obby-news_v1_preview_540x960_60fps.mp4` (63.2 s, 19 MB) | README.md, docs, post, scripts, src |
| `projects/breakdown-xray` | Breakdown X-ray | pruned 2026-12-08: video + docs + code only | `projects/breakdown-xray/out/preview/xray_v2_preview_540x960.mp4` (44.7 s, 8 MB) | README.md, docs, post, scripts, src |
| `projects/bridge-exe` | BRIDGE.EXE — Can your design survive? | pruned 2026-12-08: video + docs + code only | `projects/bridge-exe/out/preview/bridge_v1_preview_540x960.mp4` (70.0 s, 17 MB) | README.md, docs, post, scripts, src, web/src |
| `projects/chalk15` | Mera AI, ek chalk: 15 repos | current reel; 1080 render awaits OK | `projects/chalk15/out/chalk15_v2_preview_540x960_60fps.mp4` (59.6 s, 149 MB)<br>`projects/chalk15/out/chalk15_v4_preview_540x960_60fps.mp4` (59.6 s, 150 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/design10-landing` | 10 Design Resources: One Landing Page | pruned 2026-12-08: video + docs + code only | `projects/design10-landing/out/preview/design10_v1_preview_540x960.mp4` (46.9 s, 6 MB) | README.md, docs, post, scripts, src |
| `projects/did-you-know-01` | Did You Know: 5 Tech Sach | pruned 2026-12-08: video + docs + code only | `projects/did-you-know-01/out/did-you-know-01_v1_preview_540x960_60fps.mp4` (73.4 s, 10 MB) | README.md, docs, post, scripts, src |
| `projects/dsa-binary-search` | 140 Crore, 31 Sawaal: Binary Search Zero to Hero | pruned 2026-12-08: video + docs + code only | `projects/dsa-binary-search/out/dsa-binary-search_v2_preview_540x960_60fps.mp4` (65.9 s, 9 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/dsa-sliding-window` | Sliding Window: Pehchaan | pruned 2026-12-08: video + docs + code only | `projects/dsa-sliding-window/out/dsa-sliding-window_v1_preview_540x960_60fps.mp4` (75.4 s, 10 MB) | README.md, docs, post, scripts, src |
| `projects/editorbro` | EditorBro: Welcome to the Studio | pruned 2026-12-08: video + docs + code only | `projects/editorbro/out/editorbro_v3_reel_1080x1920_60fps.mp4` (54.9 s, 73 MB)<br>`projects/editorbro/out/editorbro_v3_reel_IG-noGTA_1080x1920_60fps.mp4` (54.9 s, 73 MB) | README.md, docs, post, scripts, src, web/src |
| `projects/editorbro-usecases` | EditorBro: One Prompt, Every Creator | pruned 2026-12-08: video + docs + code only | `projects/editorbro-usecases/out/maturity_v1_reel_1080x1920_60fps.mp4` (16.2 s, 15 MB)<br>`projects/editorbro-usecases/out/maturity_v1_reel_IG-nomusic_1080x1920_60fps.mp4` (16.2 s, 14 MB) | README.md, docs, post, scripts, src |
| `projects/feed-muqabla` | Feed ka Muqabla | pruned 2026-12-08: video + docs + code only | `projects/feed-muqabla/out/feed-muqabla_v4_preview_540x960_60fps.mp4` (98.2 s, 168 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/film-prints` | Ek Film, Hazaar Copies | pruned 2026-12-08: video + docs + code only | `projects/film-prints/out/film-prints_v1_preview_540x960_60fps.mp4` (74.8 s, 131 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/fod-30-sunnahs` | 30 Sunnahs, One Day | pruned 2026-12-08: video + docs + code only | `projects/fod-30-sunnahs/out/preview/fod-24-sunnahs_preview_v6_en_m_540x960.mp4` (95.6 s, 15 MB)<br>`projects/fod-30-sunnahs/out/preview/fod-24-sunnahs_preview_v6_en_nm_540x960.mp4` (89.5 s, 14 MB)<br>`projects/fod-30-sunnahs/out/preview/fod-24-sunnahs_preview_v6_ur_m_540x960.mp4` (101.2 s, 15 MB)<br>`projects/fod-30-sunnahs/out/preview/fod-24-sunnahs_preview_v6_ur_nm_540x960.mp4` (96.1 s, 14 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/frames-of-deen` |  | pruned 2026-12-08: video + docs + code only | (none; it had no rendered video) | - |
| `projects/gamedev10-flex` | 10 Repos, 1 AAA Game Studio | pruned 2026-12-08: video + docs + code only | `projects/gamedev10-flex/out/gamedev10-flex_1080x1920_60fps_ig.mp4` (54.1 s, 193 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/gpt62-astra-sol` |  | pruned 2026-12-08: video + docs + code only | (none; it had no rendered video) | post |
| `projects/gta6-clipper` | GTA 6 Clips with Claude | pruned 2026-12-08: video + docs + code only | `projects/gta6-clipper/out/clips/gta6_c2-tooyoung.mp4` (40.0 s, 24 MB)<br>`projects/gta6-clipper/out/clips/gta6_c3-killchoice.mp4` (28.1 s, 19 MB)<br>`projects/gta6-clipper/out/clips/gta6_c4-thisisit.mp4` (40.0 s, 26 MB)<br>`projects/gta6-clipper/out/clips/gta6_c5-happyfamily.mp4` (24.0 s, 22 MB)<br>`projects/gta6-clipper/out/post_ready/gta6_HOW_TO_CLIP_teach_reel_POST.mp4` (39.9 s, 7 MB) | README.md, docs, post, scripts, src |
| `projects/gta6-rakazone-highlights` |  | pruned 2026-12-08: video + docs + code only | `projects/gta6-rakazone-highlights/clips/01-drequan-stops-the-take.mp4` (14.1 s, 7 MB)<br>`projects/gta6-rakazone-highlights/clips/02-jason-takes-the-crosstown-job.mp4` (27.5 s, 12 MB)<br>`projects/gta6-rakazone-highlights/clips/03-two-for-the-price-of-one.mp4` (35.1 s, 11 MB) | - |
| `projects/hadith-chronicles-ep01` | The Visitor of Three Nights: the story of Ayatul Kursi | pruned 2026-12-08: video + docs + code only | `projects/hadith-chronicles-ep01/out/preview/hadith-chronicles-ep01_preview_v4_urdu_540x960.mp4` (83.8 s, 74 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/insulin-key` | Insulin: Sugar Ki Chaabi | pruned 2026-12-08: video + docs + code only | `projects/insulin-key/out/insulin-key_1080x1920_60fps.mp4` (82.3 s, 71 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/jos-iman` | Iman: no one can harm you (Journals of Sunnah) | pruned 2026-12-08: video + docs + code only | `projects/jos-iman/out/jos-iman_v1_preview_540x960_60fps.mp4` (41.4 s, 22 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/jos-mominun` | To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah) | pruned 2026-12-08: video + docs + code only | `projects/jos-mominun/out/jos-mominun_v2_reel_1080x1920_60fps_ig.mp4` (25.4 s, 74 MB) | README.md, NOTE.md, docs, post, scripts, web/src |
| `projects/jos-tawakkul` | Allah Moves Mountains | pruned 2026-12-08: video + docs + code only | `projects/jos-tawakkul/out/preview/jos-tawakkul_preview_v1_540_POST_silent.mp4` (12.1 s, 16 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/jos-walidain` | Qadar: honour your mother and father (Journals of Sunnah) | pruned 2026-12-08: video + docs + code only | `projects/jos-walidain/out/jos-walidain_v1_preview_540x960_60fps.mp4` (11.5 s, 3 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/jos-watawakkal` | Wa Tawakkal: put your trust (Journals of Sunnah) | pruned 2026-12-08: video + docs + code only | `projects/jos-watawakkal/out/jos-watawakkal_v1_preview_540x960_60fps.mp4` (10.0 s, 4 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/jos-yateem` | Late: an orphan's form (Journals of Sunnah) | kept whole; 1080 render awaits OK | `projects/jos-yateem/out/jos-yateem_v2_preview_540x960_60fps.mp4` (20.3 s, 4 MB)<br>`projects/jos-yateem/out/jos-yateem_v2_preview_540x960_60fps_REVIEW_refaudio.mp4` (20.3 s, 5 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/journals-of-sunnah-tahajjud` |  | pruned 2026-12-08: video + docs + code only | `projects/journals-of-sunnah-tahajjud/delivery/Tahajjud-Instagram.mp4` (32.4 s, 50 MB)<br>`projects/journals-of-sunnah-tahajjud/delivery/Tahajjud-Reference-Audio.mp4` (32.4 s, 50 MB)<br>`projects/journals-of-sunnah-tahajjud/delivery/Tahajjud-Urdu.mp4` (32.4 s, 51 MB) | - |
| `projects/kreekcraft-gta6` | KreekCraft GTA 6 Clips | pruned 2026-12-08: video + docs + code only | `projects/kreekcraft-gta6/out/clips/kreek_k1-bank.mp4` (36.0 s, 37 MB)<br>`projects/kreekcraft-gta6/out/clips/kreek_k2-roof.mp4` (26.0 s, 24 MB)<br>`projects/kreekcraft-gta6/out/clips/kreek_k4-gator.mp4` (25.2 s, 21 MB) | README.md, docs, post, scripts, src |
| `projects/llm-rate-limit` | LLM Rate Limiting: one request, four numbers | pruned 2026-12-08: video + docs + code only | `projects/llm-rate-limit/out/llm-rate-limit_1080x1920_60fps_ig.mp4` (74.9 s, 132 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/money-order` | Ek Baar Bheja, Do Baar Kata | pruned 2026-12-08: video + docs + code only | `projects/money-order/out/money-order_v2_preview_540x960_60fps.mp4` (84.4 s, 148 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/mumbai-after-rain` | Mumbai After Rain | pruned 2026-12-08: video + docs + code only | `projects/mumbai-after-rain/out/mumbai-drive-preview/mumbai-drive-preview_v2_1080_liam.mp4` (56.0 s, 88 MB) | README.md, docs, post, scripts, src |
| `projects/repo-studio` | ONE BOT, 16 REPOS — the motion studio stack | kept whole: the BENCHMARK (quality floor) | (none; it had no rendered video) | README.md, docs, post, scripts, src |
| `projects/repo17-flex` | 17 Repos Flex: "17 GitHub repos = ek poora motion studio" | pruned 2026-12-08: video + docs + code only | `projects/repo17-flex/out/repo17-flex_v3_liam_preview_540x960_60fps.mp4` (50.6 s, 71 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/repo18-copy-studio` | 18 Repos: Copy Any Animation | pruned 2026-12-08: video + docs + code only | `projects/repo18-copy-studio/out/preview/repo18_v1b_preview_540x960.mp4` (62.9 s, 22 MB) | README.md, docs, post, scripts, src |
| `projects/resume7-sites` | Sirf resume? 7 sites, zero AI slop | kept whole; 1080 render awaits OK | `projects/resume7-sites/out/resume7-sites_v1_preview_540x960_60fps.mp4` (61.8 s, 25 MB) | README.md, NOTE.md, docs, post, scripts, src |
| `projects/rollform` |  | pruned 2026-12-08: video + docs + code only | `projects/rollform/rollform-reel.mp4` (15.0 s, 16 MB) | - |
| `projects/sarvam-47-roles` | Sarvam AI: 47 roles, sirf coders nahi | kept whole; 1080 render awaits OK | `projects/sarvam-47-roles/out/sarvam-47-roles_preview_540x960_60fps_v2.mp4` (62.0 s, 28 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |
| `projects/studio10-teardown` | 10 Tools, 1 Studio: a teardown | pruned 2026-12-08: video + docs + code only | `projects/studio10-teardown/out/studio10-teardown_liam_preview_540x960_60fps.mp4` (59.7 s, 48 MB) | README.md, NOTE.md, docs, post, scripts, src, web/src |

## Top-level out/ (engine-variant reels)

- `out/cinematics10seconds.mp4` (20.1 s, 5 MB)
- `out/github-trending-part1.mp4` (52.7 s, 72 MB)
- `out/github-trending-part3.mp4` (37.1 s, 45 MB)
- `out/github-trending-part4.mp4` (57.4 s, 66 MB)
- `out/motion-flex_claude_16x9.mp4` (29.1 s, 14 MB)
- `out/motion-flex_claude_full.mp4` (43.6 s, 20 MB)
- `out/motion-flex_claude_full_bigdawgs.mp4` (48.0 s, 21 MB)
- `out/motion-flex_claude_full_daftpunk.mp4` (36.9 s, 17 MB)
- `out/motion-flex_claude_full_murderinmymind.mp4` (38.0 s, 17 MB)
- `out/motion-flex_claude_full_oppenheimer.mp4` (42.2 s, 20 MB)
- `out/motion-flex_claude_full_trndsttr.mp4` (35.1 s, 17 MB)
- `out/motion-flex_claude_reel.mp4` (29.1 s, 16 MB)
- `out/motion-flex_claude_reel_bigdawgs.mp4` (32.0 s, 17 MB)
- `out/motion-flex_claude_reel_daftpunk.mp4` (25.3 s, 14 MB)
- `out/motion-flex_claude_reel_dubplate.mp4` (32.8 s, 19 MB)
- `out/motion-flex_claude_reel_murderinmymind.mp4` (26.0 s, 14 MB)
- `out/motion-flex_claude_reel_oppenheimer.mp4` (28.1 s, 16 MB)
- `out/motion-flex_claude_reel_trndsttr.mp4` (24.0 s, 14 MB)
- `out/motion-flex_integrated_60.mp4` (44.7 s, 28 MB)
- `out/motion-flex_intro_60.mp4` (14.7 s, 38 MB)
- `out/motion-flex_possibilities_60.mp4` (30.0 s, 4 MB)
- `out/screengrab for reel ffmpeg .mp4` (16.8 s, 28 MB)
- `out/screengrab for reel ffmpeg part v2.mp4` (10.9 s, 18 MB)
- `out/screengrab for reel.mp4` (15.9 s, 27 MB)
