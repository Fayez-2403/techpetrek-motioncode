---
name: reel-pipeline
description: Since 2026-10-19 every reel goes through the reel-pipeline skill (all 61 skills mapped to stages), backed by a UserPromptSubmit hook and a CLAUDE.md rule
metadata:
  type: feedback
---

The user wants every new reel to automatically "take help of all the skills". Set up on 2026-10-19:
- the master skill .claude/skills/reel-pipeline/SKILL.md (stages: brand, brief, hook, script/voice, template, music, build, animatic/final, export/QA, post kit, with the skill(s) for each);
- a project hook (.claude/settings.json UserPromptSubmit -> .claude/hooks/reel_pipeline_hint.py) that injects a reminder on reel/video prompts;
- a CLAUDE.md rule;
- the general QA script analysis/reel_qa.py.

**Why:** the user noticed that skills were installed but not actually invoked for the Grok Bot reel.
**How to apply:** on any reel request, invoke reel-pipeline, load each stage's skills with the Skill tool, and say in the reply which skills were used. Paid Higgsfield skills only with approval. See [[reel-preferences]] and [[grok-bot-reel]].
