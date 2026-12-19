import { NextResponse } from "next/server"
import type { NextMiddleware } from "next/types"
import { createClient } from "@supabase/ssr"

export const middleware = async (request: Request) => {
  let res = NextResponse.next()

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        get: (name: string) => {
          const match = document.cookie.match(new RegExp(`(^|; )${name}=([^;]*)`))
          return match ? match[2] : undefined
        },
        set: (name: string, value: string, options: CookieOptions) => {
          request.cookies.set(name, value)
          res = NextResponse.next({
            headers: { "Set-Cookie": `${name}=${value};Path=/;Max-Age=${options.maxAge}` }
          })
        },
        remove: (name: string) => {
          request.cookies.set(name, "")
          res = NextResponse.next({
            headers: { "Set-Cookie": `${name}=;Path=/;Max-Age=0` }
          })
        },
      },
    }
  )

  // Refresh session
  await supabase.auth.getSession()

  return res
}

export const config = {
  matcher: [
    "/invite/:slug",
    "/dashboard/:path*",
    "/create/:path*",
    "/auth/:path*",
  ],
}
