// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sito interamente statico: `npm run build` produce dist/, pubblicato su GitHub Pages.
export default defineConfig({
  site: 'https://damiantateo.com',
  output: 'static',
  trailingSlash: 'ignore',
  // Italiano alla radice, inglese su /en/.
  i18n: { defaultLocale: 'it', locales: ['it', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'it', locales: { it: 'it', en: 'en' } } })],
  build: { inlineStylesheets: 'auto' },
  // Three.js (~130 kB gzip) è in un pezzo a parte, scaricato solo dopo il primo disegno.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
