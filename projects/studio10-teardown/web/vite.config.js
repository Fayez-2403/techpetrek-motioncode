import { defineConfig } from 'vite';
// the teardown bench: one Three.js scene, window.seek(t) pure; captured frame by frame by scripts/capture/frames.mjs
export default defineConfig({ server: { host: '127.0.0.1', port: 54260, strictPort: true } });
