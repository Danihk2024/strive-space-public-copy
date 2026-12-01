import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from "rollup-plugin-visualizer";
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from "url";
import { HOSTNAME, robots, llmsContent } from "./SEO-GEO/index";
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

//const HOSTNAME = 'https://strivespace.netlify.app';

const routes = [
  { url: '/',                    changefreq: 'weekly',  priority: 1.0 },
  { url: '/subscription-plans', changefreq: 'monthly', priority: 0.9 },
  { url: '/releases',           changefreq: 'weekly',  priority: 0.8 },
  { url: '/about-us',           changefreq: 'monthly', priority: 0.6 },
  { url: '/privacy',            changefreq: 'never',   priority: 0.2 },
  { url: '/login',              changefreq: 'never',   priority: 0.3 },
  { url: '/signup',             changefreq: 'never',   priority: 0.4 },
]

function sitemapPlugin() {
  return {
    name: 'generate-sitemap',
    closeBundle() {
      const today = new Date().toISOString()
      const distDir = path.resolve(__dirname, 'dist')

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <url>
    <loc>${HOSTNAME}${r.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority.toFixed(1)}</priority>
  </url>`).join('\n')}
</urlset>`

      /*const robotsTxt = `User-agent: *
Allow: /
Allow: /about-us
Allow: /subscription-plans
Allow: /releases
Allow: /privacy
Allow: /login
Allow: /signup

Disallow: /profile
Disallow: /social/
Disallow: /analytics/
Disallow: /workout
Disallow: /workout-history
Disallow: /start-workout/
Disallow: /template/
Disallow: /settings

Sitemap: ${HOSTNAME}/sitemap.xml`*/

      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml)
      console.log('✅ sitemap.xml generated')

      fs.writeFileSync(path.join(distDir, 'robots.txt'), robots)
      console.log('✅ robots.txt generated')
      fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsContent)
      console.log('✅ llms.txt generated')
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    sitemapPlugin(),

    // only opens in browser during local builds
    process.env.NODE_ENV !== 'production' && visualizer({
      filename: 'stats.html',
      template: 'treemap',
      open: true,
    }),

    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true,
      },
      includeAssets: [
        'favicon.ico',
        'apple-touch-icon.png',
        'logo-blue.svg',
      ],
      manifest: {
        name: 'Strive Space',
        short_name: 'Strive Sp',
        description: 'Track your gym workouts and see your progress',
        theme_color: '#2563eb',        // fixed — matches your brand blue
        background_color: '#0d0f12',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/logo-blue.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',

        // ← THIS is what was breaking sitemap.xml and robots.txt
        navigateFallbackDenylist: [
          /^\/sitemap\.xml$/,
          /^\/robots\.txt$/,
          /^\/llms\.txt$/,
          /^\/seo\/.*/,
        ],

        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webp}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/exercises.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercises-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/(workouts|sets|workout_exercises).*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'workouts-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/auth\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/storage\/.*/i,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setupTests.ts',
    css: false,

  },
  server: {
    host: true,
    port: 8083,
  },
  build: {
    target: 'es2015',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['lucide-react'],
          'vendor-tanstack': ['@tanstack/react-query'],
        }
      }
    }
  },
});