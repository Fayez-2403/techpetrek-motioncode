"""Copy everything git ignores but a new laptop needs (renders, voice takes, covers, fonts, downloads, app media) plus this
Claude project's memory and session transcripts into one folder on a USB drive or a synced folder.
    python -P tools/handoff/export_bundle.py --dest E:\\motion-bundle [--dry]
Skips what can be reinstalled or rebuilt: node_modules, .git, tools/* (separate installs and repos), frame folders,
wip stills, caches. Files keep their relative paths under <dest>/repo/; Claude files go to <dest>/claude/."""
import argparse, os, pathlib, shutil, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLAUDE = pathlib.Path(os.environ["USERPROFILE"]) / ".claude" / "projects" / "c--Users-ce-motion-as-code"
SKIP_DIRS = {"node_modules", ".git", "__pycache__", ".waveform-cache", ".hyperframes", ".vite", ".cache"}
SKIP_PREFIX = ("tools/",)
skip_name = lambda n: n.startswith(("frames_", "wip", "node_modules"))

ap = argparse.ArgumentParser(); ap.add_argument("--dest", required=True); ap.add_argument("--dry", action="store_true"); a = ap.parse_args()
dest = pathlib.Path(a.dest)
ign = subprocess.run(["git", "ls-files", "--others", "--ignored", "--exclude-standard", "--directory"], cwd=ROOT, capture_output=True, text=True).stdout.splitlines()
plan = []
for rel in ign:
    rel = rel.rstrip("/")
    if not rel or rel.startswith(SKIP_PREFIX) or any(p in SKIP_DIRS or skip_name(p) for p in rel.split("/")): continue
    src = ROOT / rel
    if src.is_file(): plan.append((src, dest / "repo" / rel)); continue
    for r, ds, fs in os.walk(src):
        ds[:] = [d for d in ds if d not in SKIP_DIRS and not skip_name(d)]
        for f in fs: s = pathlib.Path(r) / f; plan.append((s, dest / "repo" / s.relative_to(ROOT)))
for s in list(CLAUDE.glob("*.jsonl")) + list((CLAUDE / "memory").glob("*.md")): plan.append((s, dest / "claude" / s.relative_to(CLAUDE)))
size = sum(s.stat().st_size for s, _ in plan if s.exists())
print(f"{len(plan)} files, {size / 1e9:.2f} GB -> {dest}")
if a.dry:
    by = {}
    for s, d in plan:
        k = "/".join(d.relative_to(dest).parts[:3]); by[k] = by.get(k, 0) + (s.stat().st_size if s.exists() else 0)
    for k, v in sorted(by.items(), key=lambda x: -x[1])[:20]: print(f"{v / 1e9:7.2f} GB  {k}")
    raise SystemExit
free = shutil.disk_usage(dest.anchor if dest.anchor else dest).free
if free < size * 1.05: raise SystemExit(f"not enough space on {dest.anchor}: {free / 1e9:.1f} GB free, need {size / 1e9:.1f} GB")
for i, (s, d) in enumerate(plan):
    d.parent.mkdir(parents=True, exist_ok=True)
    if not d.exists() or d.stat().st_size != s.stat().st_size: shutil.copy2(s, d)
    if i % 500 == 0: print(f"  {i}/{len(plan)}")
print("done:", dest)
