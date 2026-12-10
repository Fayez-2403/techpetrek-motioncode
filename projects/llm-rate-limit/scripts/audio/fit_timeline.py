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
 "hook": s("hook"), "h_ctx": w("hook", "context"), "h_fit": w("hook", "fit"), "h_api": w("hook", "API"), "h_429": w("hook", "four"), "h_kyun": w("hook", "क्यों"), "hook_end": e("hook"),
 "turn": s("turn"), "t_ctx": w("turn", "context"), "t_rate": w("turn", "rate"), "t_alag": w("turn", "अलग"), "turn_end": e("turn"),
 "source": s("source"), "s_diagram": w("source", "diagram"), "s_request": w("source", "request"), "s_chalo": w("source", "चलो"), "source_end": e("source"),
 "identity": s("identity"), "i_key": w("identity", "key"), "i_org": w("identity", "organization"), "i_project": w("identity", "project"), "i_principal": w("identity", "principal"),
 "i_client": w("identity", "client"), "i_bharosa": w("identity", "भरोसा"), "identity_end": e("identity"),
 "estimate": s("estimate"), "e_llm": w("estimate", "LLM"), "e_est": w("estimate", "estimate"), "e_input": w("estimate", "input"), "e_max": w("estimate", "max"),
 "e_3000": w("estimate", "तीन"), "e_reserve": w("estimate", "reserve"), "estimate_end": e("estimate"),
 "limits": s("limits"), "l_rpm": w("limits", "RPM"), "l_tpm": w("limits", "TPM"), "l_conc": w("limits", "concurrency"), "l_10": w("limits", "दस"), "l_10k": w("limits", "दस", 1),
 "l_rpm2": w("limits", "RPM", 1), "l_ek": w("limits", "एक"), "limits_end": e("limits"),
 "bucket": s("bucket"), "b_token": w("bucket", "token"), "b_7000": w("bucket", "सात"), "b_3000": w("bucket", "तीन"), "b_4000": w("bucket", "चार"), "b_har": w("bucket", "हर"),
 "b_2000": w("bucket", "दो"), "bucket_end": e("bucket"),
 "race": s("race"), "r_gw": w("race", "gateways"), "r_3000": w("race", "तीन"), "r_dekha": w("race", "देखा"), "r_admit": w("race", "admit"), "r_6000": w("race", "छह"),
 "r_isliye": w("race", "इसलिए"), "r_atomic": w("race", "atomic"), "race_end": e("race"),
 "decision": s("decision"), "d_scopes": w("decision", "scopes"), "d_admit": w("decision", "admit"), "d_queue": w("decision", "queue"), "d_429": w("decision", "four"),
 "d_retry": w("decision", "Retry-After"), "decision_end": e("decision"),
 "slot": s("slot"), "sl_20": w("slot", "बीस"), "sl_20th": w("slot", "बीसवाँ"), "sl_conc": w("slot", "concurrency"), "sl_stream": w("slot", "stream"), "slot_end": e("slot"),
 "reconcile": s("reconcile"), "c_input": w("reconcile", "input"), "c_output": w("reconcile", "output"), "c_bache": w("reconcile", "बचे"), "c_400": w("reconcile", "चार"),
 "c_quota": w("reconcile", "quota"), "reconcile_end": e("reconcile"),
 "thesis": s("thesis"), "th_counter": w("thesis", "counter"), "th_pipeline": w("thesis", "pipeline"), "th_est": w("thesis", "estimate"), "th_res": w("thesis", "reserve"),
 "th_adm": w("thesis", "admit"), "th_rec": w("thesis", "reconcile"), "thesis_end": e("thesis"),
 "cta": s("cta"), "c_link": w("cta", "link"), "c_comment": w("cta", "Comment"), "c_limit": w("cta", "LIMIT"), "c_follow": w("cta", "follow"), "c_tech": w("cta", "Tech"),
}
B["presses"] = [r3(B["c_follow"] + k * 0.3) for k in range(4)]
B["end"] = r3(max(e("cta"), B["presses"][-1]) + 0.75)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"context", "window", "429", "429.", "429,", "rate", "limit", "api", "organization,", "project,", "principal,", "trust", "bharosa", "estimate", "2,000,", "1,000,", "3,000",
        "reserve.", "rpm,", "tpm", "concurrency.", "10", "10,000", "ek.", "token", "bucket", "7,000", "3,000", "4,000", "2,000", "6,000", "atomic", "step.", "admit,", "queue,",
        "retry-after", "20", "beesvaan", "slot", "stream", "600,", "400", "quota", "counter", "pipeline", "estimate,", "reserve,", "admit,", "reconcile.", "limit,", "follow", "tech", "pe", "trek."}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split(); words, j = [], 0
    for r in rom:
        x = dict(tts[j]); j += 1
        for _ in range(l.get("spans", {}).get(r.strip(".,!?:"), 1) - 1): x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": r.lower() in KEYW})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:9s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
