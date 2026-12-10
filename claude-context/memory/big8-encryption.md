---
name: big8-encryption
description: "42 s Hinglish news reel, \"So finally 8 companies came together\" (BBC 2026-12-03: 8 firms urge stronger/post-quantum encryption after NSA warning); Three.js vault + real BBC crops; preview v2; full render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-03T12:27:16.277Z
---

**Brief (2026-12-03):** the user linked bbc.com/news/articles/cm9w9xrkqk5no and asked for a short Hinglish reel. The hook is "So finally these many organisations came together", with the exact number.
- **The number:** 8. OpenAI, Anthropic, Microsoft and Google, plus the other signatories Cloudflare, Amazon, Oracle and Apple.

**Build:** projects/big8-encryption.
- **Scene:** a Three.js vault door, served by web/serve.py on :54340. The 8 logos dock on Liam's name words.
- **Cards:** real BBC paragraph crops, captured read-only by scripts/capture/grab_bbc.mjs at 380 css px and 4x, with amber markers on the spoken phrase.
- **Illustrations:** the cracks (alert) and the post-quantum lattice, labelled on the end frame.
- **Voice:** Liam at 1.2. CTA seed 7, because seed 5 was heard as "Tech with Trek".

**Classifier:** blocked an auto-click on BBC's cookie "accept" button. Page captures must be read-only, with no clicks.

**Status:** preview v2 at 540, out/preview/. The full 1080 render awaits the user's OK. There is no DM keyword; the CTA is follow.

Related: [[source-embeds-not-mascot]], [[benchmark-repo-studio]], [[render-cleanup]]
