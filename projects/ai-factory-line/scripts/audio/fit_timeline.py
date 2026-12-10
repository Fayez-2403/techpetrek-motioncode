"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json); every picture beat is the start time of a
spoken word. Writes web/public/timeline.json ({beats, lines, tau}), web/public/captions.json and audio/vo/placement.json.
tau is the factory clock: reel seconds -> seconds after 20:48:00 UTC on 2 Dec 2026, keyed to the words, so the ledger, the
tickets and the wall clock read the real run records (web/public/runs.json) at those moments.
    python -X utf8 scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
RUNS = json.loads((ROOT / "web/public/runs.json").read_text(encoding="utf-8"))["runs"]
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
 "h_month": w("hook", "महीने"), "h_3127": w("hook", "तीन"), "h_pr": w("hook", "pull"), "h_ship": w("hook", "ship"), "h_wo": w("hook", "वो"),
 "h_bina": w("hook", "बिना"), "h_diff": w("hook", "diff"), "hook_end": e("hook"),
 "pain": s("pain"), "p_three": w("pain", "तीन"), "p_claude": w("pain", "Claude"), "p_two": w("pain", "दो"), "p_file": w("pain", "file"),
 "p_fight": w("pain", "लड़"), "p_har": w("pain", "हर"), "p_done": w("pain", "done"), "pain_end": e("pain"),
 "turn": s("turn"), "t_fark": w("turn", "फ़र्क"), "t_process": w("turn", "process"), "t_ai": w("turn", "AI"), "t_factory": w("turn", "factory"), "turn_end": e("turn"),
 "source": s("source"), "s_open": w("source", "open"), "s_ticket": w("source", "ticket"), "s_chalo": w("source", "चलो"), "source_end": e("source"),
 "spec": s("spec"), "sp_md": w("spec", "Markdown"), "sp_code": w("spec", "Code"), "sp_writer": w("spec", "spec-writer"), "sp_done": w("spec", "done"),
 "sp_chhe": w("spec", "छह"), "sp_saboot": w("spec", "सबूत"), "spec_end": e("spec"),
 "wt": s("worktree"), "w_git": w("worktree", "git"), "w_wt": w("worktree", "worktree"), "w_koi": w("worktree", "कोई"), "w_adhoora": w("worktree", "अधूरा"), "wt_end": e("worktree"),
 "insp": s("inspect"), "i_eval": w("inspect", "evaluator"), "i_edit": w("inspect", "edit"), "i_nahi": w("inspect", "नहीं"), "i_khud": w("inspect", "ख़ुद"),
 "i_tests": w("inspect", "tests"), "i_khud2": w("inspect", "ख़ुद", 1), "i_shots": w("inspect", "screenshots"), "insp_end": e("inspect"),
 "merge": s("merge"), "m_q": w("merge", "queue"), "m_ekek": w("merge", "एक-एक"), "m_merge2": w("merge", "merge", 1), "m_spec": w("merge", "Spec"),
 "m_main": w("merge", "main"), "m_nau": w("merge", "नौ"), "merge_end": e("merge"),
 "andon": s("andon"), "a_teesra": w("andon", "तीसरा"), "a_pass": w("andon", "pass"), "a_ruk": w("andon", "रुक"), "a_diff": w("andon", "diff"),
 "a_539": w("andon", "पाँच"), "a_lines": w("andon", "lines"), "a_rule": w("andon", "rule"), "a_400": w("andon", "चार"), "a_upar": w("andon", "ऊपर"),
 "a_insaan": w("andon", "इंसान"), "andon_end": e("andon"),
 "kaizen": s("kaizen"), "k_record": w("kaizen", "record"), "k_line": w("kaizen", "line"), "k_behtar": w("kaizen", "बेहतर"), "kaizen_end": e("kaizen"),
 "thesis": s("thesis"), "th_smarter": w("thesis", "smarter"), "th_agents": w("thesis", "agents"), "th_process": w("thesis", "process"), "thesis_end": e("thesis"),
 "cta": s("cta"), "c_prompt": w("cta", "prompt"), "c_comment": w("cta", "Comment"), "c_factory": w("cta", "FACTORY"), "c_follow": w("cta", "follow"), "c_tech": w("cta", "Tech"),
}
B["presses"] = [r3(B["c_follow"] + k * 0.3) for k in range(4)]
B["end"] = r3(max(e("cta"), B["presses"][-1]) + 0.75)

# the factory clock (seconds after 20:48:00 UTC): T-002's real events land on the words that show them
ev = {}
for k in RUNS:                                     # first occurrence of each stage (T-006 has two approve rounds)
    ev[k] = {}
    for x in RUNS[k]["events"]: ev[k].setdefault(x["stage"] + ("" if x["stage"] != "status" else ":" + x["to"]), x["u"])
U2 = ev["T-002"]
ESC = ev["T-006"]["approve"]
TAU = [
 (0.0, 30.0), (B["source"], 40.0), (B["s_ticket"], 50.0), (B["source_end"], 62.0),                 # T-011 specced at 54.2
 (B["sp_saboot"] + 0.25, U2["status:specced"] - 0.3), (B["spec_end"] + 0.05, U2["status:specced"] + 0.3),   # specced once the 6 criteria are written
 (B["wt"] + 0.1, U2["status:building"] - 0.5), (B["wt"] + 0.35, U2["status:building"] + 0.5),             # building as the booth door shuts
 (B["w_koi"] + 0.5, 180.0), (B["wt_end"] - 0.1, U2["build"] + 1.5),     # the booths empty in their real order (T-011, T-006, T-002) in the top-down shot

 (B["insp_end"] - 0.25, U2["evaluate"] - 0.3), (B["insp_end"] + 0.05, U2["evaluate"] + 0.3),        # PASS on the last word
 (B["m_q"], U2["approve"] - 0.6), (B["m_ekek"], U2["approve"] + 0.4), (B["m_spec"] - 0.25, U2["merge"] - 0.1), (B["m_spec"] + 0.05, U2["merge"] + 0.2),   # leaves the airlock on "Spec se", lands on "main"
 (B["andon"] - 0.05, U2["merge"] + 2.0),
 (B["andon"] + 0.85, ESC - 3.0),                                                                     # the rewind to 20:55:47 (T-006 escalated BEFORE T-002 merged)
 (B["a_ruk"] - 0.05, ESC - 0.05), (B["a_ruk"] + 0.25, ESC + 0.25),                                     # the real ESCALATE lands on "ruk"
 (B["andon_end"] + 0.2, ESC + 3.0),                                                                    # slow time while the reason is read
 (B["kaizen"] + 0.2, ESC + 6.0), (B["kaizen_end"], RUNS["T-006"]["events"][-1]["u"] + 1.0),   # fast-forward to 21:12:37
 (B["end"] + 1.0, RUNS["T-006"]["events"][-1]["u"] + 2.0),
]
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES}, "tau": [[r3(a), r3(b)] for a, b in TAU],
      "note": "fitted to the voice by scripts/audio/fit_timeline.py; tau = factory clock (s after 20:48:00 UTC)"}
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"3,127", "pull", "requests", "diff", "claude", "code", "file", "done.", "process", "ai", "software", "factory.", "factory", "markdown",
        "spec-writer", "done", "chhe", "criteria,", "saboot.", "git", "worktree", "evaluator", "edit", "tools", "tests", "screenshots", "merge", "queue",
        "main", "nau", "minute.", "539", "lines", "400", "insaan", "record", "line", "smarter", "agent", "factory,", "repo", "setup", "prompt", "follow", "tech", "pe", "trek."}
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
print("duration", TL["duration"], "| tau keys", len(TAU))
