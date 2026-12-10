"""Shared helpers for the three CAD.EXE projects: a run log (every real execution: time, exit status, notes) and JSON IO.
Every number the reel shows comes from files these scripts write (exports/*.json), never typed by hand."""
import json, os, time, platform, sys, traceback
from contextlib import contextmanager

ROOT = os.path.dirname(os.path.abspath(__file__))
RUNLOG = os.path.join(ROOT, 'runs.jsonl')


def load(path):
    with open(path, encoding='utf-8') as f: return json.load(f)


def save(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f: json.dump(obj, f, indent=2, ensure_ascii=False)


@contextmanager
def run(project, step, **meta):
    """Log one real execution of a pipeline step to engineering/runs.jsonl (append-only)."""
    t0 = time.perf_counter(); rec = {'project': project, 'step': step, 'start_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
                                     'python': platform.python_version(), **meta}
    try:
        yield rec; rec['ok'] = True
    except Exception as e:
        rec['ok'] = False; rec['error'] = f'{type(e).__name__}: {e}'; rec['trace'] = traceback.format_exc()[-1500:]; raise
    finally:
        rec['seconds'] = round(time.perf_counter() - t0, 3)
        with open(RUNLOG, 'a', encoding='utf-8') as f: f.write(json.dumps(rec, ensure_ascii=False) + '\n')
        print(f"[{project}/{step}] {'OK' if rec.get('ok') else 'FAILED'} in {rec['seconds']} s", file=sys.stderr)
