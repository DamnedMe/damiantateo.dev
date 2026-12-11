// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sito interamente statico: `npm run build` produce dist/, pronto per Cloudflare Pages.
export default defineConfig({
  site: 'https://damiantateo.com',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
  // Three.js (~130 kB gzip) è in un pezzo a parte, scaricato solo dopo il primo disegno.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
