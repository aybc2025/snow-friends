import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this project at https://<user>.github.io/snow-friends/, so everything is relative to BASE.
const BASE = process.env.BASE_PATH || '/snow-friends/';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // the update is applied when the child is back on the home screen (see useUpdateOnHome)
      injectRegister: false,
      includeAssets: ['icons/favicon-32.png', 'icons/apple-touch-icon.png'],
      manifest: {
        id: `${BASE}app`, // explicit and different from start_url, so a stale install record can never block a new install
        name: 'Snow Friends',
        short_name: 'Snow Friends',
        description: 'Spelling, matching and odd-one-out games for a four-year-old.',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'any',
        lang: 'he',
        dir: 'rtl',
        theme_color: '#22265c',
        background_color: '#22265c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: 'snow-friends', // caches are named snow-friends-*, so cleanup never touches another app on this github.io origin
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,webmanifest}'],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: `${BASE}index.html`,
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 900 },
});
