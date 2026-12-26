/** Sitemap, robots.txt, headers and review pages: see integration.js. */
declare const spark: (options?: { hidden?: boolean; review?: Record<string, string> }) => import('astro').AstroIntegration[];
export default spark;
