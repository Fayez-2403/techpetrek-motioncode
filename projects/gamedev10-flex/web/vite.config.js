import { defineConfig } from 'vite';
// the level that builds itself: one Three.js scene with real Jolt physics, real Recast navmesh + crowd, gltfpack'd models
export default defineConfig({ server: { host: '127.0.0.1', port: 54270, strictPort: true }, optimizeDeps: { exclude: ['jolt-physics', 'recast-navigation', '@recast-navigation/core', '@recast-navigation/wasm'] } });
