// Runs on Cloudflare in front of the pages: always https, and the pause page while a site is switched off.
// Used by worker.js. On Cloudflare Pages the same function goes in functions/_middleware.js, with context.next as `next`.

/**
 * @param {Request} request
 * @param {{ SITE?: string; FOLDER?: string; PAUSED?: { get(key: string, options?: object): Promise<string | null> } }} env
 *   SITE: the name of the site in the store PAUSED. FOLDER: '' at the root of a domain, else like '/villa-design'.
 * @param {(request: Request) => Promise<Response>} next Gives the file of the site.
 */
export async function gate(request, env, next) {
  const url = new URL(request.url);
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    url.protocol = 'https:';
    return Response.redirect(url.href, 301);
  }
  // A store that does not answer never takes a paid site down. Cloudflare keeps the answer for a minute at most.
  const paused = env.PAUSED && env.SITE ? await env.PAUSED.get(env.SITE, { cacheTtl: 60 }).catch(() => null) : null;
  if (!paused) return next(request);
  const page = await next(new Request(new URL(`${env.FOLDER ?? ''}/paused/`, url)));
  const headers = new Headers(page.headers);
  headers.set('Cache-Control', 'no-store');
  // 503 with Retry-After tells Google to come back later and keep the site in its list.
  headers.set('Retry-After', '86400');
  headers.delete('ETag');
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 503, headers });
}
