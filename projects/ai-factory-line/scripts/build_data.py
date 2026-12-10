"""One source for every number on screen: reads the cloned factory repo (projects/_dl_ai-software-factory @ e7a7b67) and
the saved article media, and writes web/public/runs.json + stages the images and fonts the page uses.
    python -X utf8 -I scripts/build_data.py
"""
import json, pathlib, re, shutil, site, subprocess, sys
sys.path.append(site.getusersitepackages())
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = ROOT.parent / "_dl_ai-software-factory"
ART = ROOT.parent / "_dl_ai-factory-article"
PUB = ROOT / "web/public"
(PUB / "img").mkdir(parents=True, exist_ok=True); (PUB / "fonts").mkdir(parents=True, exist_ok=True); (PUB / "brand").mkdir(parents=True, exist_ok=True)


def utc(s):  # "2026-12-02T20:49:28.782Z" -> seconds after 20:48:00 UTC
    h, m, sec = s[11:19].split(":"); return round(int(h) * 3600 + int(m) * 60 + int(sec) + float("0." + s[20:23]) - (20 * 3600 + 48 * 60), 3)


runs = {}
for tid in ["T-011", "T-002", "T-006"]:
    r = json.loads((REPO / f"factory/runs/{tid}.json").read_text(encoding="utf-8"))
    ev = []
    for e in r["events"]:
        x = {k: v for k, v in e.items() if k not in ("worktree",)}; x["u"] = utc(e["at"]); x["clock"] = e["at"][11:19]; ev.append(x)
    ticket = (REPO / f"factory/tickets/{tid}.md").read_text(encoding="utf-8")
    runs[tid] = {"title": r["title"], "startedAt": r["startedAt"], "finishedAt": r["finishedAt"], "outcome": r["outcome"], "events": ev,
                 "ticket": ticket, "branch": next(e["branch"] for e in r["events"] if e["stage"] == "build")}
# the ticket sheet shows the file as it was when the run started (status: ready); the page restamps the status line
for tid in runs: runs[tid]["ticket_ready"] = re.sub(r"^status: .*$", "status: ready", runs[tid]["ticket"], flags=re.M)

spec = (REPO / "factory/specs/T-002.md").read_text(encoding="utf-8")
crit = re.findall(r"^\d\. .*?\(check: (e2e test|screenshot)\)", spec, flags=re.M | re.S)
assert len(crit) == 6 and crit.count("e2e test") == 5, crit
# abridged lines for the work-order sheet (labelled "abridged" on screen); each keeps its real check
ABR = ["search box above the list, keeps focus", "`dao` shows exactly 3 papers", "works with the view + tag filter",
       "query lives in memory, not the URL", "no match: \"0 papers\" + empty state", "1280 & 390 px, light & dark, focus ring"]
config = json.loads((REPO / "factory/config.json").read_text(encoding="utf-8"))
stat = subprocess.run(["git", "-C", str(REPO), "show", "--stat=200", "--format=", "6746f16"], capture_output=True, text=True).stdout.strip().splitlines()
files = [re.match(r"\s*(\S+)\s+\|\s+(\d+)", l).groups() for l in stat[:-1]]
summary = stat[-1].strip()
m = re.match(r"(\d+) files changed, (\d+) insertions\(\+\), (\d+) deletions", summary); assert m and int(m[1]) == 8 and int(m[2]) + int(m[3]) == 171, summary
ev_md = (REPO / "plugins/factory/agents/evaluator.md").read_text(encoding="utf-8")
tools = re.search(r"^tools: (.*)$", ev_md, re.M)[1]; disallowed = re.search(r"^disallowedTools: (.*)$", ev_md, re.M)[1]
kaizen = (REPO / "factory/kaizen.md").read_text(encoding="utf-8")
cli303 = (REPO / "plugins/factory/scripts/cli.ts").read_text(encoding="utf-8").splitlines()[302].strip()
assert "maxDiffLines" in cli303, cli303

OUT = {
    "source": {"repo": "github.com/patchy631/ai-software-factory", "commit": subprocess.run(["git", "-C", str(REPO), "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip(),
               "license": "MIT", "article": "Akshay Pachaar, 'Anatomy of an AI Software Factory', X, 6 Dec 2026"},
    "runs": runs,
    "spec": {"file": "factory/specs/T-002.md", "checks": crit, "abridged": ABR},
    "config": {"maxDiffLines": config["maxDiffLines"], "maxParallel": config["maxParallel"], "cli303": cli303},
    "diff": {"commit": "6746f16", "files": [{"path": p, "n": int(n)} for p, n in files], "summary": summary, "lines": int(m[2]) + int(m[3])},
    "evaluator": {"tools": tools, "disallowedTools": disallowed},
    "kaizen": kaizen,
    "merge_cli": ["$ npm run factory -- merge T-002 worktree-agent-ad561de7bc404e381", '{"id":"T-002","result":"merged","branch":"worktree-agent-ad561de7bc404e381"}'],
    "lauren": {"months": ["mar", "apr", "may", "jun", "jul", "aug", "sep", "oct"], "prs": [68, 254, 352, 685, 1113, 2401, 2732, 3127], "total": 10732,
               "credit": "Lauren Tan, 'All Code Is Slop (Except Mine)', AI Engineer Code Summit · slide via Akshay Pachaar's article"},
}
assert sum(OUT["lauren"]["prs"]) == OUT["lauren"]["total"]
(PUB / "runs.json").write_text(json.dumps(OUT, ensure_ascii=False, indent=1), encoding="utf-8")

# images (third-party, credited; git-ignored in web/public/img)
im = Image.open(ART / "2129597200892358656.jpg").convert("RGB"); im.save(PUB / "img/slide.jpg", quality=92)
ba = Image.open(ART / "2129602538857168896.png").convert("RGB"); w, h = ba.size
ba.crop((int(w * 0.505), int(h * 0.105), int(w * 0.995), int(h * 0.52))).save(PUB / "img/app_after.png")   # "After" (light) panel of the article's before/after
ba.crop((int(w * 0.01), int(h * 0.105), int(w * 0.497), int(h * 0.52))).save(PUB / "img/app_before.png")
shutil.copy(REPO / "docs/images/app-light.png", PUB / "img/app-light.png")
shutil.copy(REPO / "docs/images/banner.png", PUB / "img/banner.png")
Image.open(ART / "cover.jpg").convert("RGB").save(PUB / "img/cover.jpg", quality=92)
for f in ["Kalam-Bold.ttf"]: shutil.copy(ROOT.parent / "berth-42/public/fonts/kalam" / f, PUB / "fonts" / f)
for f in ["JetBrainsMono-VF.ttf", "Archivo-VF.ttf"]: shutil.copy(ROOT / "public/fonts" / f, PUB / "fonts" / f)
shutil.copy(ROOT.parent.parent / "app/public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
print("runs.json:", {k: len(v["events"]) for k, v in runs.items()}, "| diff", OUT["diff"]["summary"], "| tools", tools, "| no:", disallowed)
print("cli.ts:303", cli303)
