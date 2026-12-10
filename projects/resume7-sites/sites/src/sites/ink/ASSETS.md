# Ghat Notes (`ink`) assets

No AI images. Every plate is a real public-domain or CC0 picture, and every ink line on the page is derived from it in
code (XDoG via OpenCV). No testimonials, logos, awards or ratings appear on the page.

## Images

| Served file | Source | Creator, date | Licence | What was done |
|---|---|---|---|---|
| `public/ink/hero/ink_hero_line.png`, `ink_hero_soft.png`, `ink_hero_arrival.png` | [Commons: William Daniell, Bramha and Nursingdara Ghat, Varanasi (B1977.14.4677)](https://commons.wikimedia.org/wiki/File:William_Daniell_-_Bramha_and_Nursingdara_Ghat,_Varanasi_-_B1977.14.4677_-_Yale_Center_for_British_Art.jpg) | William Daniell, 1788–89, Yale Center for British Art, Paul Mellon Collection | Public domain (YCBA open access, CC0) | `scripts/assets/ink_hero.py`: paper normalisation, two-scale XDoG line proof, specks removed, pencilled inscription masked out; a banded wash from the tones; a brush-arrival map from 7 fixed strokes (seeded). The painting itself is not shown. Original kept at `assets/originals/ink/raw_daniell_bramha_ghat.jpg` (1920 px). |
| `public/ink/plates/boats_ink.png` | [WordPress Photo Directory 77865c2ea7](https://wordpress.org/photos/photo/77865c2ea7/) "Pigeon flying over docked boats in Varanasi" | Maryada Sai Indra Reddy | CC0 1.0 | `scripts/assets/ink_proofs.py boats`: fit to 1200x800, XDoG, saved as ink-on-transparent 960x640. Original kept at `assets/originals/ink/raw_boats_varanasi.jpg`. |
| `public/ink/plates/kettles_color.webp`, `kettles_ink.webp` | [Commons: Boiling Tea Kettles (165873)](https://commons.wikimedia.org/wiki/File:Boiling_Tea_Kettles_(165873).jpg) (from Unsplash) | Shubham Sharma, New Delhi, 22 Nov 2016 | CC0 | `scripts/assets/ink_proofs.py kettles`: fit to 1800x1200; colour plate slightly warmed; ink proof (denoise, XDoG, light wash on #f1eadc paper) registered pixel for pixel. Original kept at `assets/originals/ink/raw_kettles.jpg`. |

The sun seal (घाट), the paper grain and the vermilion chop are SVG/CSS drawn in code.

## Fonts (self-hosted in `public/ink/fonts/`)

| Font | Use | Source | Licence |
|---|---|---|---|
| Newsreader (roman + italic, latin + latin-ext for ₹) | headline, headings, body (book serif) | Google Fonts, Production Type | SIL Open Font License 1.1 |
| Switzer 400/500 | labels, nav, captions | Fontshare (Indian Type Foundry) | ITF Free Font License |
| Tiro Devanagari Hindi | घ chop, घाट seal | Google Fonts, Tiro Typeworks | SIL Open Font License 1.1 |

Icons: Solar Linear (`@iconify-json/solar`, offline), CC BY 4.0, 480 Design.

## Facts on the page

The journal text (the walker, the queue, prices in the margin note, reading minutes) is written copy for a demo
journal, not reportage. The places and rivers it names are real:

- Assi Ghat and Dashashwamedh Ghat, Varanasi, on the Ganga: https://en.wikipedia.org/wiki/Assi_Ghat, https://en.wikipedia.org/wiki/Dashashwamedh_Ghat
- Ahilya Ghat, Maheshwar, on the Narmada: https://en.wikipedia.org/wiki/Maheshwar
- Har Ki Pauri, Haridwar, on the Ganga: https://en.wikipedia.org/wiki/Har_Ki_Pauri
- Ram Ghat, Ujjain, on the Shipra: https://en.wikipedia.org/wiki/Ujjain
- Ramkund, Nashik, on the Godavari: https://en.wikipedia.org/wiki/Ramkund
- Malaiyo, a winter milk-foam sweet of Varanasi: https://en.wikipedia.org/wiki/Malaiyo
