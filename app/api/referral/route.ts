import { supabaseClient } from "@/lib/supabaseClient"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  // Generate a unique referral code for the authenticated user
  const { data: { user } } = await supabaseClient.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Check if user already has a referral code
  const { data: existingCode } = await supabaseClient
    .from("referral_codes")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (existingCode) {
    return NextResponse.json({
      code: existingCode.unique_code,
      alreadyExists: true,
    })
  }

  // Generate unique code (8 characters, alphanumeric)
  const characters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 8; i++) {
    code += characters[Math.floor(Math.random() * characters.length)]
  }

  // Verify code is unique
  const { data: duplicate } = await supabaseClient
    .from("referral_codes")
    .select("*")
    .eq("unique_code", code)
    .single()

  if (duplicate) {
    return NextResponse.json({ error: "Code generation conflict, retrying" }, { status: 500 })
  }

  // Create referral code
  const { error } = await supabaseClient
    .from("referral_codes")
    .insert({
      user_id: user.id,
      unique_code: code,
      max_uses: 1,
      status: "active",
    })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ code, alreadyExists: false })
}

export async function POST(request: Request) {
  // Handle referral qualification
  const body = await request.json()
  const { referrerId, referredId, code } = body

  const { data: { user } } = await supabaseClient.auth.getUser()

  if (!user || user.id !== referredId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Validate the referral code
  const { data: codeData, error: codeError } = await supabaseClient
    .from("referral_codes")
    .select("*")
    .eq("unique_code", code)
    .single()

  if (codeError || !codeData) {
    return NextResponse.json({ error: "Invalid referral code" }, { status: 400 })
  }

  if (codeData.used_at) {
    return NextResponse.json({ error: "Referral code already used" }, { status: 400 })
  }

  if (codeData.user_id !== referrerId) {
    return NextResponse.json({ error: "Referral code mismatch" }, { status: 400 })
  }

  // Check if referred user already has a referral record
  const { data: existingReferral } = await supabaseClient
    .from("referrals")
    .select("*")
    .eq("referrer_id", referrerId)
    .eq("referred_id", referredId)
    .single()

  if (existingReferral) {
    return NextResponse.json({ error: "Duplicate referral" }, { status: 400 })
  }

  // Create referral record
  const { error: referralError } = await supabaseClient
    .from("referrals")
    .insert({
      referrer_id: referrerId,
      referred_id: referredId,
      code_id: codeData.id,
      status: "pending",
    })

  if (referralError) {
    return NextResponse.json({ error: referralError.message }, { status: 500 })
  }

  // Update code usage
  await supabaseClient
    .from("referral_codes")
    .update({ usage_count: codeData.usage_count + 1, used_at: new Date().toISOString(), status: "used" })
    .eq("id", codeData.id)

  // Add reward to ledger
  const { error: ledgerError } = await supabaseClient
    .from("reward_ledger")
    .insert({
      user_id: referrerId,
      referral_id: existingReferral?.id || "",
      reward_type: "premium_design_unlock",
      design_id: "", // Will be redeemed later
      status: "available",
    })

  if (ledgerError) {
    return NextResponse.json({ error: ledgerError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, reward: "premium_design_unlock" })
}