// Open-licensed faces (SIL OFL 1.1, licences in public/fonts): Amiri Quran (the ayah), Amiri Bold (the hadith),
// Cormorant Garamond (English, and the form's print), Kalam Bold (handwriting on the form). The canvas scenes draw with
// Cormorant and Kalam, so every face loads before frame 0.
import { continueRender, delayRender, staticFile } from 'remotion';

const FACES: [string, string, FontFaceDescriptors][] = [
  ['Amiri Quran', 'fonts/AmiriQuran-Regular.ttf', { weight: '400' }],
  ['Amiri', 'fonts/Amiri-Bold.ttf', { weight: '700' }],
  ['Cormorant Garamond', 'fonts/Cormorant-VF.ttf', { weight: '300 700' }],
  ['Cormorant Garamond', 'fonts/Cormorant-Italic-VF.ttf', { weight: '300 700', style: 'italic' }],
  ['Kalam', 'fonts/Kalam-Bold.ttf', { weight: '700' }],
];
let loaded = false;
export function loadFonts() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  Promise.all(FACES.map(([family, file, d]) => {
    const face = new FontFace(family, `url(${staticFile(file)})`, d);
    (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
    return face.load();
  })).then(() => continueRender(h)).catch((e) => { console.error('font load failed', e); continueRender(h); });
}
