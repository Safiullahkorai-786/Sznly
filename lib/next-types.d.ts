// Type declarations for Next.js modules
// Needed for TypeScript to recognize next/server and next/navigation

// Supabase client types for Next.js SSR
declare namespace supabase {
  interface CreateClientOptions {
    cookies: {
      getAll: () => string[];
      setAll: (cookies: { name: string; value: string; maxAge?: number }) => void;
    };
  }
}

// Next.js router types
declare module 'next/navigation' {
  export function useSearchParams(): URLSearchParams;
  export function usePathname(): string;
  export function useRouter(): string;
  export function push(url: string | URL): void;
  export function replace(url: string | URL): void;
  export function refresh(): void;
  export function back(): void;
  export function forward(): void;
}

// Next.js config types
interface NextConfig {
  reactStrictMode?: boolean;
  swcMinify?: boolean;
  env?: Record<string, string>;
}
