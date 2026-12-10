"""Real word timings for the narration: eleven_v3's own timestamps collapse at line ends (the last words pile onto one
instant), so every line is re-aligned with ElevenLabs Forced Alignment on the final (atempo'd) audio/vo/<id>.wav against
the exact script text. Rewrites audio/vo/words.json (words + dur); fit_timeline.py then reads it.
Key: HKCU ELEVENLABS_API_KEY, never printed.
    python -X utf8 -P scripts/audio/align.py
"""
import json, os, pathlib, re, subprocess, uuid, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))
VO = ROOT / "audio/vo"


def key():
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: return winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0].strip()
    except OSError: return os.environ.get("ELEVENLABS_API_KEY", "").strip()


def align(wav, text):
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"text\"\r\n\r\n{text}\r\n".encode() +
            f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{wav.name}\"\r\nContent-Type: audio/wav\r\n\r\n".encode() + wav.read_bytes() + f"\r\n--{b}--\r\n".encode())
    req = urllib.request.Request("https://api.elevenlabs.io/v1/forced-alignment", data=body, headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={b}"})
    return json.loads(urllib.request.urlopen(req, timeout=180).read())


meta = {}
for l in DOC["lines"]:
    text = " ".join(c.get("ur") or c["hi"] for c in l["chunks"]); wav = VO / f"{l['id']}.wav"
    r = align(wav, text)
    ws = [{"w": w["text"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in r["words"] if w["text"].strip()]
    n_script = len(text.split()); assert len(ws) == n_script, (l["id"], len(ws), n_script)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)], capture_output=True, text=True).stdout)
    meta[l["id"]] = {"words": ws, "dur": round(dur, 3)}
    gaps = [round(b["start"] - a["start"], 2) for a, b in zip(ws, ws[1:])]
    print(f"{l['id']:9s} {dur:5.2f} s  words {len(ws)}  min step {min(gaps):.2f}  last {ws[-1]['w']}@{ws[-1]['start']:.2f}")
(VO / "words.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
