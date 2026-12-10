---
name: render-cleanup
description: After a render, delete its captured frame folders (out/frames_*) once the mp4 is verified; C: is nearly full
metadata:
  type: feedback
---

The user said "yes delete whats not necessary" (2026-12-01) when asked about render intermediates.
- **Delete:** captured frame folders (`out/frames_*`) and test stills (`out/wip*`) once their mp4 exists and its frame count matches.
- **Keep:** the newest mp4 of each reel, the `look*/` QA sheets, and the sources while the reel is still in progress.
- **Update 2026-12-08:** the user asked to "delete earlier heavy reels and multiple previews ... only keep videos and save the
  procedure contexts". Once a reel moves on, its older previews can go. See [[project-archive]].

**Why:** C: runs at 94-98% full, and one 1080 capture needs 1-3 GB. Three 1080 Chrome capture workers can also grow pagefile.sys by about 6 GB mid-run.

**How to apply:**
- Check `df -h /c` before a 1080 capture.
- Guard the capture with a disk monitor. It resumes safely if stopped.
- Clean the frames right after encoding and QA, and say what was deleted.

Related: [[insulin-key]], [[gamedev10-flex]], [[gta6-clipper]].
