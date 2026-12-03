import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En développement, Vite tourne en middleware dans le serveur Express
// (src/server/vite.ts) : l'API et le site partagent le même port.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
  },
});
