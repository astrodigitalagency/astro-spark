// What every client site gets when it is built: sitemap, robots.txt and the headers of Cloudflare Pages.
import { mkdir, readdir, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { fetchPhotos } from './fetch-photos.js';

/** Only what the site uses: its own files, and Google's map after a tap. Styles in the page itself are allowed, scripts are not. */
/** @param {boolean} analytics Google Analytics, from https://developers.google.com/tag-platform/security/guides/csp */
const policy = (analytics) => [
  "default-src 'self'",
  `script-src 'self'${analytics ? ' https://*.googletagmanager.com' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data:${analytics ? ' https://*.google-analytics.com https://*.googletagmanager.com' : ''}`,
  ...(analytics ? ["connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"] : []),
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

/**
 * no-transform keeps Cloudflare from adding its own visitor counter to the pages: nothing counts visitors before they say yes.
 * @param {boolean} hidden
 * @param {string} folder '' at the root of a domain, else like '/villa-design'
 * @param {boolean} analytics
 */
export const headers = (hidden, folder, analytics) => `/*
  Content-Security-Policy: ${policy(analytics)}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cache-Control: public, max-age=0, must-revalidate, no-transform
${hidden ? '  X-Robots-Tag: noindex\n' : ''}
# Every pages.dev address stays out of search engines. The real domain does not match these rules.
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex

# Names in /_astro change when the file changes, so browsers may keep them for a year.
${folder}/_astro/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
`;

/**
 * @param {object} options
 * @param {string} options.address Where the site is live: a domain, or a folder of a domain. In dev it is always at the root.
 * @param {{ name: string; title: string; description: string; headline: string }} [options.demo] For our own demo only: a shared link shows these texts instead of those of the sample, and the whole site stays out of search engines. A client site has none.
 * @param {string} [options.analytics] The number of Google Analytics, G-... Without it there is no cookie notice.
 * @param {string} [options.photos] Where the photos of this client are in our store: https://assets.astrodigital.agency/clients/<name of the site in the dashboard>. A photo that is not in src/assets/photos comes from there. Our own demos have none.
 * @param {Record<string, string>} [options.review] Pages for building and review only, address: file. Never in a finished build.
 * @returns {import('astro').AstroIntegration[]}
 */
export default function spark({ address, demo, analytics, photos, review = {} }) {
  const { origin, pathname } = new URL(address);
  const folder = pathname.replace(/\/$/, '');
  return [
    sitemap({ filter: (page) => !page.endsWith('/paused/') }),
    {
      name: 'spark-core',
      hooks: {
        'astro:config:setup': async ({ command, config, injectRoute, updateConfig, logger }) => {
          // Before anything looks in the folder. A preview shows what is built already.
          if (photos && command !== 'preview') {
            const [content, folder] = ['content/', 'assets/photos/'].map((path) => fileURLToPath(new URL(path, config.srcDir)));
            const found = await fetchPhotos(photos, content, folder);
            if (found.length) logger.info(`From the photo store: ${found.join(', ')}`);
          }
          // Small scripts as files, never inside the page: the policy above refuses those.
          updateConfig({
            site: origin,
            base: command === 'build' ? folder || '/' : '/',
            build: { inlineStylesheets: 'always' },
            vite: { build: { assetsInlineLimit: 0 }, define: { 'import.meta.env.DEMO': JSON.stringify(demo ?? null), 'import.meta.env.ANALYTICS': JSON.stringify(analytics ?? '') } },
          });
          if (command === 'dev') for (const [pattern, entrypoint] of Object.entries(review)) injectRoute({ pattern, entrypoint });
        },
        'astro:build:done': async ({ dir }) => {
          // A site in a folder is uploaded as that folder. The files below only work at the root of the domain.
          if (folder) {
            const files = await readdir(dir);
            const inside = new URL(`.${folder}/`, dir);
            await mkdir(inside, { recursive: true });
            for (const file of files) await rename(new URL(file, dir), new URL(file, inside));
          }
          await writeFile(new URL('_headers', dir), headers(!!demo, folder, !!analytics));
          // Every address passes functions/_middleware.js, except the files with a fixed name.
          await writeFile(new URL('_routes.json', dir), JSON.stringify({ version: 1, include: ['/*'], exclude: [`${folder}/_astro/*`] }));
          await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n\nSitemap: ${origin}${folder}/sitemap-index.xml\n`);
        },
      },
    },
  ];
}
