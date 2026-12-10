"""Cut each shot's Pexels source (assets/licensed/pexels_<id>.mp4, Pexels License) to a 1080x1920 clip in public/clips/<shot>.mp4:
the source range [s0, s0 + shot length + 0.6 s], a 9:16 crop (x, y, w, h in source px; None = the whole portrait frame), scaled,
H.264 crf 15, no audio. Every crop was set by eye on full-size frames (docs/shotlist.md).
    python -X utf8 scripts/prep_clips.py
"""
import json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parents[1]
LIC = ROOT / "assets/licensed"
D = json.loads((ROOT / "src/config/iman.json").read_text(encoding="utf-8"))
SRC = {   # shot: (pexels id, source start s, crop or None)
 "kaaba_night":  ("34683762", 0.3, None),
 "haram_roof":   ("35189259", 0.5, None),
 "uhud_clouds":  ("18848379", 1.0, (615, 0, 810, 1440)),
 "tawaf_above":  ("35189254", 1.0, None),
 "uhud_minaret": ("18848378", 2.0, (1395, 0, 810, 1440)),
 "makkah_hills": ("35189267", 0.0, (0, 300, 810, 1440)),   # hills first; the clock tower only reaches the edge at the end
 "kaaba_day":    ("36592375", 4.0, None),
 "green_dome":   ("19240466", 0.3, None),
 "madinah_dusk": ("34918477", 0.5, None),
 "arches":       ("34872085", 2.0, None),
 "kiswa_door":   ("27411329", 1.0, (118, 0, 844, 1500)),
 "haram_aerial": ("35189276", 0.5, None),
 "kaaba_night2": ("34683762", 5.6, None),
}
(ROOT / "public/clips").mkdir(parents=True, exist_ok=True)
for s in D["shots"]:
    pid, s0, crop = SRC[s["id"]]
    src = LIC / f"pexels_{pid}.mp4"; out = ROOT / "public/clips" / f"{s['id']}.mp4"
    vf = (f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}," if crop else "") + "scale=1080:1920:flags=lanczos,setsar=1"
    dur = s["end"] - s["start"] + 0.6
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s0}", "-i", str(src), "-t", f"{dur:.3f}", "-vf", vf, "-an",
                    "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", str(out)], check=True)
    print(f"{s['id']:14s} pexels {pid} from {s0:.1f} s, {dur:.2f} s{'  crop ' + str(crop) if crop else ''}")
json.dump({k: {"pexels": v[0], "s0": v[1], "crop": v[2]} for k, v in SRC.items()}, open(ROOT / "assets/licensed/shots.json", "w"), indent=1)
