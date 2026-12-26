// What every client site gets when it is built: sitemap, robots.txt and the headers of Cloudflare Pages.
import { writeFile } from 'node:fs/promises';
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

/** @param {boolean} hidden */
export const headers = (hidden) => `/*
  Content-Security-Policy: ${POLICY}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
${hidden ? '  X-Robots-Tag: noindex\n' : ''}
# Every pages.dev address stays out of search engines. The real domain does not match these rules.
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex

# Names in /_astro change when the file changes, so browsers may keep them for a year.
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`;

/**
 * @param {object} [options]
 * @param {boolean} [options.hidden] Keeps the whole site out of search engines: for a demo address.
 * @param {Record<string, string>} [options.review] Pages for building and review only, address: file. Never in a finished build.
 * @returns {import('astro').AstroIntegration[]}
 */
export default function spark({ hidden = false, review = {} } = {}) {
  let site = '';
  return [
    sitemap(),
    {
      name: 'spark-core',
      hooks: {
        'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
          // Small scripts as files, never inside the page: the policy above refuses those.
          updateConfig({ build: { inlineStylesheets: 'always' }, vite: { build: { assetsInlineLimit: 0 } } });
          if (command === 'dev') for (const [pattern, entrypoint] of Object.entries(review)) injectRoute({ pattern, entrypoint });
        },
        'astro:config:done': ({ config }) => {
          if (!config.site) throw new Error('Set `site` in astro.config.mjs: the address of the live site.');
          site = config.site;
        },
        'astro:build:done': async ({ dir }) => {
          await writeFile(new URL('_headers', dir), headers(hidden));
          await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`);
        },
      },
    },
  ];
}
