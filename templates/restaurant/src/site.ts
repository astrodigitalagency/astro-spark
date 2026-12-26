// What every page needs.
export const lang = 'en';
export const outside = { target: '_blank', rel: 'noopener' };

/** The address of a page or file of this site. A site can live in a folder of a domain: see `address` in astro.config.mjs. */
export const path = (to: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + to;
