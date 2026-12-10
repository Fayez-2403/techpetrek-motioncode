"""The Frames of Deen narrator (our ElevenLabs instant clone of the earlier reel's Kokoro bm_george voice, audio/voice/voice.json)
for every line of scripts/audio/vo_lines.json: one take per line through /with-timestamps (eleven_multilingual_v2, English),
words from the take's own character timestamps. Writes audio/vo/<id>.wav (48 kHz mono) + audio/vo/words.json.
Takes are cached in audio/takes/ by text + settings. Key: HKCU ELEVENLABS_API_KEY, never printed.
    python -X utf8 -P scripts/audio/vo_clone.py [--only id,id] [--seed N] [--scratch]
"""
import base64, hashlib, json, os, pathlib, subprocess, sys, time, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
VID = json.loads((ROOT / "audio/voice/voice.json").read_text())["voice_id"]
if "--scratch" in sys.argv: VID = "JBFqnCBsd6RMkjVDRZzb"   # ElevenLabs premade "George": scratch until the clone is verified
VO, TAKES = ROOT / "audio/vo", ROOT / "audio/takes"; VO.mkdir(parents=True, exist_ok=True); TAKES.mkdir(parents=True, exist_ok=True)
V = {"model": "eleven_multilingual_v2", "stability": 0.75, "similarity": 0.9, "style": 0.0, "speed": 0.86, "seed": 3}   # v6: the humble read (v5 was stability .55, speed .95)
PUNCT = ".,!?:;…\"'“”‘’()"
only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
SEED = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else None


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError: pass
    k = (k or os.environ.get("ELEVENLABS_API_KEY") or "").strip()
    if not k: sys.exit("ELEVENLABS_API_KEY is not set")
    return k


def synth(text, seed):
    body = {"text": text, "model_id": V["model"], "seed": seed, "language_code": "en",
            "voice_settings": {"stability": V["stability"], "similarity_boost": V["similarity"], "style": V["style"], "speed": V["speed"], "use_speaker_boost": True}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key(), "Content-Type": "application/json"})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r: return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]; print("  retry:", e.code, msg)
            if "quota_exceeded" in msg or "missing_permissions" in msg or e.code in (400, 401): sys.exit("stopped: " + msg[:160])
            time.sleep(8 * (i + 1))
        except Exception as e: print("  retry:", e); time.sleep(8 * (i + 1))
    sys.exit("synthesis failed")


def words_of(al):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur = [], None
    for c, a, b in zip(ch, st, en):
        if c.isspace():
            if cur: out.append(cur); cur = None
            continue
        if cur is None: cur = {"w": "", "start": a, "end": b}
        cur["w"] += c; cur["end"] = b
    if cur: out.append(cur)
    return [{"w": w["w"].strip(PUNCT), "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in out if w["w"].strip(PUNCT)]


wf = VO / "words.json"
allw = json.loads(wf.read_text(encoding="utf-8")) if wf.exists() else {}
for l in LINES:
    if only and l["id"] not in only: continue
    seed = SEED if SEED is not None else l.get("seed", V["seed"])
    say = l.get("say", l["text"])
    h = hashlib.sha1(json.dumps([say, VID, V, seed]).encode()).hexdigest()[:10]
    tf = TAKES / f"{l['id']}_{h}.json"
    if not tf.exists():
        tf.write_text(json.dumps(synth(say, seed))); print("take", l["id"], "seed", seed)
    d = json.loads(tf.read_text())
    mp3 = TAKES / f"{l['id']}_{h}.mp3"; mp3.write_bytes(base64.b64decode(d["audio_base64"]))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(VO / f"{l['id']}.wav")], check=True)
    allw[l["id"]] = {"take": tf.name, "words": words_of(d["alignment"])}
    ws = allw[l["id"]]["words"]; print(f"{l['id']:5s} {ws[-1]['end']:.2f} s  {' '.join(w['w'] for w in ws)}")
wf.write_text(json.dumps(allw, indent=1, ensure_ascii=False), encoding="utf-8")
