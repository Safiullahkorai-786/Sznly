import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const referralCode = request.nextUrl.searchParams.get("ref");

  if (!code) return NextResponse.redirect(new URL("/login?error=missing_code", request.url));

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/login?error=oauth_callback", request.url));

    let referralStatus = "";
    if (referralCode && /^[A-Za-z0-9]{6,20}$/.test(referralCode)) {
      const { error: referralError } = await supabase.rpc("claim_referral_code", { p_code: referralCode.toUpperCase() });
      referralStatus = referralError ? "unavailable" : "claimed";
    }
    const destination = new URL("/dashboard", request.url);
    if (referralStatus) destination.searchParams.set("referral", referralStatus);
    return NextResponse.redirect(destination);
  } catch {
    return NextResponse.redirect(new URL("/login?error=auth_configuration", request.url));
  }
}
