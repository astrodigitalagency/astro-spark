interface ImportMetaEnv {
  /** Set by spark-core/integration, see astro.config.mjs. */
  readonly DEMO: { name: string; title: string; description: string; headline: string } | null;
  readonly ANALYTICS: string;
}
