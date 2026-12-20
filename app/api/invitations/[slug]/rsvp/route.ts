import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const jsonError = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status });

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!slug || slug.length > 80) return jsonError("Invalid invitation.", 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("A valid JSON body is required.", 400);
  }
  if (!body || typeof body !== "object") return jsonError("Invalid RSVP details.", 400);

  const input = body as Record<string, unknown>;
  const guestName = typeof input.guestName === "string" ? input.guestName.trim() : "";
  const attendance = input.attendance;
  const guestCount = input.guestCount;
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (guestName.length < 1 || guestName.length > 120) return jsonError("Enter your name (up to 120 characters).", 400);
  if (typeof attendance !== "boolean") return jsonError("Choose whether you can attend.", 400);
  if (typeof guestCount !== "number" || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) return jsonError("Guest count must be between 1 and 20.", 400);
  if (message.length > 1000) return jsonError("Your message is too long.", 400);

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("submit_invitation_rsvp", {
      p_slug: slug,
      p_guest_name: guestName,
      p_attendance: attendance,
      p_guest_count: guestCount,
      p_message: message || null,
    });
    if (error) {
      if (error.message.includes("rate limit")) return jsonError("Too many responses were submitted recently. Please try again later.", 429);
      if (error.message.includes("not accepting")) return jsonError("This invitation is not accepting responses.", 404);
      throw error;
    }
    return NextResponse.json({ success: true, responseId: data }, { status: 201 });
  } catch {
    return jsonError("We couldn't save your RSVP right now. Please try again.", 500);
  }
}
