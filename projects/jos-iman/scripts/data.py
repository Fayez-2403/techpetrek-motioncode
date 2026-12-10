"""Iman (Journals of Sunnah): the reel's one timeline, written to src/config/iman.json and SCENE_TIMINGS.json.
Times come from ElevenLabs Scribe on the reference reel's own audio (audio/ref/scribe_urd.json: 116 words, instagram.com/reel/
De2f6IsTVXY by @arhaan_seek). Each Urdu-script word below is the spelling of one Scribe word, in order (asserted), checked against the
reference's own on-screen captions (docs/factcheck.md). The voice is never baked into the post file: it is added in Instagram.
    python -X utf8 scripts/data.py
"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
FPS, DUR = 60, 41.383                       # the reference audio is 41.38 s; 2483 frames at 60 fps
sc = json.loads((ROOT / "audio/ref/scribe_urd.json").read_text(encoding="utf-8"))
W = [w for w in sc["words"] if w["type"] == "word"]
assert len(W) == 116, len(W)

# (first word, last word, Urdu tokens (one per Scribe word, RTL order of reading), English)
LINES = [
 (0, 7,  "اگر یقین ہو کہ اللہ میرا مددگار ہے", "If I am certain that Allah is my Helper"),
 (8, 17, "اور یقین ہو کہ اللہ ہر آن میرے ساتھ ہے،", "and certain that Allah is with me every moment,"),
 (18, 22, "پھر کوئی خوف؟ کس خوف؟", "then what fear? Fear of what?"),
 (23, 28, "کوئی شے اللہ سے بالاتر ہے؟", "Is anything above Allah?"),
 (29, 34, "کوئی قوت اس_سے زیادہ طاقتور ہے؟", "Is any power mightier than Him?"),
 (35, 41, "کوئی اس_کے ارادے کو بدلنے والا ہے؟", "Can anyone change what He intends?"),
 (42, 49, "کوئی اس_کی مشیت کے آڑے آنے والا ہے؟", "Can anyone stand in the way of His will?"),
 (50, 56, "یہی بات ہے جو حضور_ﷺ نے فرمائی۔", "This is exactly what the Prophet ﷺ said."),
 (57, 63, "یہ ایمان کا حاصل ہے لب لباب", "This is the fruit of iman, its very essence:"),
 (64, 74, "کہ دیکھو اچھی طرح اس بات کو ذہن نشین کر لو۔", "look, settle this firmly in your mind."),
 (75, 83, "اگر تمام انسان مل_کر تمہیں کوئی نقصان پہنچانا چاہے،", "If all of mankind together wanted to harm you,"),
 (84, 86, "نہیں پہنچا سکتے۔", "they could not,"),
 (87, 94, "مگر جو کچھ اللہ نے لکھ دیا ہو۔", "except what Allah has already written."),
 (95, 103, "اور تمام انسان مل_کر تمہیں کوئی نفع پہنچانا چاہے،", "And if all of mankind together wanted to benefit you,"),
 (104, 106, "نہیں پہنچا سکتے۔", "they could not,"),
 (107, 115, "مگر وہ شے جو اللہ نے طے کر دی۔", "except what Allah has decreed."),
]
lines = []
for a, b, ur, en in LINES:
    toks = [t.replace("_", " ") for t in ur.split(" ")]
    assert len(toks) == b - a + 1, (a, b, len(toks), ur)
    words = [{"w": t, "t0": round(W[a + i]["start"], 3), "t1": round(W[a + i]["end"], 3), "src": W[a + i]["text"]} for i, t in enumerate(toks)]
    lines.append({"ur": " ".join(toks), "en": en, "t0": words[0]["t0"], "t1": words[-1]["t1"], "words": words})
for i, l in enumerate(lines):                              # a line stays until the next one starts (or the reel ends)
    l["until"] = lines[i + 1]["t0"] - 0.06 if i + 1 < len(lines) else DUR

# the hadith, verbatim: Jami` at-Tirmidhi 2516 (Arabic from the sunnah.com text, via the open hadith-api dataset; docs/factcheck.md)
HADITH = [
 {"t0": W[75]["start"] - 0.1, "t1": W[95]["start"] - 0.12, "ar": "وَلَوِ اجْتَمَعُوا عَلَى أَنْ يَضُرُّوكَ بِشَيْءٍ لَمْ يَضُرُّوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ عَلَيْكَ"},
 {"t0": W[95]["start"] - 0.1, "t1": DUR, "ar": "وَاعْلَمْ أَنَّ الأُمَّةَ لَوِ اجْتَمَعَتْ عَلَى أَنْ يَنْفَعُوكَ بِشَيْءٍ لَمْ يَنْفَعُوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ لَكَ"},
]
# shots: each cut 0.04 s before the line's first word (a speech onset). clip = public/clips/<id>.mp4 (scripts/prep_clips.py)
cut = lambda i: round(W[i]["start"] - 0.04, 3)
SHOTS = [
 ("kaaba_night", 0.0, "Masjid al-Haram at night: the Kaaba and the crowd"),
 ("haram_roof", cut(8), "the Kaaba from the roof at night, minarets"),
 ("uhud_clouds", cut(18), "Mount Uhud, Madinah, under clouds"),
 ("tawaf_above", cut(23), "tawaf seen from the upper floor"),
 ("uhud_minaret", cut(29), "Mount Uhud behind the minaret of the Uhud mosque"),
 ("makkah_hills", cut(35), "Makkah between its rocky hills, from above"),
 ("kaaba_day", cut(42), "the Kaaba by day, tawaf flowing"),
 ("green_dome", cut(50), "the green dome and minarets of Masjid an-Nabawi"),
 ("madinah_dusk", cut(57), "a Madinah mosque at blue hour (punch-in on 'dekho')"),
 ("arches", cut(75), "the Kaaba through the arches, all of the people"),
 ("kiswa_door", cut(87), "the Kaaba door, the kiswa's gold calligraphy"),
 ("haram_aerial", cut(95), "the Haram from above by day"),
 ("kaaba_night2", cut(104), "the Kaaba at night again (the loop back to frame 1)"),
]
shots = [{"id": s, "start": a, "end": (SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR), "what": what} for i, (s, a, what) in enumerate(SHOTS)]
PUNCH = cut(64)                                            # "kar dekho": the punch-in inside madinah_dusk
total = round(DUR * FPS)
data = {"_doc": __doc__.splitlines()[0], "fps": FPS, "duration": DUR, "frames": total, "lines": lines, "hadith": HADITH, "shots": shots, "punch": PUNCH}
(ROOT / "src/config/iman.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
scenes = []
for s in shots:
    f0, f1 = round(s["start"] * FPS), round(s["end"] * FPS)
    scenes.append({"id": s["id"], "start": s["start"], "end": s["end"], "from": f0, "durationInFrames": f1 - f0})
caps = [{"line": i, "text": l["en"], "words": [{"w": w["w"], "t0": w["t0"], "t1": w["t1"]} for w in l["words"]]} for i, l in enumerate(lines)]
tm = {"_doc": "Written by scripts/data.py from the reference audio's Scribe word times (never edit by hand).", "fps": FPS, "version": "v1",
      "variants": {"reel": {"width": 1080, "height": 1920, "durationInFrames": total, "seconds": DUR, "voSource": "reference reel audio (added in Instagram)",
                            "scenes": scenes, "captions": caps}}}
(ROOT / "SCENE_TIMINGS.json").write_text(json.dumps(tm, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(lines)} lines, {sum(len(l['words']) for l in lines)} words, {len(shots)} shots, {total} frames")
for s in shots: print(f"  {s['start']:6.2f}-{s['end']:6.2f}  {s['id']:14s} {s['what']}")
