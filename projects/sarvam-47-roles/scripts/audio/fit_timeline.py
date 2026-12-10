"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json); every picture beat is the start time of a
spoken word. Writes web/public/timeline.json ({beats, lines}), web/public/captions.json and audio/vo/placement.json.
    python -X utf8 scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ.-]", "", s).lower().strip(".")
at, t = {}, 0.0
for l in LINES:
    t += l["gap"]; at[l["id"]] = t - W[l["id"]]["words"][0]["start"]; t = at[l["id"]] + W[l["id"]]["words"][-1]["end"]


def w(lid, token, k=0, key="start"):
    hits = [x for x in W[lid]["words"] if norm(x["w"]) == norm(token)]
    if not hits: raise KeyError(f"{lid}: no {token!r} in {[x['w'] for x in W[lid]['words']]}")
    return r3(at[lid] + hits[min(k, len(hits) - 1)][key])


s = lambda lid: r3(at[lid] + W[lid]["words"][0]["start"])
e = lambda lid: r3(at[lid] + W[lid]["words"][-1]["end"])
B = {
 "hook": s("hook"), "h_india": w("hook", "India"), "h_leading": w("hook", "leading"), "h_ai": w("hook", "AI"), "h_company": w("hook", "company"), "h_khule": w("hook", "खुले"),
 "h_47": w("hook", "सैंतालीस"), "h_roles": w("hook", "roles"), "h_sarvam": w("hook", "Sarvam"), "h_india2": w("hook", "India", 1), "h_apni": w("hook", "अपनी"), "h_company2": w("hook", "company", 1), "hook_end": e("hook"),
 "source": s("source"), "s_dekho": w("source", "देखो"), "s_sarvam": w("source", "Sarvam"), "s_careers": w("source", "careers"), "s_page": w("source", "page"), "s_7": w("source", "सात"),
 "s_dec": w("source", "December"), "s_poori": w("source", "पूरी"), "s_47": w("source", "सैंतालीस"), "s_open": w("source", "Open"), "s_positions": w("source", "Positions"), "source_end": e("source"),
 "reveal": s("reveal"), "r_coders": w("reveal", "coders"), "r_nahi": w("reveal", "नहीं"), "r_motion": w("reveal", "Motion"), "r_designer": w("reveal", "Designer"), "r_technical": w("reveal", "Technical"),
 "r_writer": w("reveal", "Writer"), "r_chahiye": w("reveal", "चाहिए"), "r_22": w("reveal", "बाईस"), "r_roles": w("reveal", "roles"), "r_eng": w("reveal", "engineering"), "r_bahar": w("reveal", "बाहर"), "reveal_end": e("reveal"),
 "eng": s("eng"), "e_14": w("eng", "चौदह"), "e_backend": w("eng", "backend"), "e_frontend": w("eng", "frontend"), "e_api": w("eng", "API"), "e_ml": w("eng", "ML"),
 "e_data": w("eng", "data"), "e_staff": w("eng", "staff"), "eng_end": e("eng"),
 "infra": s("infra"), "i_5": w("infra", "पाँच"), "i_inference": w("infra", "inference"), "i_kernels": w("infra", "kernels"), "i_perf": w("infra", "performance"),
 "i_security": w("infra", "security"), "i_5b": w("infra", "पाँच", 1), "i_devsecops": w("infra", "DevSecOps"), "i_grc": w("infra", "GRC"), "infra_end": e("infra"),
 "beyond": s("beyond"), "b_22": w("beyond", "बाईस"), "b_mkt": w("beyond", "Marketing"), "b_7": w("beyond", "सात"), "b_sales": w("beyond", "Sales"), "b_6": w("beyond", "छह"),
 "b_part": w("beyond", "partnerships"), "b_3": w("beyond", "तीन"), "b_prod": w("beyond", "product"), "b_2": w("beyond", "दो"), "b_baaki": w("beyond", "बाकी"), "b_4": w("beyond", "चार"),
 "b_hr": w("beyond", "HR"), "beyond_end": e("beyond"),
 "cities": s("cities"), "c_blr": w("cities", "Bengaluru"), "c_35": w("cities", "पैंतीस"), "c_del": w("cities", "Delhi"), "c_9": w("cities", "नौ"), "c_bom": w("cities", "Mumbai"),
 "c_3": w("cities", "तीन"), "c_ft": w("cities", "full-time"), "c_os": w("cities", "on-site"), "c_remote": w("cities", "remote"), "cities_end": e("cities"),
 "tip": s("tip"), "t_posting": w("tip", "posting"), "t_likha": w("tip", "लिखा"), "t_kam": w("tip", "कम"), "t_3": w("tip", "तीन"), "t_reel": w("tip", "reel"), "t_we": w("tip", "We"),
 "t_easing": w("tip", "easing"), "tip_end": e("tip"),
 "cta": s("cta"), "k_47": w("cta", "सैंतालीस"), "k_list": w("cta", "list"), "k_links": w("cta", "links"), "k_comment": w("cta", "Comment"), "k_sarvam": w("cta", "Sarvam"),
 "k_dm": w("cta", "DM"), "k_aur": w("cta", "और", 1), "k_follow": w("cta", "follow"), "k_tech": w("cta", "Tech"), "k_trek": w("cta", "Trek"), "cta_end": e("cta"),
}
B["end"] = r3(e("cta") + 0.75)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"motion", "designer", "technical", "writer", "47", "22", "14", "5", "7", "6", "3", "2", "4", "35", "9", "careers", "december", "engineering",
        "marketing", "full-time", "on-site", "remote", "reel", "easing", "curves", "sarvam", "dm", "tech", "pe", "trek", "coders", "india", "leading", "open", "positions"}
kw = lambda r: r.lower().strip(".,!?:;") in KEYW
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split(); words, j = [], 0
    for r in rom:
        x = dict(tts[j]); j += 1
        for _ in range(l.get("spans", {}).get(r.strip(".,!?:"), 1) - 1): x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": kw(r)})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:9s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
