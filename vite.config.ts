import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/qurb/',
  plugins: [
    react(),
    VitePWA({
      /* La nouvelle version attend l'accord de l'utilisateur : jamais en pleine séance. */
      registerType: 'prompt',
      includeAssets: ['icone.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Qurb, la proximité', short_name: 'Qurb', description: "Dix minutes par jour pour se rapprocher d'Allah.",
        lang: 'fr', start_url: '/qurb/', scope: '/qurb/', display: 'standalone', orientation: 'portrait', theme_color: '#0a4636', background_color: '#06281f',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512-pleine.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2}'], navigateFallback: '/qurb/index.html', navigateFallbackDenylist: [/\/licences\//] },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
