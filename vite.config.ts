import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      // Para que se abra sin internet, con su letra
      workbox: { globPatterns: ['**/*.{js,css,html}', '**/inter-latin-wght-normal-*.woff2'] },
      manifest: {
        id: '/',
        name: 'Wishnest',
        short_name: 'Wishnest',
        description: 'Las listas de deseos de la familia',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#fff9dd',
        theme_color: '#fff9dd',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Android: la app instalada aparece en el menú "Compartir"
        share_target: {
          action: '/importar',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
      },
    }),
  ],
})
