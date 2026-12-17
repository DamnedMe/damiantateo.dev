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
  // CSS dentro l'HTML: la pagina si disegna appena arriva, già col tema giusto, senza il nero del browser in attesa del foglio di stile.
  build: { inlineStylesheets: 'always' },
  // Three.js (~130 kB gzip) è in un pezzo a parte, scaricato solo dopo il primo disegno.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
