import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to redeem a reward." }, { status: 401 });

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid reward details." }, { status: 400 });
    const value = body as Record<string, unknown>;
    if (typeof value.rewardId !== "string" || typeof value.invitationId !== "string") {
      return NextResponse.json({ error: "Choose a reward and one of your invitations." }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("redeem_referral_reward", {
      p_reward_id: value.rewardId,
      p_invitation_id: value.invitationId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true, entitlementId: data });
  } catch {
    return NextResponse.json({ error: "Unable to redeem this reward." }, { status: 500 });
  }
}
