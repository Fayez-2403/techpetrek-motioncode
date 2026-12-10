"""Lay the narrator's lines on one timeline per variant: web/public/timeline_<lang>_<music>.json (lang en|ur, music m|nm).
  m : a sung opening before the hook, one slot per sunnah (voice + a breath), a sung salawat window over the finished dial,
      the closing line and a tail.
  nm: no song at all; the hook starts almost at once, and the salawat window holds the narrator's own line ("sal", Urdu only)
      over the glyph, or a short quiet hold in English.
Caption words come from the line's written text (the word count must match the take). Also writes
audio/<vo dir>/placement_<music>.json for the mix. The en_m timeline is also copied to timeline.json (the v4 default).
    python -X utf8 -P scripts/audio/fit_timeline.py            (all four)
"""
import json, pathlib, re, shutil
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = {"en": ("scripts/audio/vo_lines.json", "audio/vo"), "ur": ("scripts/audio/vo_lines_ur.json", "audio/vo_ur")}
GAP_HOOK, GAP_DAY, GAP, TAIL = 0.45, 0.75, 0.62, 1.2


def fit(lang, music):
    lines_p, vo_dir = SRC[lang]
    LINES = [l for l in json.loads((ROOT / lines_p).read_text(encoding="utf-8"))["lines"] if l.get("only", music) == music]
    W = json.loads((ROOT / vo_dir / "words.json").read_text(encoding="utf-8"))
    sung_in = 3.4 if music == "m" else 0.5
    salawat = 6.2 if music == "m" else (3.4 if lang == "ur" else 3.0)     # the window after s24, before the closing line
    t = sung_in; out = []; place = {}
    for i, l in enumerate(LINES):
        lid = l["id"]
        if lid == "sal": t = out[-1]["end"] + 1.3                         # the narrator's salawat lands after the glyph opens
        ws = W[lid]["words"]; cap = re.findall(r"[^\s]+", l["text"])
        assert len(cap) == len(ws), (lang, lid, cap, [w["w"] for w in ws])
        lead = ws[0]["start"]; start = t; place[lid] = round(start - lead, 3)
        words = [{"w": c, "s": round(start + w["start"] - lead, 3), "e": round(start + w["end"] - lead, 3)} for c, w in zip(cap, ws)]
        end = words[-1]["e"]
        out.append({"id": lid, "start": round(start, 3), "end": round(end, 3), "words": words})
        if lid == "hook": t = end + GAP_HOOK
        elif lid == "day": t = end + GAP_DAY
        elif lid == "s24": t = end + salawat
        elif lid == "sal": t = max(end + 1.0, out[-2]["end"] + salawat)
        else: t = end + GAP
    dur = round(out[-1]["end"] + TAIL, 3)
    L = {o["id"]: o for o in out}
    ids = [f"s{i:02d}" for i in range(1, 25)]; slots = []
    for k, sid in enumerate(ids):
        a = L[sid]["start"] - 0.18                                        # the scene lands just before the voice
        b = (L[ids[k + 1]]["start"] - 0.18) if k + 1 < len(ids) else L["s24"]["end"] + 0.9
        slots.append({"id": sid, "in": round(a, 3), "out": round(b, 3)})
    beats = {"sung_in": 0.0, "hook": L["hook"]["start"], "day": L["day"]["start"], "first": slots[0]["in"],
             "salawat": round(L["s24"]["end"] + 0.9, 3), "end": L["end"]["start"], "tail": round(L["end"]["end"], 3)}
    if "sal" in L: beats["sal"] = L["sal"]["start"]
    tl = {"lang": lang, "music": music, "duration": dur, "fps": 60, "lines": out, "slots": slots, "beats": beats}
    p = ROOT / f"web/public/timeline_{lang}_{music}.json"
    p.write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    (ROOT / vo_dir / f"placement_{music}.json").write_text(json.dumps(place, indent=1))
    if (lang, music) == ("en", "m"):
        shutil.copy(p, ROOT / "web/public/timeline.json"); (ROOT / vo_dir / "placement.json").write_text(json.dumps(place, indent=1))
    sl = [round(s["out"] - s["in"], 2) for s in slots]
    print(f"{lang}_{music}: {dur} s  slots {min(sl)}-{max(sl)} s  beats {json.dumps(beats)}")


if __name__ == "__main__":
    for lang in ("en", "ur"):
        for music in ("m", "nm"): fit(lang, music)
