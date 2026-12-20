"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type Plan = { id: string; display_name: string; billing_interval: string; price_minor: number | null; currency: string; features: Record<string, unknown>; checkout_enabled: boolean };
type Entitlement = { id: string; entitlement_type: string; starts_at: string; ends_at: string | null; status: string; invitation_id: string | null };
type Subscription = { id: string; plan_id: string; status: string; current_period_end: string | null; cancel_at_period_end: boolean };
type CheckoutState = "idle" | "starting";

export default function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [checkoutState, setCheckoutState] = useState<CheckoutState>("idle");
  const [selectedPlan, setSelectedPlan] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (checkout === "returned") setNotice("Checkout returned to Sznly. Your plan changes only after Safepay confirms payment through its signed webhook.");
    if (checkout === "cancelled") setNotice("Checkout was cancelled. No subscription was activated.");
    let active = true;
    (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const [{ data: p, error: pe }, { data: e, error: ee }, { data: s, error: se }] = await Promise.all([
          supabase.from("plan_catalog").select("id,display_name,billing_interval,price_minor,currency,features,checkout_enabled").eq("enabled", true).order("price_minor"),
          supabase.from("entitlements").select("id,entitlement_type,starts_at,ends_at,status,invitation_id").order("created_at", { ascending: false }),
          supabase.from("subscriptions").select("id,plan_id,status,current_period_end,cancel_at_period_end").order("created_at", { ascending: false }),
        ]);
        if (pe) throw pe;
        if (ee) throw ee;
        if (se) throw se;
        if (active) {
          setPlans((p ?? []) as Plan[]);
          setEntitlements((e ?? []) as Entitlement[]);
          setSubscriptions((s ?? []) as Subscription[]);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load billing details.");
      }
    })();
    return () => { active = false; };
  }, []);

  async function startCheckout(planId: string) {
    setCheckoutState("starting");
    setSelectedPlan(planId);
    setError("");
    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const payload = await response.json();
      if (!response.ok || typeof payload.checkoutUrl !== "string") {
        throw new Error(payload.error || "Unable to start checkout.");
      }
      const destination = new URL(payload.checkoutUrl);
      if (!["getsafepay.com", "sandbox.api.getsafepay.com"].includes(destination.hostname)) {
        throw new Error("Checkout destination could not be verified.");
      }
      window.location.assign(destination.toString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start checkout.");
      setCheckoutState("idle");
      setSelectedPlan("");
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <a href="/dashboard" className="text-sm text-taupe underline">← Dashboard</a>
        <h1 className="mt-4 text-3xl font-semibold text-plum">Plans & billing</h1>
        <p className="mt-2 text-sm text-taupe">Your plan, Premium access, and subscription history.</p>
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-lg bg-[#f5eee8] p-3 text-sm text-plum">{notice}</p>}

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          {plans.map(plan => (
            <article key={plan.id} className="rounded-2xl border border-[#e8e1da] bg-white p-5">
              <h2 className="font-semibold text-plum">{plan.display_name}</h2>
              <p className="mt-2 text-2xl font-semibold text-plum">
                {plan.price_minor === 0 ? "Free" : plan.price_minor === null ? "Price to be announced" : `${plan.currency} ${(plan.price_minor / 100).toFixed(2)}`}
              </p>
              <p className="mt-1 text-xs capitalize text-taupe">{plan.billing_interval === "free" ? "No billing" : `Billed ${plan.billing_interval}ly`}</p>
              <ul className="mt-4 space-y-2 text-sm text-taupe">
                {Object.entries(plan.features).map(([key, value]) => <li key={key}>{key.replace(/_/g, " ")}: {String(value)}</li>)}
              </ul>
              {plan.id === "free" ? (
                <p className="mt-4 text-xs text-taupe">Included by default</p>
              ) : (
                <button
                  type="button"
                  disabled={!plan.checkout_enabled || checkoutState === "starting"}
                  onClick={() => startCheckout(plan.id)}
                  className="mt-5 w-full rounded-lg bg-plum px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {checkoutState === "starting" && selectedPlan === plan.id ? "Connecting to Safepay…" : plan.checkout_enabled ? "Continue to secure checkout" : "Coming soon"}
                </button>
              )}
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <h2 className="text-lg font-semibold text-plum">Premium rewards & access</h2>
          {entitlements.length === 0 ? (
            <p className="mt-3 text-sm text-taupe">No Premium invitation rewards yet. Earn 30 days by referring a friend who publishes their first invitation.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {entitlements.map(item => (
                <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-[#eee8e2] pb-3 text-sm">
                  <span className="capitalize text-plum">{item.entitlement_type.replace(/_/g, " ")}</span>
                  <span className="text-taupe">{item.status} · {item.ends_at ? `ends ${new Date(item.ends_at).toLocaleDateString()}` : "No expiry"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <h2 className="text-lg font-semibold text-plum">Subscription history</h2>
          {subscriptions.length === 0 ? (
            <p className="mt-3 text-sm text-taupe">No paid subscriptions yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {subscriptions.map(item => (
                <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-[#eee8e2] pb-3 text-sm">
                  <span className="text-plum">{item.plan_id}</span>
                  <span className="capitalize text-taupe">{item.status.replace(/_/g, " ")}{item.current_period_end ? ` · until ${new Date(item.current_period_end).toLocaleDateString()}` : ""}{item.cancel_at_period_end ? " · cancellation scheduled" : ""}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-taupe">Subscription status is confirmed by Safepay webhooks, never by the checkout return page.</p>
        </section>
      </div>
    </main>
  );
}
