"""The tokens floor shows a REAL tokenizer split: GPT-2's own BPE (tiktoken 'gpt2', the tokenizer Karpathy rebuilds in
"Let's build the GPT Tokenizer"), on our phrase. Writes docs/tokens.json.
    python -X utf8 -P scripts/capture/tokens.py
"""
import json, pathlib, tiktoken
ROOT = pathlib.Path(__file__).resolve().parents[2]
s = "Tech pe Trek: build GPT from scratch"
e = tiktoken.get_encoding("gpt2"); ids = e.encode(s)
out = {"text": s, "encoding": "gpt2 (tiktoken " + tiktoken.__version__ + ")", "tokens": [{"id": i, "s": e.decode([i])} for i in ids]}
(ROOT / "docs/tokens.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8"); print(out)
