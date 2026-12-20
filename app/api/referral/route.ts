import { NextResponse } from "next/server";

/**
 * Referral operations are intentionally unavailable until the authenticated,
 * transactional referral implementation is delivered in a later phase.
 * Do not restore the former browser-client-in-a-route-handler implementation.
 */
function notImplemented() {
  return NextResponse.json(
    { error: "Referral services are not available yet." },
    { status: 501 }
  );
}

export async function GET() {
  return notImplemented();
}

export async function POST() {
  return notImplemented();
}
