import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import spark from 'spark-core/integration';

export default defineConfig({
  integrations: [spark({ address: process.env.ADDRESS ?? 'https://spark.astrodigital.agency/villa-design', hidden: true, review: { '/kit': './src/review/kit.astro', '/fields': './src/review/fields.astro' } })],
  vite: { plugins: [tailwindcss()] },
});
