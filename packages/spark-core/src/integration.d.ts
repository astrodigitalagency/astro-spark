export interface Options {
  address: string;
  demo?: { name: string; title: string; description: string; headline: string };
  analytics?: string;
  photos?: string;
  review?: Record<string, string>;
}
/** Sitemap, robots.txt, headers and review pages: see integration.js. */
declare const spark: (options: Options) => import('astro').AstroIntegration[];
export default spark;
