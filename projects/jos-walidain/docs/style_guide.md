# Style guide: Qadar (Journals of Sunnah)

The JoS paper-and-ink stick world (as in Wa Tawakkal), with one light per scene. One accent, gold, means "the hadith's
answer". Tokens: src/themes/tokens.ts.

- **Grounds (sky gradient → hills → ground line):**
  - morning: #f6dfb6 → #ead9bd, with a sun;
  - courtyard: #f2dfbd, a brick wall and a window that lights on 'kabhi';
  - night: #142133 → #2c3c50, a crescent, twinkling stars and lantern glow;
  - rain: #9eb0b9 → #cfd3cf, with puddle ripples;
  - sunrise: #f3c68c → #efdfc3, with turning rays and birds.
- **Ink:** #221c22 outlines, white heads, soft contact shadows. Grain feTurbulence at 0.10 (multiply).
- **Type:**
  - Urdu: Noto Nastaliq Urdu 600 at 50 px (line height 2.0), word by word on the Scribe times;
  - English subtitle: Cormorant italic 600 at 38 px;
  - hadith card: the question in Cormorant italic at 31 px, the Arabic in Amiri Bold at 64 px (dim at 0.22 until revealed, then gold, from 1.28× scale), the English in Cormorant 600 at 32 px, the reference in gold at 27 px.
- **Card:** emerald 0.88, gold 1.5 px border, radius 26, at y 1182. It lifts 36 px when "ثُمَّ أَبُوكَ" lands.
- **Camera:** one slow push or pull per scene. Scenes 3–5 zoom about the ground line (camG).
- **Brand:** JoS logo + @journals_of_sunnah centred at y 196; ivory on the night scene, ink elsewhere.
