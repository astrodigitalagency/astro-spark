/** Sitemap, robots.txt, headers and review pages: see integration.js. */
declare const spark: (options: { address: string; hidden?: boolean; review?: Record<string, string> }) => import('astro').AstroIntegration[];
export default spark;
