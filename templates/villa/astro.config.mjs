import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import spark from 'spark-core/integration';

export default defineConfig({
  integrations: [
    spark({
      address: process.env.ADDRESS ?? 'https://spark.astrodigital.agency/villa-design',
      // Only for our own demo. For a client: take this part out.
      demo: {
        name: 'Astro Digital',
        title: 'See a villa website made with Spark by Astro Digital',
        description: 'A ready-to-run website for your villa, with rooms, rates, photos and booking enquiries on WhatsApp. From Rp 499.000 a month.',
        headline: 'A website for your villa,\nready to run',
      },
      analytics: process.env.ANALYTICS,
      review: { '/kit': './src/review/kit.astro', '/fields': './src/review/fields.astro' },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
