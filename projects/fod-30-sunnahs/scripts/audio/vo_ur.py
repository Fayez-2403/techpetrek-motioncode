"""The Urdu narration: Amjid (native Urdu, ElevenLabs library) on eleven_v3 for every line of scripts/audio/vo_lines_ur.json,
Urdu script so ز ف خ غ ق keep their Urdu tallaffuz. eleven_v3 ignores "speed", so a pitch-preserving atempo (1.1) follows.
Word times come from ElevenLabs Forced Alignment on the final wav against the exact script (v3's own timestamps collapse).
Writes audio/vo_ur/<id>.wav + words.json in the same shape as audio/vo/ (English). Takes cached in audio/takes_ur/.
Key: HKCU ELEVENLABS_API_KEY, never printed.
    python -X utf8 -P scripts/audio/vo_ur.py [--only id,id] [--seed N]
"""
import base64, hashlib, json, os, pathlib, subprocess, sys, time, uuid, urllib.error, urllib.request
ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = json.loads((ROOT / "scripts/audio/vo_lines_ur.json").read_text(encoding="utf-8")); V = DOC["voice"]
VO, TAKES = ROOT / "audio/vo_ur", ROOT / "audio/takes_ur"; VO.mkdir(parents=True, exist_ok=True); TAKES.mkdir(parents=True, exist_ok=True)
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


def post(url, data, ctype, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers={"xi-api-key": key(), "Content-Type": ctype}), timeout=300) as r: return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]; print("  retry:", e.code, msg)
            if e.code in (400, 401, 402, 403, 422): sys.exit("stopped: " + msg[:200])
            time.sleep(8 * (i + 1))
        except Exception as e: print("  retry:", e); time.sleep(8 * (i + 1))
    sys.exit("request failed")


def synth(text, seed):
    body = {"text": text, "model_id": V["model"], "seed": seed, "language_code": V["language"],
            "voice_settings": {"stability": V["stability"], "similarity_boost": V["similarity"], "style": V["style"]}}
    return post(f"https://api.elevenlabs.io/v1/text-to-speech/{V['voiceId']}/with-timestamps?output_format=mp3_44100_128", json.dumps(body).encode(), "application/json")


def align(wav, text):
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"text\"\r\n\r\n{text}\r\n".encode() +
            f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{wav.name}\"\r\nContent-Type: audio/wav\r\n\r\n".encode() + wav.read_bytes() + f"\r\n--{b}--\r\n".encode())
    return post("https://api.elevenlabs.io/v1/forced-alignment", body, f"multipart/form-data; boundary={b}")


wf = VO / "words.json"
allw = json.loads(wf.read_text(encoding="utf-8")) if wf.exists() else {}
for l in DOC["lines"]:
    if only and l["id"] not in only: continue
    seed = SEED if SEED is not None else l.get("seed", V["seed"])
    say = l.get("say", l["text"])                                      # a voice-only spelling (harakat) when the plain one is misread
    h = hashlib.sha1(json.dumps([say, V, seed], ensure_ascii=False).encode()).hexdigest()[:10]
    tf = TAKES / f"{l['id']}_{h}.json"
    if not tf.exists(): tf.write_text(json.dumps(synth(say, seed))); print("take", l["id"], "seed", seed)
    d = json.loads(tf.read_text())
    mp3 = TAKES / f"{l['id']}_{h}.mp3"; mp3.write_bytes(base64.b64decode(d["audio_base64"]))
    wav = VO / f"{l['id']}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af", f"atempo={V['tempo']},silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-62dB:start_silence=0.12,areverse",
                    "-ar", "48000", "-ac", "1", str(wav)], check=True)
    r = align(wav, say)
    ws = [{"w": w["text"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in r["words"] if w["text"].strip()]
    n = len(l["text"].split()); assert len(ws) == n, (l["id"], len(ws), n)
    allw[l["id"]] = {"take": tf.name, "words": ws}
    print(f"{l['id']:5s} {ws[-1]['end']:5.2f} s  {' '.join(w['w'] for w in ws)}")
wf.write_text(json.dumps(allw, indent=1, ensure_ascii=False), encoding="utf-8")
