# Haveli Sarang (`haveli`) assets

No AI images. Every plate is a real CC0 photograph, toned to the house palette in code
(`scripts/assets/haveli_plates.py`: a gradient map from oxblood shadow through sandstone to limestone, with 7 to 30 %
of the original colour kept). The hero is also cut into two layers for parallax. Haveli Sarang is a fictional house
for a demo. Its rooms, rates, seasons and booking note are demo copy. There are no reviews, ratings, awards, logos or
tax claims. Every plate caption names the real place in the photograph, so no picture is passed off as the
fictional house.

## Images

| Served file | Source | Creator | Licence | What was done |
|---|---|---|---|---|
| `public/haveli/plates/arch_fg.webp`, `arch_bg.webp` | [WordPress Photo Directory 26765c3c51](https://wordpress.org/photos/photo/26765c3c51/), three painted arches at Sisodia Rani ka Bagh, Jaipur | Jose Varghese | CC0 1.0 | Resized to 2400 px. The arcade is cut out with OpenCV GrabCut from fixed geometric seeds (wall, piers, column shafts, parapet / the three openings). The garden is filled under the arcade with a push-pull pyramid. The arcade is toned warm limestone. The garden is toned as a paler, cooler stone haze and blurred 1.1 px. Original: `assets/originals/haveli/raw_sisodia_arches.jpeg`. |
| `public/haveli/plates/reg_rooms.webp` | [WordPress Photo Directory 3468fa5519](https://wordpress.org/photos/photo/3468fa5519/), half-arched window over the Aravalli hills | Bigul Malayi | CC0 1.0 | 4:5 crop, 1000x1250, toned. Original: `raw_window_aravalli.jpeg`. |
| `public/haveli/plates/reg_court.webp` | [Commons: Entrance court at Bagore-ki-Haveli](https://commons.wikimedia.org/wiki/File:Entrance_court_at_Bagore-ki-Haveli.jpg) (Udaipur, 2011) | Apoorvapal | CC0 | 4:5 crop, 1000x1250, toned and lifted (the court is in shade). Original: `raw_bagore_court.jpg`. |
| `public/haveli/plates/reg_kitchen.webp` | [WordPress Photo Directory 81162cd655](https://wordpress.org/photos/photo/81162cd655/), "Indian spices" in a marble mortar | Rama Khandkar | CC0 1.0 | 4:5 crop, 1000x1250, toned (30 % colour kept for the chillies). Original: `raw_spices_mortar.jpeg`. |

The cusped-arch masks, the arch mark in the nav, the frame rules, the brass binding stitch and the paper grain are
all drawn in code (SVG/CSS).

## Fonts (self-hosted in `public/haveli/fonts/`)

| Font | Use | Source | Licence |
|---|---|---|---|
| General Sans 400/500/600 | chapter headings, figures (it has its own ₹) | Fontshare (Indian Type Foundry) | ITF Free Font License |
| Gambetta 400/400 italic/500 | editorial lines, room names | Fontshare (Indian Type Foundry) | ITF Free Font License |
| IBM Plex Mono 400/500 (latin + latin-ext) | ledger labels, captions | Google Fonts, IBM | SIL Open Font License 1.1 |

Icons: Solar Linear (`@iconify-json/solar`, offline), CC BY 4.0, 480 Design.

## Real-world references on the page

- Sisodia Rani ka Bagh, a terraced garden palace near Jaipur: https://en.wikipedia.org/wiki/Sisodia_Rani_Ka_Bagh
- Bagore-ki-Haveli, Udaipur: https://en.wikipedia.org/wiki/Bagore-ki-Haveli
- Bahi-khata: the traditional red cloth-bound Indian account book. It is the page's visual thesis: rates by season, line by line, a sewn fold down the sheet.
- Ker sangri, a Rajasthani dish of dried ker berries and sangri beans: https://en.wikipedia.org/wiki/Ker_sangri. Bajra roti, kadhi and monsoon pakoras are ordinary Rajasthani home cooking.
- Rajasthan's monsoon falls in July to September, which matches the ledger's monsoon season. The season names and the rates are the demo house's own.
