---
name: motionmaxxing
description: User wants the motionmaxxing skill (github.com/Tejashmakwana/motionmaxxing) used for everything they make from now on; wired into reel-pipeline
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-27T09:45:16.350Z
---

On 2026-10-27 the user asked to import the motionmaxxing skill and library and to use it "next time when i make anything".

**Why:** they want pro motion-design craft (measured eases, shot hand-offs, no AI slop) and its scripted review gates on every reel.

**How to apply:**
- Load `motionmaxxing` with `reel-pipeline` at the hook, look, build and QA stages. Its look.py gates run on top of reel_qa.py.
- The channel rules still win: 9:16 at 60 fps, burned-in captions, small source/illustration labels, and Liam's voice.
- The repo was vetted on 2026-10-27 (commit 8c8ec0f): Apache-2.0, GSAP under its own licence, network calls only to ElevenLabs, the brand's site and SVGL/Simple Icons.
- The install into `.claude/skills/motionmaxxing` was blocked by the permission classifier ("code from external"). The user has to run the copy themselves or allow it. Check that the folder exists before relying on it.

Related: [[reel-pipeline]], [[reel-preferences]]
