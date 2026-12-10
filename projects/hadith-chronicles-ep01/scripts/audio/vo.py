"""The narrator (ElevenLabs George, multilingual v2: scripts/audio/vo_lines.json "voice") for every line in scripts/audio/vo_lines.json: one take per line through /with-timestamps, words
from the take's own character timestamps. Writes the same files the scratch voice wrote (audio/vo/<id>.wav, 48 kHz mono,
and audio/vo/words.json), so fit_timeline.py re-fits the picture to Liam's words. The scratch takes are kept in
audio/vo_scratch/. Takes are cached in audio/takes/ by text + settings, so a re-run spends nothing.
Key: HKCU ELEVENLABS_API_KEY (setx), read from the registry first, never printed.
    python scripts/audio/vo_liam.py [--only id,id] [--new]
"""
import base64, hashlib, json, os, pathlib, shutil, subprocess, sys, time, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8")); LINES = DOC["lines"]
for l in LINES: l["text"] = " ".join(c.get("ur") or c["hi"] for c in l["chunks"])
VO, TAKES = ROOT / "audio/vo", ROOT / "audio/takes"
V = DOC["voice"]
PUNCT = ".,!?:;…।\"'“”‘’()"
only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError: pass
    k = (k or os.environ.get("ELEVENLABS_API_KEY") or "").strip()
    if not k: sys.exit("ELEVENLABS_API_KEY is not set")
    return k


def synth(text, seed=None):
    body = {"text": text, "model_id": V["model"], "seed": seed if seed is not None else V["seed"], **({"language_code": V["language"]} if V.get("language") else {}),
            "voice_settings": {"stability": V["stability"], "similarity_boost": V["similarity"], "style": V["style"], **({"speed": V["speed"]} if V["model"] != "eleven_v3" else {})}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V['voiceId']}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key(), "Content-Type": "application/json"})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r: return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]; print("  retry:", e.code, msg)
            if "quota_exceeded" in msg or "missing_permissions" in msg: sys.exit("stopped: " + msg[:120])
            time.sleep(8 * (i + 1))
        except Exception as e: print("  retry:", e); time.sleep(8 * (i + 1))
    sys.exit("synthesis failed")


def words_of(text, al):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur = [], None
    for c, a, b in zip(ch, st, en):
        if c.isspace():
            if cur: out.append(cur); cur = None
            continue
        if cur is None: cur = {"w": "", "start": a, "end": b}
        cur["w"] += c; cur["end"] = b
    if cur: out.append(cur)
    res = []
    for w in out:
        t = w["w"].strip(PUNCT)
        if t: res.append({"w": t, "start": round(w["start"], 3), "end": round(w["end"], 3)})
    return res


VO.mkdir(parents=True, exist_ok=True); TAKES.mkdir(parents=True, exist_ok=True)
for f in list(VO.glob("*_raw.wav")) + list(VO.glob("words_raw.json")): f.unlink()
meta = json.loads((VO / "words.json").read_text(encoding="utf-8")) if (VO / "words.json").exists() and only else {}
spent = 0
for l in LINES:
    if only and l["id"] not in only: continue
    seed = l.get("seed", V["seed"])                                     # a per-line seed for a retake
    h = hashlib.sha1((l["text"] + json.dumps(V, sort_keys=True) + str(seed)).encode()).hexdigest()[:10]
    cache = TAKES / f"{V['name'].split()[0].lower()}_{l['id']}_{h}.json"
    if cache.exists() and "--new" not in sys.argv: d = json.loads(cache.read_text())
    else: d = synth(l["text"], seed); cache.write_text(json.dumps(d)); spent += len(l["text"])
    mp3 = VO / f"{l['id']}.mp3"; mp3.write_bytes(base64.b64decode(d["audio_base64"]))
    TEMPO = V.get("tempo", 1.0)   # eleven_v3/v4 ignore "speed" for Urdu: a pitch-preserving atempo, word times scaled to match
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(mp3), "-af", f"atempo={TEMPO}", "-ar", "48000", "-ac", "1", str(VO / f"{l['id']}.wav")], check=True)
    al = d.get("alignment") or d["normalized_alignment"]
    ws = words_of(l["text"], al)
    ws = [{"w": x["w"], "start": round(x["start"] / TEMPO, 3), "end": round(x["end"] / TEMPO, 3)} for x in ws]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(VO / f"{l['id']}.wav")], capture_output=True, text=True).stdout)
    meta[l["id"]] = {"words": ws, "dur": round(dur, 3)}
    print(f"{l['id']:9s} {dur:5.2f} s (speech ends {ws[-1]['end']:.2f})  |", " ".join(w["w"] for w in ws))
(VO / "words.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
print("characters sent:", spent)
