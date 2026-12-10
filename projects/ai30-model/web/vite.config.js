import { defineConfig } from 'vite';
// ONE MODEL, 30 LECTURES: one Three.js scene, seek(t)-pure, captured frame by frame by scripts/capture/frames.mjs
export default defineConfig({ server: { host: '127.0.0.1', port: 54290, strictPort: true } });
