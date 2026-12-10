import { defineConfig } from 'vite';
// The Hadith Chronicles: one Three.js scene per episode (episode.json + timeline.json), seek(t)-pure, captured by scripts/capture/frames.mjs
export default defineConfig({ server: { host: '127.0.0.1', port: 54330, strictPort: true } });
