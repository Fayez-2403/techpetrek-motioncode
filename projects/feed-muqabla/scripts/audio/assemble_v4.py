"""v4: join the sung pieces (audio/song/v4/<id>.mp3, pieces_v4.py) into one song on the beat, in the order of song_v4.json, and
write the timeline the picture follows: SCENE_TIMINGS.v4.json (each sung line with its singer, caption words timed from Scribe,
a keyword pill per line, the board step per piece with cue times taken from the sung words) + public/audio/song_v4.wav +
public/audio/vo_v4.wav (only the spoken CTA: Liam's checked v3 brand line).

    python scripts/audio/assemble_v4.py [--drop-middle-chorus]
"""
import json, pathlib, re, subprocess, sys
import numpy as np, soundfile as sf, librosa
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SR = 44100
CFG = json.loads((ROOT / "src/config/song_v4.json").read_text(encoding="utf-8"))
P4 = ROOT / "audio/song/v4"
order = [o if isinstance(o, dict) else {"id": o} for o in CFG["order"]]
if "--drop-middle-chorus" in sys.argv:
    order = order[:5] + order[7:]


def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "pipe:1"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def piece(pid):
    for stem in (pid, f"{pid}.best"):
        if (P4 / f"{stem}.mp3").exists():
            return load(P4 / f"{stem}.mp3"), json.loads((P4 / f"{stem}.words.json").read_text(encoding="utf-8"))
    sys.exit(f"missing piece {pid}")


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


cache = {}
song = np.zeros((0, 2))
lines, board = [], []
XF = int(0.025 * SR)
count = {}
V3 = json.loads((ROOT / "audio/out/v3/lines_reel.json").read_text(encoding="utf-8"))
V3L = {l["id"]: l for l in V3["lines"]}
asides = []                                   # spoken asides over a piece's tail: (start, wav, line)


def spoken(src, phrase):
    l = V3L[src]
    w, _ = sf.read(ROOT / "audio/out/v3/reel" / f"{src}.wav", dtype="float64")
    phs = l["phrases"] if phrase is None else [l["phrases"][phrase]]
    a, b = max(0.0, phs[0]["t0"] - 0.05), min(len(w) / SR, phs[-1]["t1"] + 0.14)
    clip = w[int(a * SR):int(b * SR)].copy()
    f = int(0.01 * SR)
    clip[:f] *= np.linspace(0, 1, f)
    clip[-f:] *= np.linspace(1, 0, f)
    return clip, a, phs


for ent in order:
    pid = ent["id"]
    if pid not in cache:
        y, wj = piece(pid)
        mono = librosa.to_mono(y.T.astype(np.float32))
        beats = librosa.beat.beat_track(y=librosa.resample(mono, orig_sr=SR, target_sr=22050), sr=22050, units="time")[1]
        cache[pid] = (y, wj, beats)
    y, wj, beats = cache[pid]
    ws = wj["words"]
    w0, w1 = ws[0]["t0"], ws[-1]["t1"]
    bp = float(np.median(np.diff(beats))) if len(beats) > 2 else 0.6
    ph0 = float(np.median((beats - beats[0]) % bp)) + beats[0] if len(beats) else 0.0     # the grid's phase
    grid = np.arange(ph0 - 40 * bp, len(y) / SR + bp, bp)                                  # a regular grid (tails have weak beats)
    grid = grid[(grid >= 0) & (grid <= len(y) / SR)]
    beats = grid
    pre = 0.5
    sb = max([b for b in beats if b <= w0 - pre * bp] or [max(0.0, w0 - pre * bp)])
    last = ent is order[-1]
    sa = CFG["pieces"][pid].get("spoken_after")
    end_need = w1 + 0.25 * bp
    if sa:
        sclip, _, _ = spoken(sa["src"], sa["phrase"])
        end_need = w1 + 0.4 + len(sclip) / SR + 0.35            # the piece's own tail carries the spoken aside
    eb = len(y) / SR if last else min([b for b in beats if b >= end_need] or [len(y) / SR])
    seg = y[int(sb * SR):int(eb * SR)].copy()
    off = len(song) / SR - (XF / SR if len(song) else 0.0)            # where this segment starts in the song
    if len(song):
        fade = np.sin(np.linspace(0, np.pi / 2, XF)) ** 2
        song[-XF:] = song[-XF:] * (1 - fade[:, None]) + seg[:XF] * fade[:, None]
        song = np.vstack([song, seg[XF:]])
    else:
        song = seg
    count[pid] = count.get(pid, 0) + 1
    lid = f"{pid}#{count[pid]}"
    p = CFG["pieces"][pid]
    # split the sung words into the lyric's two lines: at the biggest gap near the expected split
    n1 = len(p["sing"][0].split())
    n2 = len(p["sing"][1].split()) if len(p["sing"]) > 1 else 0
    m = len(ws)
    k0 = max(1, min(m - 1, round(m * n1 / max(1, n1 + n2))))
    cand = range(max(1, k0 - 2), min(m - 1, k0 + 2) + 1) if n2 else [m]
    k = max(cand, key=lambda i: ws[i]["t0"] - ws[i - 1]["t1"]) if n2 and m > 2 else m
    groups = [ws[:k], ws[k:]] if n2 else [ws]
    phrases = []
    for gi, g in enumerate(groups):
        if not g:
            continue
        caps = p["cap"][gi].split()
        a, b = g[0]["t0"] - sb + off, g[-1]["t1"] - sb + off
        wts = [len(c) + 1 for c in caps]
        tot = sum(wts)
        tt, words = a, []
        for c, wgt in zip(caps, wts):
            d = (b - a) * wgt / tot
            words.append({"w": c, "t0": round(tt, 3), "t1": round(tt + d, 3)})
            tt += d
        phrases.append({"cap": p["cap"][gi], "t0": round(a, 3), "t1": round(b, 3), "words": words, "pill": p["pills"][gi]})
    st = phrases[0]["t0"]
    lines.append({"id": lid, "who": p["singer"], "scene": pid, "piece": pid, "start": st, "end": phrases[-1]["t1"],
                  "dur": round(phrases[-1]["t1"] - st, 3), "phrases": phrases})
    cue = {}
    keys = {"interview": "interview", "feed": "croron", "bhejo": "bhejoge", "maango": "maangoge", "inbox": "daak", "maang": "maang",
            "reads": "lakh", "writes": "6000", "khole": "khole", "gaga": "gaga", "inbox31": "tweet", "minute": "minute", "500": "500",
            "dheemi": "dheemi", "push": "push", "pull": "pull", "milan": "milan", "milao": "milao", "plan": "plan", "tradeoff": "tradeoff"}
    allw = [w for ph in phrases for w in ph["words"]]
    for name, tok in keys.items():
        hit = next((w for w in allw if norm(w["w"]).startswith(tok)), None)
        if hit:
            cue[name] = hit["t0"]
    board.append({"step": ent.get("board", p["board"]), "t0": round(off, 3), "t1": round(off + len(seg) / SR, 3), "cue": cue, "line": lid})
    if sa:
        sclip, a0, phs = spoken(sa["src"], sa["phrase"])
        st2 = round(phrases[-1]["t1"] + 0.4, 3)
        sph = []
        for ph in phs:
            sph.append({"cap": ph["cap"], "t0": round(st2 + ph["t0"] - a0, 3), "t1": round(st2 + ph["t1"] - a0, 3), "pill": sa.get("pill"),
                        "words": [{"w": w["w"], "t0": round(st2 + w["t0"] - a0, 3), "t1": round(st2 + w["t1"] - a0, 3)} for w in ph["words"]]})
        sid = f"say_{sa['src']}"
        lines.append({"id": sid, "who": sa["who"], "scene": "say", "start": sph[0]["t0"], "end": sph[-1]["t1"], "dur": round(sph[-1]["t1"] - sph[0]["t0"], 3),
                      "phrases": sph})
        asides.append((st2, sclip))
        cue_s = {"plan": sph[0]["t0"]} if sa["src"] == "j3" else {"tradeoff": sph[0]["t0"]}
        board.append({"step": sa.get("board", "answer"), "t0": round(phrases[-1]["t1"] + 0.2, 3), "t1": None, "cue": cue_s, "line": sid})
    print(f"{lid:10s} {p['singer']:6s} song {off:6.2f}-{off + len(seg) / SR:6.2f}  sung {st:6.2f}-{phrases[-1]['t1']:6.2f}  board {ent.get('board', p['board'])}")

# the spoken CTA (Liam, v3's checked take) after the last sung word
v3 = json.loads((ROOT / "audio/out/v3/lines_reel.json").read_text(encoding="utf-8"))
cta = next(l for l in v3["lines"] if l["id"] == "cta")
cta_wav, _ = sf.read(ROOT / "audio/out/v3/reel/cta.wav", dtype="float64")
cs = round(lines[-1]["end"] + 0.45, 3)
cph = []
pills = ["design", "FEED", "Trek", None, None, None]
for i, ph in enumerate(cta["phrases"]):
    cph.append({"cap": ph["cap"], "t0": round(cs + ph["t0"], 3), "t1": round(cs + ph["t1"], 3), "pill": pills[i] if i < len(pills) else None,
                "words": [{"w": w["w"], "t0": round(cs + w["t0"], 3), "t1": round(cs + w["t1"], 3)} for w in ph["words"]]})
lines.append({"id": "cta", "who": "liam", "scene": "cta", "start": cs, "end": round(cs + cta["dur"], 3), "dur": cta["dur"], "phrases": cph})
board.append({"step": "cta", "t0": round(cs - 0.3, 3), "t1": None, "cue": {"comment": cph[1]["t0"]}, "line": "cta"})
TOTAL = round(cs + cta["dur"] + 0.7, 3)
board[-1]["t1"] = TOTAL
for i in range(len(board) - 1):                       # each board step holds until the next begins
    board[i]["t1"] = board[i + 1]["t0"]
N = int(TOTAL * SR)
song_out = np.zeros((N, 2))
song_out[:min(N, len(song))] = song[:N]
sf.write(ROOT / "public/audio/song_v4.wav", song_out.astype(np.float32), SR, subtype="FLOAT")
vo = np.zeros(N)
i = int(cs * SR)
vo[i:i + len(cta_wav)] += cta_wav[:max(0, N - i)]
for st2, sclip in asides:
    j = int(st2 * SR)
    vo[j:j + len(sclip)] += sclip[:max(0, N - j)]
sf.write(ROOT / "public/audio/vo_v4.wav", vo.astype(np.float32), SR, subtype="PCM_16")
(ROOT / "SCENE_TIMINGS.v4.json").write_text(json.dumps({"fps": 60, "total": TOTAL, "frames": int(round(TOTAL * 60)), "karaoke": True, "cap_y": 930,
                                                        "song_end": round(len(song) / SR, 3), "lines": lines, "board": board},
                                                       ensure_ascii=False, indent=1), encoding="utf-8")
print(f"song {len(song) / SR:.2f} s, CTA {cs:.2f}-{cs + cta['dur']:.2f}, total {TOTAL:.2f} s")
