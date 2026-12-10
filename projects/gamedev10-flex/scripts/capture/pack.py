"""Pack the real media into web/public: clip segments as JPEG sequences at their own speed (1.0x, loaded lazily by the scene),
the ozz live captures, Godot AI's GIF, the stills, the original + gltfpack'd models, fonts and the logo.
    python -X utf8 -P scripts/capture/pack.py
"""
import json, pathlib, shutil, subprocess
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
O, S, PUB = ROOT / "assets/originals", ROOT / "assets/screenshots", ROOT / "web/public"
GF = O / "GameFactory-3A"
counts = {}


def seq(name, src, t0, t1, fps=24, w=1120, crop=None):   # 1120 = 2x the preview packs, never above the source width
    out = PUB / "seq" / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.jpg"): f.unlink()
    vf = (f"crop={crop}," if crop else "") + f"fps={fps},scale='min({w},iw)':-2:flags=lanczos"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t0), "-to", str(t1), "-i", str(src), "-vf", vf, "-q:v", "2", str(out / "%04d.jpg")], check=True)
    fs = sorted(out.glob("*.jpg"))
    for k, f in enumerate(fs): f.rename(out / f"{k:04d}.jpg")
    im = Image.open(out / "0000.jpg"); counts[name] = {"n": len(fs), "fps": fps, "w": im.width, "h": im.height}
    print(f"{name:10s} {len(fs):4d} frames {im.width}x{im.height}")


def img(rel, src, size, box=None):
    out = PUB / "img" / rel; out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    if box: im = im.crop(box)
    im.thumbnail((size, size), Image.LANCZOS); im.save(out, quality=95)


seq("unity", GF / "04.mp4", 4.0, 8.5)          # Unity: the racing game (recorded gameplay, 3AGameFactory)
seq("ue5", GF / "07.mp4", 8.0, 12.5)           # UE5: the open world
seq("godot", GF / "09.mp4", 4.0, 8.5)          # Godot 4: the neon arena
seq("threejs", GF / "16.mp4", 2.0, 6.5)        # three.js: the hills
seq("ue5b", GF / "05.mp4", 3.0, 5.0)           # UE5: the shooter (hook)
seq("hk_unity", GF / "04.mp4", 4.0, 5.0, fps=30, w=2040)    # hook montage: the same clips at full width (camera fills the frame)
seq("hk_ue5b", GF / "05.mp4", 3.0, 3.7, fps=30, w=2040)
seq("hk_godot", GF / "09.mp4", 4.0, 4.9, fps=30, w=2040)
seq("hk_three", GF / "16.mp4", 2.0, 3.4, fps=30, w=640)     # three.js clips are 640x360 at source
seq("unitymcp", O / "Unity-MCP/14.mp4", 8.0, 13.0)
seq("godotai", O / "godot-ai/03.gif", 0.0, 4.5)
seq("ozz_skin", O / "ozz-live/skinning_canvas.webm", 1.0, 4.5)
seq("ozz_blend", O / "ozz-live/blend_canvas.webm", 1.0, 4.5)
seq("ozz_ik", O / "ozz-live/foot_ik_canvas.webm", 1.0, 4.5)
img("jolt/horizon.jpg", O / "JoltPhysics/00.png", 900)
img("jolt/ds2.jpg", O / "JoltPhysics/01.png", 900)
img("terrain3d.jpg", O / "Terrain3D/00.jpg", 1200)
img("recast.jpg", O / "recastnavigation/00.png", 1600)
img("unity_editor.jpg", O / "Unity-MCP/00.png", 2000)
img("unreal_caps.jpg", S / "chongdashu__unreal-mcp_capabilities.png", 2000)
img("godot_hero.jpg", O / "godot-ai/00.png", 1600)
for n in ("GameFactory-3A", "meshoptimizer", "JoltPhysics", "recastnavigation", "ozz-animation", "Terrain3D", "Unity-MCP", "godot-ai", "unreal-mcp", "skills"):
    src = next(S.glob(f"*__{n}_repo.png"), None)
    if src: img(f"pages/{n}.jpg", src, 1280, (0, 0, 1280, 820))
(PUB / "models").mkdir(parents=True, exist_ok=True)
for m in ("chest", "biplane", "rover", "dragon"):
    shutil.copy(ROOT / f"assets/licensed/{m}.glb", PUB / f"models/{m}.glb")
    shutil.copy(ROOT / f"assets/gltfpack/{m}.cc.glb", PUB / f"models/{m}.packed.glb")
(PUB / "brand").mkdir(parents=True, exist_ok=True); shutil.copy(ROOT.parent / "repo17-flex/public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
(PUB / "fonts").mkdir(parents=True, exist_ok=True)
for f in ("Archivo-VF.ttf", "JetBrainsMono-VF.ttf", "Fredoka-VF.ttf"): shutil.copy(ROOT.parent / "repo17-flex/web/public/fonts" / f, PUB / "fonts" / f)
shutil.copy(ROOT / "docs/repos.json", PUB / "repos.json"); shutil.copy(ROOT / "docs/gltfpack_results.json", PUB / "gltfpack.json")
(PUB / "seq/counts.json").write_text(json.dumps(counts, indent=1)); print("ok")
