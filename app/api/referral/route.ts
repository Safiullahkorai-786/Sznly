import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to view referrals." }, { status: 401 });
    const { data: code, error: codeError } = await supabase.rpc("get_or_create_referral_code");
    if (codeError) throw codeError;
    const [{ data: referrals, error: referralError }, { data: rewards, error: rewardError }] = await Promise.all([
      supabase.from("referrals").select("id,status,attributed_at,qualified_at,redeemed_at").eq("referrer_id", user.id).order("attributed_at", { ascending: false }),
      supabase.from("reward_ledger").select("id,reward_type,status,created_at,redeemed_at,invitation_id").eq("user_id", user.id).order("created_at", { ascending: false }),
    ]);
    if (referralError) throw referralError;
    if (rewardError) throw rewardError;
    return NextResponse.json({ code, referrals: referrals ?? [], rewards: rewards ?? [] });
  } catch {
    return NextResponse.json({ error: "Unable to load your referral account." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to claim a referral code." }, { status: 401 });
    const body: unknown = await request.json().catch(() => null);
    const code = body && typeof body === "object" && "code" in body && typeof body.code === "string" ? body.code.trim() : "";
    if (!/^[A-Za-z0-9]{6,20}$/.test(code)) return NextResponse.json({ error: "Enter a valid referral code." }, { status: 400 });
    const { data, error } = await supabase.rpc("claim_referral_code", { p_code: code });
    if (error) {
      const message = error.message.toLowerCase();
      const status = message.includes("verify your email") ? 403 : message.includes("already") ? 409 : 400;
      return NextResponse.json({ error: error.message }, { status });
    }
    return NextResponse.json({ success: true, referralId: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to claim this referral code." }, { status: 500 });
  }
}
