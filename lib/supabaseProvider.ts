"use client";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { type DefaultCookieStore } from "@supabase/ssr";

export function createSupabaseClient(cookieStore: DefaultCookieStore) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => {
          if ("cookies" in NextRequest) {
            // Server component: read from request cookies
            const cookieStore: Record<string, string> = {};
            // This will be handled by the middleware/header
            return Object.entries(cookieStore);
          }
          return cookieStore.getAll();
        },
        setAll: async (cookies) => {
          for (const cookie of cookies) {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          }
        },
      },
    }
  );
}