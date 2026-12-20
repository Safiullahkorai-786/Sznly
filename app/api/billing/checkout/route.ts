import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckoutBody = { planId?: unknown };

function safepayHosts() {
  const production = process.env.SAFEPAY_ENV === "production";
  return {
    env: production ? "production" : "sandbox",
    api: production ? "https://api.getsafepay.com" : "https://sandbox.api.getsafepay.com",
    checkout: production ? "https://getsafepay.com" : "https://sandbox.api.getsafepay.com",
  };
}

export async function POST(request: Request) {
  try {
    const sessionClient = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await sessionClient.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Sign in before starting checkout." }, { status: 401 });
    }

    const body = await request.json().catch(() => null) as CheckoutBody | null;
    const planId = typeof body?.planId === "string" ? body.planId : "";
    if (!/^[a-z][a-z0-9_-]{1,39}$/.test(planId) || planId === "free") {
      return NextResponse.json({ error: "Choose a valid paid plan." }, { status: 400 });
    }

    const secret = process.env.SAFEPAY_SECRET_KEY;
    const appUrl = process.env.APP_URL;
    if (!secret || !appUrl) {
      return NextResponse.json({ error: "Safepay checkout is not configured yet." }, { status: 503 });
    }
    const baseUrl = new URL(appUrl);
    if (process.env.SAFEPAY_ENV === "production" && baseUrl.protocol !== "https:") {
      return NextResponse.json({ error: "Production checkout requires an HTTPS APP_URL." }, { status: 503 });
    }

    const admin = createSupabaseAdminClient();
    const { data: plan, error: planError } = await admin
      .from("plan_catalog")
      .select("id,display_name,billing_interval,price_minor,currency,provider_plan_id,checkout_enabled")
      .eq("id", planId)
      .eq("enabled", true)
      .maybeSingle();

    if (planError) throw planError;
    if (!plan || !plan.checkout_enabled || !plan.provider_plan_id || !plan.price_minor || plan.price_minor <= 0) {
      return NextResponse.json({ error: "This plan is not available for checkout yet." }, { status: 409 });
    }

    const { data: existingPaid, error: existingError } = await admin
      .from("subscriptions")
      .select("id,status")
      .eq("user_id", user.id)
      .in("status", ["active", "trialing", "past_due"])
      .limit(1);
    if (existingError) throw existingError;
    if (existingPaid?.length) {
      return NextResponse.json({ error: "You already have a paid subscription. Manage it before starting another." }, { status: 409 });
    }

    const { data: pending, error: pendingError } = await admin
      .from("subscriptions")
      .select("id,provider_reference")
      .eq("user_id", user.id)
      .eq("plan_id", plan.id)
      .eq("provider", "safepay")
      .eq("status", "incomplete")
      .gt("created_at", new Date(Date.now() - 30 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (pendingError) throw pendingError;

    let reference = pending?.provider_reference;
    if (!reference) {
      reference = randomUUID();
      const { error: insertError } = await admin.from("subscriptions").insert({
        user_id: user.id,
        plan_id: plan.id,
        provider: "safepay",
        provider_plan_id: plan.provider_plan_id,
        provider_reference: reference,
        status: "incomplete",
      });
      if (insertError) throw insertError;
    }

    const hosts = safepayHosts();
    const tokenResponse = await fetch(`${hosts.api}/client/passport/v1/token`, {
      method: "POST",
      headers: {
        "X-SFPY-MERCHANT-SECRET": secret,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const tokenPayload: unknown = await tokenResponse.json().catch(() => null);
    const token = tokenPayload && typeof tokenPayload === "object" && "data" in tokenPayload
      && typeof tokenPayload.data === "string" ? tokenPayload.data : null;
    if (!tokenResponse.ok || !token) {
      return NextResponse.json({ error: "Safepay could not start checkout. Please try again shortly." }, { status: 502 });
    }

    const success = new URL("/dashboard/billing", baseUrl);
    success.searchParams.set("checkout", "returned");
    const cancel = new URL("/dashboard/billing", baseUrl);
    cancel.searchParams.set("checkout", "cancelled");

    const checkoutUrl = new URL("/checkout/auth/login", hosts.checkout);
    checkoutUrl.searchParams.set("plan_id", plan.provider_plan_id);
    checkoutUrl.searchParams.set("auth_token", token);
    checkoutUrl.searchParams.set("env", hosts.env);
    checkoutUrl.searchParams.set("redirect_url", success.toString());
    checkoutUrl.searchParams.set("cancel_url", cancel.toString());
    checkoutUrl.searchParams.set("reference", reference);

    return NextResponse.json({ checkoutUrl: checkoutUrl.toString() });
  } catch (cause) {
    console.error("Safepay checkout initialization failed", cause);
    return NextResponse.json({ error: "Unable to start checkout right now." }, { status: 500 });
  }
}
