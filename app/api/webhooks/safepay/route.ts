import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SafepayEvent = {
  id?: unknown;
  type?: unknown;
  data?: unknown;
};

function validSignature(rawBody: string, signature: string, secret: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  const secret = process.env.SAFEPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook endpoint is not configured." }, { status: 503 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > 1024 * 1024) {
    return NextResponse.json({ error: "Webhook payload is too large." }, { status: 413 });
  }
  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 1024 * 1024) {
    return NextResponse.json({ error: "Webhook payload is too large." }, { status: 413 });
  }
  const signature = request.headers.get("x-sfpy-signature") ?? "";
  if (!validSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: SafepayEvent;
  try {
    event = JSON.parse(rawBody) as SafepayEvent;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  if (typeof event.id !== "string" || typeof event.type !== "string" || !event.data || typeof event.data !== "object") {
    return NextResponse.json({ error: "Incomplete webhook event." }, { status: 400 });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.rpc("process_safepay_webhook", {
      p_event_id: event.id,
      p_event_type: event.type,
      p_payload: event,
    });
    if (error) {
      console.error("Safepay webhook processing failed", { eventId: event.id, message: error.message });
      return NextResponse.json({ error: "Webhook processing failed; retry delivery." }, { status: 500 });
    }
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (cause) {
    console.error("Safepay webhook persistence failed", cause);
    return NextResponse.json({ error: "Webhook persistence failed; retry delivery." }, { status: 500 });
  }
}
