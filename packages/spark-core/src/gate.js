// Runs on Cloudflare in front of the pages: always https, and the pause page while a site is switched off.
// A site uses it in functions/_middleware.js, the Pages Function that every page passes.

/**
 * @param {Request} request
 * @param {{ SITE?: string; PAUSED?: { get(key: string, options?: object): Promise<string | null> } }} env
 *   PAUSED: the store, with a key for every site that is paused. SITE: the name of the site in it, for a site with its own domain.
 *   Without SITE every folder of the domain is a site of its own, with the name of the folder: our demos.
 * @param {(request: Request) => Promise<Response>} next Gives the file of the site.
 */
export async function gate(request, env, next) {
  const url = new URL(request.url);
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    url.protocol = 'https:';
    return Response.redirect(url.href, 301);
  }
  // A store that does not answer never takes a paid site down. Cloudflare keeps the answer for a minute at most.
  const folder = env.SITE ? '' : (url.pathname.match(/^\/[a-z0-9-]+(?=\/|$)/)?.[0] ?? '');
  const name = env.SITE || folder.slice(1);
  const paused = env.PAUSED && name ? await env.PAUSED.get(name, { cacheTtl: 60 }).catch(() => null) : null;
  const pause = paused && (await next(new Request(new URL(`${folder}/paused/`, url))));
  // No pause page: this folder is no site here. The answer may not tell that a client with that name is paused.
  if (!pause?.ok) {
    const answer = await next(request);
    if (answer.status !== 404) return answer;
    // Pages gives its own Cache-Control to a 404, and without no-transform Cloudflare adds its visitor counter.
    const page = new Response(answer.body, answer);
    page.headers.set('Cache-Control', 'no-store, no-transform');
    return page;
  }
  const headers = new Headers(pause.headers);
  headers.set('Cache-Control', 'no-store, no-transform');
  // 503 with Retry-After tells Google to come back later and keep the site in its list.
  headers.set('Retry-After', '86400');
  headers.delete('ETag');
  return new Response(request.method === 'HEAD' ? null : pause.body, { status: 503, headers });
}
