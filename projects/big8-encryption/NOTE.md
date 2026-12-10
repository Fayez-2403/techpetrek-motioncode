# NOTE: 8 companies, 1 warning (big8-encryption)

**Brief (user, 2026-12-03):** "create the next reel on this, Hinglish. So finally these many organisations came together ...
put exact number and just make a short reel", plus the BBC link https://www.bbc.com/news/articles/cm9w9xrkqk5no.

**The number:** 8. The BBC says OpenAI, Anthropic, Microsoft and Google "are among eight major tech firms", and names the other
signatories: Cloudflare, Amazon, Oracle and Apple. Every claim is a row in docs/factcheck.md.

**The idea:** the list is the post. Eight rival logos dock into one steel vault door, one per name as Liam says it, around a
chrome 8. Then every claim appears as the BBC's own paragraph, a real page crop (web/public/page, captured read-only), with
the spoken phrase marked in amber.

**Beats** (each lands on a word; 9 shots):
1. The 8 crashes in from 3.2x at frame 0, and its sheen runs on "aath".
2. The eight caps dock on their names: 3.5x to 1 in 12 frames, a climbing note per company.
3. The ring locks with a 1/16 turn.
4. BBC page: "eight major tech firms", then "as soon as possible".
5. NSA paragraph ("a significant threat"), while amber cracks spread on the door from "discoveries".
6. The Anthropic cap rises; its paragraph is marked "found potential flaws", and the same card shows "did not pose a practical
   threat".
7. The Cloudflare cap rises; the Prince intro and quote are marked "Yes, it's a big deal."
8. "Panic mat karo": the pulse drops out, the cracks cool, and the NSA's "immediate and widespread threat" is marked.
9. A post-quantum lattice closes around the door. Then the brand (@techpetrek) and the source line.

**What is real, and what is illustration:**
- **Real:** the BBC crops, the eight official logos (SVGL / Simple Icons, unmodified; single-colour marks shown in white), the
  brand logo and Liam's voice.
- **Illustration:** the vault, the cracks and the lattice. They are labelled on the end frame: "lattice and cracks are
  illustrations". Nothing in the reel suggests what was discovered, because the companies have not revealed it.

**Voice:** Liam, turbo v2.5, hi, speed 1.2, seed 5. Scribe read back all 8 lines as written. The CTA needed seed 7: seed 5
was heard as "Tech with Trek", seed 7 as "Tech Pay Trek".

**Sound:** scripts/audio/sound.py, original numpy synthesis, mastered to −14 LUFS stereo with a −2.4 dBFS ceiling.
- Pedalboard's Limiter adds make-up gain to 0 dBFS, so the output is scaled to the ceiling afterwards.

## QA
**Preview v1** (540×960 at 30 fps):
- reel_qa 6/7: the size is the preview size; −14.0 LUFS; 0 silences; 0 flat frames.
- look.py: G0 PASS (42.23 s, audio); G2 PASS; G3 PASS (final shot 17 %, ends mid-motion).
- Cuts: 2 of 9 on onsets.
- Strobe: 0.

**Fixed for v2:**
- Page text was about 0.025H on single-paragraph cards. The page was re-captured at 380 css px and 4x (v1 crops kept in
  page_v1/).
- Tall cards overlapped the captions. Cards are now clamped above the caption line, and the signatories paragraph was dropped
  (its names are on the logos).
- Cut transients added (paper flicks, soft clunks).

**G1 / G4, judged by eye on the sheets:**
- G1: the page text reads at phone size after the push-in.
- G4: one hero per frame. While a card is up the door dims 50 % and the white card leads.

**Preview v2** (out/preview/big8-encryption_preview_v2_540x960.mp4; a lighter _share copy sits next to it):
- reel_qa 6/7 (the only miss is the preview size); −14.0 LUFS; 0 silences; 0 flat frames.
- look.py: G0 PASS (42.23 s, audio), G2 PASS, G3 PASS (final shot 17 %).
- Cuts: 3 of 8 on onsets (38 %).
- Strobe: 0.

**Full render (awaits the user's OK):**
1. `node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 42.229 --w 1080 --h 1920 --fps 60 --q 97 --query x=1 --gpu`
2. `bash scripts/encode.sh out/frames_1080 60 out/big8-encryption_1080x1920_60fps.mp4`
