// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })


// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,        // ← change ce nombre par le port que tu veux
    open: true,        // ← ouvre le navigateur automatiquement (optionnel)
    host: true,        // ← accessible sur le réseau local (optionnel)
  },
})