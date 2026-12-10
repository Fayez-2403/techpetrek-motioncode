# chai (Café Mehr): assets and provenance

Café Mehr is fictional. No AI images. Every picture is a real public-domain or CC0 image, graded in code by
`scripts/assets/chai_prep.py` (`python -P scripts/assets/chai_prep.py assets/originals/chai sites/public/chai`).
The hero point cloud is built at runtime (`cloud.ts`) from `chai-cloud.png`: one grain per kept pixel (about 114,000).

| File | Source | Creator | Licence | Changes |
| --- | --- | --- | --- | --- |
| `public/chai/chai-cloud.png`, `chai-poster.jpg` (original: `assets/originals/chai/irani-chai_amit-kumar-singh_wp-812649c1b0.jpg`, 3072×4096) | WordPress Photo Directory, https://wordpress.org/photos/photo/812649c1b0/ (file https://pd.w.org/2023/06/812649c1b0e6ddc90.36882587.jpg) | Amit Kumar Singh | CC0 1.0 | cropped to the glass, resized to 380×456, the slate table graded to espresso, a napkin glint behind the rim masked out, alpha = how much each grain matters; poster = the same grade flattened on #1a110c |
| `public/chai/fort-1914.jpg` (original: `assets/originals/chai/port-of-bombay-1914_fort-crop.png`) | Wikimedia Commons, https://commons.wikimedia.org/wiki/File:Bombay_port_admiralty_chart_1914.png (scan credited to raremaps.com, item 70901) | Admiralty chart "Port of Bombay", 1914, surveyed 1892–93 (C. F. Oldham, R.N.) | Public domain (published 1914) | the Fort and Esplanade cropped from the 3840 px Commons thumbnail, light unsharp mask, duotone espresso ink #2a1b13 on cream #efe3cb. The red route, pin and "Café Mehr" label are ours (HTML/SVG over the image). |
| `public/chai/chair-1870.jpg` (original: `assets/originals/chai/met-504_bentwood-side-chair_seymour.jpg`) | The Met, https://www.metmuseum.org/art/collection/search/504 (image https://images.metmuseum.org/CRDImages/ad/original/235591.jpg) | Henry I. Seymour, Bentwood Side Chair, New York, 1870–78, hickory and ash. Gift of Mr. and Mrs. I. Wistar Morris III, 1984 | Public domain (Met Open Access, CC0) | cropped to the chair, duotone #1f140e / #e9dbbf |
| `public/chai/fonts/rozha-*.woff2` (latin, latin-ext, devanagari) | Google Fonts, `https://fonts.googleapis.com/css2?family=Rozha+One` | Indian Type Foundry | SIL Open Font License 1.1 | none |
| `public/chai/fonts/hind-{400,500,600}-{latin,dev}.woff2` | Google Fonts, `https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600` | Indian Type Foundry | SIL Open Font License 1.1 | none |
| Icons (arrow, clock) | `@iconify-json/solar` (offline set, already installed) | 480 Design | CC BY 4.0 | none |

## Facts and copy
- मेहर (mehar) means kindness or favour in Hindi and Urdu, from the Persian *mehr* (Wiktionary, "मेहर" / "مهر").
- Bentwood chairs are a well-known feature of Bombay's Irani cafés; the plate shows a museum example, not "our" chair.
- Irani cafés are known for rule boards on the wall; the eight rules on this page are our own text, not copied from
  any café.
- The menu, prices, hours, "two lanes behind the old Town Hall" and "Closed on Navroz" are the fictional café's own
  content. The streets on the 1914 chart are real; the café is not. The footer says so.
- Menu items (Irani chai, bun maska, brun maska, mawa cake, khari biscuit, nankhatai, akuri, kheema pav, raspberry soda)
  are standard Irani-café fare.
