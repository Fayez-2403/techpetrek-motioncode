import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// two pages: the studio (Three.js, seek(t)) and the tldraw storyboard (React) that the capture records
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 54250, strictPort: true, fs: { allow: ['..'] } },
  build: { rollupOptions: { input: { studio: resolve(import.meta.dirname, 'index.html'), tldraw: resolve(import.meta.dirname, 'tldraw.html') } } },
});
