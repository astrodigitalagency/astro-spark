// What every client site gets when it is built: sitemap, robots.txt and the headers of Cloudflare Pages.
import { mkdir, readdir, rename, writeFile } from 'node:fs/promises';
import sitemap from '@astrojs/sitemap';

/** Only what the site uses: its own files, and Google's map after a tap. Styles in the page itself are allowed, scripts are not. */
const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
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
 */
export const headers = (hidden, folder) => `/*
  Content-Security-Policy: ${POLICY}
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
 * @param {boolean} [options.hidden] Keeps the whole site out of search engines: for a demo address.
 * @param {Record<string, string>} [options.review] Pages for building and review only, address: file. Never in a finished build.
 * @returns {import('astro').AstroIntegration[]}
 */
export default function spark({ address, hidden = false, review = {} }) {
  const { origin, pathname } = new URL(address);
  const folder = pathname.replace(/\/$/, '');
  return [
    sitemap(),
    {
      name: 'spark-core',
      hooks: {
        'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
          // Small scripts as files, never inside the page: the policy above refuses those.
          updateConfig({ site: origin, base: command === 'build' ? folder || '/' : '/', build: { inlineStylesheets: 'always' }, vite: { build: { assetsInlineLimit: 0 } } });
          if (command === 'dev') for (const [pattern, entrypoint] of Object.entries(review)) injectRoute({ pattern, entrypoint });
        },
        'astro:build:done': async ({ dir }) => {
          // A site in a folder is uploaded as that folder. The two files below only work at the root of the domain.
          if (folder) {
            const files = await readdir(dir);
            const inside = new URL(`.${folder}/`, dir);
            await mkdir(inside, { recursive: true });
            for (const file of files) await rename(new URL(file, dir), new URL(file, inside));
          }
          await writeFile(new URL('_headers', dir), headers(hidden, folder));
          await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n\nSitemap: ${origin}${folder}/sitemap-index.xml\n`);
        },
      },
    },
  ];
}
