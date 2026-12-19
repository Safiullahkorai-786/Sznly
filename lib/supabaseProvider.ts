"use client";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    cookies: {
      getAll: () => {
        if (typeof window !== "undefined") {
          return document.cookie ? document.cookie.split(";").map(c => c.trim().split("=")[1]) : [];
        }
        return [];
      },
      setAll: async (cookies) => {
        for (const cookie of cookies) {
          document.cookie = `${cookie.name}=${cookie.value};path=/;max-age=${cookie.options?.maxAge || 3600}`;
        }
      },
    },
  }
);