"""On-screen Arabic, cut from the saved sunnah.com page text by word position (never typed by hand), so every letter and
haraka is the page's own. Only sunnah.com's invisible direction marks (U+200F), quote marks and a trailing full stop or
comma are dropped. Writes "ar" into web/public/sunnahs.json and checks each span is a substring of its page.
    python -X utf8 -I scripts/arabic_spans.py
"""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
M = json.loads((ROOT / "docs/arabic_matn.json").read_text(encoding="utf-8"))
norm = lambda s: re.sub(r"\s+", " ", s.replace("‏", "").replace('"', "")).strip()
SPAN = {"s01": ("bukhari:6324", 15, 23), "s02": ("bukhari:245", 0, 6), "s03": ("muslim:725a", 0, 6), "s04": ("bukhari:214", 0, 3),
        "s05": ("bukhari:527", 0, 2), "s06": ("bukhari:168", 0, 8), "s07": ("bukhari:5855", 0, 8), "s08": ("bukhari:1981", 6, 7),
        "s09": ("tirmidhi:1956", 0, 5), "s10": ("bukhari:12", 2, 9), "s11": ("bukhari:12", 0, 1), "s12": ("bukhari:6018", None, "فَلْيَقُلْ"),
        "s13": ("bukhari:6116", 0, 1), "s14": ("abudawud:1319", 0, 3), "s15": ("bukhari:6307", 1, 11), "s16": ("muslim:408", 0, 7),
        "s17": ("bukhari:1981", 0, 5), "s18": ("abudawud:2356", 0, 11), "s19": ("bukhari:1981", 8, 12), "s20": ("bukhari:247", 0, 5),
        "s21": ("bukhari:6320", 0, 8), "s22": ("bukhari:2311", 202, 208), "s23": ("bukhari:247", 6, 10), "s24": ("bukhari:6324", 5, 8)}
out = {}
for k, (ref, a, b) in SPAN.items():
    w = norm(M[ref]).split(" ")
    if a is None: a = next(i for i, x in enumerate(w) if x == b); b = a + 3          # فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ
    frag = " ".join(w[a:b + 1]).rstrip(".،").strip()
    assert frag in norm(M[ref]), k
    out[k] = frag; print(k, ref, frag)
S = json.loads((ROOT / "web/public/sunnahs.json").read_text(encoding="utf-8"))
for e in S: e["ar"] = out[e["id"]]
(ROOT / "web/public/sunnahs.json").write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding="utf-8")
