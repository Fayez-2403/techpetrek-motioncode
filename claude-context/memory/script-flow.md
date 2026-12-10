---
name: script-flow
description: "Voice scripts must flow as conversational sentences (connectors, run-on lines), never staccato one-beat fragments"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-27T12:55:23.372Z
---

On Berth 42 (2026-11-27) the user rejected the choppy v1 script ("Ek berth. Do ticket. Aur dono asli!", "Register ek.", "Rewind."). The request: "smoothen it to end in sentences, not break one by one all way... conversational impact".

**Why:** fragment-by-fragment narration sounds robotic and breaks the story's flow, even when the hook needs punch.

**How to apply:**
- Write VO like a friend telling the story. Use connectors (aur, toh, jab tak, kyunki, matlab, na) and full sentences; a short punch line only where it lands a concept ("Isi ko kehte hain race condition.").
- In vo_duo, set `"join": true` on lines that run on into the next, so the take reads them as one sentence.
- Use tighter pauses in the voScript: `"pause": {"comma": 0.10, "stop": 0.20}`.
- Keep the length in check by trimming words, not by chopping sentences.

Related: [[berth-42]], [[reel-pipeline]], [[gh-series-voice]]
