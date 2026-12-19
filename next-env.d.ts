// Next.js global type definitions
// https://nextjs.org/docs/basic-features/type-safety

declare const __NEXT_MANIFEST_PUBLIC_PATH__: string;

interface ImportMetaEnv {
  readonly NEXT_PUBLIC_SUPABASE_URL: string;
  readonly NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
  // Add other env vars here
  readonly NODE_ENV: string;
  readonly NEXT_PUBLIC_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
  // ...
}
