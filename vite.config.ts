
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const isPages = mode === 'pages';

  return {
    base: isPages
      ? '/WEB-26-GREENHOUSE-GASES-FRONT/'
      : '/',

    plugins: [
      react(),

      VitePWA({
        registerType: 'autoUpdate',

        includeAssets: ['favicon.svg'],

        manifest: {
          id: './',
          name: 'Greenhouse Gases',
          short_name: 'Greenhouse',
          description: 'Приложение для изучения парниковых газов',
          theme_color: '#011837',
          background_color: '#e9eef1',
          display: 'standalone',
          orientation: 'portrait',
          start_url: './',
          scope: './',

          icons: [
            {
              src: 'favicon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
        },

        workbox: {
  navigateFallback: 'index.html',

  globPatterns: [
    '**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2}',
  ],

  globIgnores: [
    '**/*.mp4',
    '**/*.webm',
  ],
},

        devOptions: {
          enabled: true,
        },
      }),
    ],

    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,

      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },

        '/static': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },

        '/s3': {
          target: 'http://127.0.0.1:9000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/s3/, ''),
        },
      },
    },
  };
});
