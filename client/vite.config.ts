import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // Follow PORT from the root .env so the dev proxy always finds the API.
  const port = loadEnv(mode, '..', '').PORT || '4000';
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, proxy: { '/api': `http://localhost:${port}` } },
    build: { chunkSizeWarningLimit: 900 },
  };
});
