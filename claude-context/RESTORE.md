# Continue on a new laptop

## 1. Code (from GitHub)
```
git clone https://github.com/Fayez-2403/techpetrek-motioncode.git motion-as-code
```
- **Install:** Node 20+, Bun, Python 3.12, ffmpeg, and Google Chrome (the capture scripts use
  `C:/Program Files/Google/Chrome/Application/chrome.exe`).
- **Python packages:** numpy, scipy, pillow, pyloudnorm, mediapipe, ezdxf, trimesh, manifold3d and faster-whisper (install
  what a script imports).
- **Each Three.js reel:** run `npm install` in `projects/<reel>/web` (three 0.180.0, vite 6.3.5). The old `node_modules`
  junctions are not in git.
- **Keys:** set them again as user environment variables. They are never in git.
  ```
  setx ELEVENLABS_API_KEY "..."
  setx KIE_API_KEY "..."
  ```

## 2. Heavy files (not in git, about 15 GB)
Renders, voice takes, covers, per-project fonts, downloads and `app/` media. On the OLD laptop, plug in a USB drive or open a
synced folder, then run:
```
python -P tools/handoff/export_bundle.py --dest E:\motion-bundle          # add --dry first to see the size
```
On the NEW laptop, copy the contents of `E:\motion-bundle\repo\` over the cloned repo (same relative paths).
- **Fonts only, without the bundle:** copy `.claude/skills/motion-studio/templates/reel/public/fonts/*` into the project's
  `web/public/fonts/`.
- **Reinstall instead of copying:** tools/ComfyUI, tools/blender, tools/genjutsu and the other `tools/*` repos.

## 3. Claude context (this session's memory)
Claude Code keeps per-project memory in `%USERPROFILE%\.claude\projects\<encoded path>\memory\`. The encoded path is the repo
path with `:` and `\` replaced by `-`. For example, `C:\Users\ce\motion-as-code` becomes `c--Users-ce-motion-as-code`.
```
mkdir %USERPROFILE%\.claude\projects\<encoded path>\memory
copy claude-context\memory\*.md %USERPROFILE%\.claude\projects\<encoded path>\memory\
```
Then start Claude Code in the repo and say: "read claude-context/SESSION_HANDOFF.md and continue".

**Optional, the full transcript:**
1. Copy `claude\e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d.jsonl` from the bundle into
   `%USERPROFILE%\.claude\projects\<encoded path>\`.
2. Run `claude --resume` in the repo and pick it.

It is 1.5 GB and private, so it never goes to GitHub. In `aftercode.md`, the git email is redacted in this public copy.
