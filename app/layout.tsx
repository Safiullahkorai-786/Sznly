import "./globals.css"
import { SupabaseClient } from "@supabase/supabase-js"
import { createClient } from "@supabase/ssr"
import { type ReactNode } from "react"

export const metadata = {
  title: "Sznly - Make every moment an occasion",
  description: "Create immersive, animated invitation websites",
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}