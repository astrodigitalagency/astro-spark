import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import spark from 'spark-core/integration';

export default defineConfig({
  site: 'https://villa.demo.astrodigital.agency',
  integrations: [spark({ hidden: true, review: { '/kit': './src/review/kit.astro', '/fields': './src/review/fields.astro' } })],
  vite: { plugins: [tailwindcss()] },
});
