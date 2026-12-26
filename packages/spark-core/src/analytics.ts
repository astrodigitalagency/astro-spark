// Google Analytics: loads only after a yes, and only on the live domain. Without a number in astro.config.mjs nothing of this runs.
// Links that leave the site are counted by Analytics itself (setting "Outbound clicks"). The taps that matter have a name of their own.
const KEY = 'cookie-choice';
const page = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };

export type Answer = 'yes' | 'no';

/** A browser that blocks storage has no answer: the notice comes back on every page, and nothing loads without a yes. */
export function answer(): Answer | undefined {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'yes' || saved === 'no' ? saved : undefined;
  } catch {}
}

export function choose(id: string, host: string, choice: Answer) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {}
  if (choice === 'yes') start(id, host);
  else stop(id);
}

function gtag(..._: unknown[]) {
  // Google reads the arguments object itself, not an array.
  page.dataLayer?.push(arguments);
}

export function start(id: string, host: string) {
  page[`ga-disable-${id}`] = false;
  if (page.dataLayer || location.hostname !== host) return;
  page.dataLayer = [];
  gtag('js', new Date());
  gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
  const count = ({ target }: Event) => {
    const tapped = target instanceof Element && target.closest('a, [data-map] button');
    if (!tapped) return;
    const name = tapped instanceof HTMLAnchorElement ? nameOf(tapped.href) : 'map';
    if (name) gtag('event', `${name}_tap`);
  };
  // Before the scripts of the page: the map button is gone after its own click.
  document.addEventListener('click', count, { capture: true });
}

/** Which of the taps that matter a link is. */
export function nameOf(href: string) {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return 'whatsapp';
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('mailto:')) return 'email';
  if (/^https:\/\/(www\.google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/.test(href)) return 'directions';
}

function stop(id: string) {
  page[`ga-disable-${id}`] = true;
  for (const name of document.cookie.split('; ').map((cookie) => cookie.split('=')[0])) {
    if (!/^_ga(_|$)/.test(name)) continue;
    const parts = location.hostname.split('.');
    // Google puts its cookie on the widest domain it can.
    for (const domain of ['', ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join('.')}`)]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}
