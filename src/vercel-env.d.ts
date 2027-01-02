interface ImportMetaEnv {
  /** Defined by vite.config.ts: true only for a build that Vercel makes. */
  readonly VITE_ON_VERCEL: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
