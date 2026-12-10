"""v4: every sung piece of the duet as its own short ElevenLabs Music track (3 s lead-in, the sung lines, a 3 s tail), all in one
key and tempo (src/config/song_v4.json), because one long song misplaces lyrics. Each piece is checked with Scribe: every
'must' fact phrase has to be heard, else it is re-rolled (up to --tries). Writes audio/song/v4/<id>.mp3 + <id>.words.json.

    python scripts/audio/pieces_v4.py [--only vA] [--force] [--tries 3]
"""
import io, json, pathlib, subprocess, sys, time, uuid, urllib.request, urllib.error
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from vo import key, ROOT  # noqa: E402

CFG = json.loads((ROOT / "src/config/song_v4.json").read_text(encoding="utf-8"))
OUT = ROOT / "audio/song/v4"
OUT.mkdir(parents=True, exist_ok=True)
only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
tries = int(sys.argv[sys.argv.index("--tries") + 1]) if "--tries" in sys.argv else 3
G_POS = ["qawwali", "sufi qawwali mehfil", "harmonium", "tabla", "dholak", "group hand claps", "acoustic live room", CFG["key"],
         f"{CFG['bpm']} bpm", "warm and smooth"]
G_NEG = ["electronic drums", "edm", "trap", "rock", "electric guitar", "western pop", "autotune", "synth bass", "english lyrics", "rap"]


def scribe(mp3):
    wav = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp3), "-f", "wav", "-ac", "1", "pipe:1"], capture_output=True, check=True).stdout
    bd = uuid.uuid4().hex
    body = (f"--{bd}\r\nContent-Disposition: form-data; name=\"model_id\"\r\n\r\nscribe_v1\r\n"
            f"--{bd}\r\nContent-Disposition: form-data; name=\"language_code\"\r\n\r\nhin\r\n"
            f"--{bd}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"t.wav\"\r\nContent-Type: audio/wav\r\n\r\n").encode() + wav + f"\r\n--{bd}--\r\n".encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body,
                                 headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={bd}"})
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    return d.get("text", ""), [{"t0": w["start"], "t1": w["end"], "w": w["text"]} for w in d.get("words", []) if w.get("type") == "word"]


def gen(pid, p):
    dur = p.get("dur") or max(5000, int(round(sum(len(x) for x in p["sing"]) / 11.0 * 2)) * 500)   # ~11 Devanagari chars per sung second (v3 verses)
    plan = {"positive_global_styles": G_POS, "negative_global_styles": G_NEG, "sections": [
        {"section_name": "Lead-in", "positive_local_styles": ["instrumental", "harmonium phrase", "tabla", "claps"],
         "negative_local_styles": ["vocals", "singing", "humming"], "duration_ms": 3000, "lines": []},
        {"section_name": "Sung", "positive_local_styles": CFG["voices"][p["singer"]] + ["the singing starts at the very start of this section"],
         "negative_local_styles": ["english words"], "duration_ms": dur, "lines": p["sing"]},
        {"section_name": "Tail", "positive_local_styles": ["instrumental", "harmonium and tabla", "claps"],
         "negative_local_styles": ["vocals", "singing", "humming"], "duration_ms": 3000, "lines": []}]}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                                 data=json.dumps({"model_id": "music_v1", "composition_plan": plan}, ensure_ascii=False).encode(),
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"})
    for i in range(3):
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return r.read(), dur
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            print("  retry", e.code, msg)
            time.sleep(8 * (i + 1))
    sys.exit("music failed")


def _toks(s):
    import re
    s = s.replace("\u093c", "").replace("\u0901", "\u0902")
    return [w for w in re.split(r"[\s,.?!:\u0964\-]+", s) if w]


def recall(text, p):
    lyr = _toks(" ".join(p["sing"]))
    heard = set(_toks(text))
    return sum(1 for w in lyr if w in heard) / max(1, len(lyr))


def ok(text, p):
    t2 = text.replace("\u093c", "").replace("\u0901", "\u0902")
    miss = [alts[0] for alts in p.get("must", []) if not any(a.replace("\u093c", "").replace("\u0901", "\u0902") in t2 for a in alts)]
    r = recall(text, p)
    return (not miss and r >= 0.4), miss + ([f"recall {r:.0%}"] if r < 0.4 else [])


for pid, p in CFG["pieces"].items():
    if only and pid != only:
        continue
    mp3, wj = OUT / f"{pid}.mp3", OUT / f"{pid}.words.json"
    if mp3.exists() and wj.exists() and "--force" not in sys.argv:
        print(f"{pid}: cached")
        continue
    for k in range(tries):
        data, dur = gen(pid, p)
        cand = OUT / f"{pid}.take{k + 1}.mp3"
        cand.write_bytes(data)
        text, words = scribe(cand)
        good, miss = ok(text, p)
        print(f"{pid} take {k + 1} ({dur / 1000:.1f} s sung, recall {recall(text, p):.0%}): {'OK' if good else 'FAIL ' + str(miss)}\n   heard: {text}", flush=True)
        if good and words:
            cand.replace(mp3)
            wj.write_text(json.dumps({"text": text, "words": words}, ensure_ascii=False, indent=1), encoding="utf-8")
            break
    else:
        print(f"{pid}: no take passed after {tries}; keeping the last take for a listen")
