"use client";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export const supabaseClient = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    cookies: {
      getAll: () => {
        // Will be handled by middleware
        return [];
      },
      setAll: async (cookies) => {
        for (const cookie of cookies) {
          // No-op - handled by middleware
        }
      },
    },
  }
);