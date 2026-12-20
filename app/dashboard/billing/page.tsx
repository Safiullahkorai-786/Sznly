"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type Plan = { id: string; display_name: string; billing_interval: string; price_minor: number | null; currency: string; features: Record<string, unknown>; checkout_enabled: boolean };
type Entitlement = { id: string; entitlement_type: string; starts_at: string; ends_at: string | null; status: string; invitation_id: string | null };
type Subscription = { id: string; plan_id: string; status: string; current_period_end: string | null };

export default function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const [{ data: p, error: pe }, { data: e, error: ee }, { data: s, error: se }] = await Promise.all([
          supabase.from("plan_catalog").select("id,display_name,billing_interval,price_minor,currency,features,checkout_enabled").eq("enabled", true).order("price_minor"),
          supabase.from("entitlements").select("id,entitlement_type,starts_at,ends_at,status,invitation_id").order("created_at", { ascending: false }),
          supabase.from("subscriptions").select("id,plan_id,status,current_period_end").order("created_at", { ascending: false }),
        ]);
        if (pe) throw pe; if (ee) throw ee; if (se) throw se;
        if (active) { setPlans((p ?? []) as Plan[]); setEntitlements((e ?? []) as Entitlement[]); setSubscriptions((s ?? []) as Subscription[]); }
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : "Unable to load billing details."); }
    })();
    return () => { active = false; };
  }, []);

  return <main className="min-h-screen bg-[#faf8f5] px-4 py-10 sm:px-6"><div className="mx-auto max-w-4xl"><a href="/dashboard" className="text-sm text-taupe underline">← Dashboard</a><h1 className="mt-4 text-3xl font-semibold text-plum">Plans & billing</h1><p className="mt-2 text-sm text-taupe">Your current plan, premium access, and upcoming subscription options.</p>{error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <section className="mt-7 grid gap-4 sm:grid-cols-3">{plans.map(plan => <article key={plan.id} className="rounded-2xl border border-[#e8e1da] bg-white p-5"><h2 className="font-semibold text-plum">{plan.display_name}</h2><p className="mt-2 text-2xl font-semibold text-plum">{plan.price_minor === 0 ? "Free" : plan.price_minor === null ? "Coming soon" : `${plan.currency} ${(plan.price_minor / 100).toFixed(2)}`}</p><p className="mt-1 text-xs capitalize text-taupe">{plan.billing_interval === "free" ? "No billing" : `Billed ${plan.billing_interval}ly`}</p><ul className="mt-4 space-y-2 text-sm text-taupe">{Object.entries(plan.features).map(([key,value]) => <li key={key}>{key.replaceAll("_"," ")}: {String(value)}</li>)}</ul><p className="mt-4 text-xs text-taupe">{plan.checkout_enabled ? "Checkout available" : "Purchases are not enabled yet"}</p></article>)}</section>
    <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6"><h2 className="text-lg font-semibold text-plum">Premium rewards & access</h2>{entitlements.length === 0 ? <p className="mt-3 text-sm text-taupe">No active Premium rewards yet. Earn 30 days by referring a friend who publishes their first invitation.</p> : <ul className="mt-3 space-y-3">{entitlements.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-[#eee8e2] pb-3 text-sm"><span className="capitalize text-plum">{item.entitlement_type.replaceAll("_"," ")}</span><span className="text-taupe">{item.status} · {item.ends_at ? `ends ${new Date(item.ends_at).toLocaleDateString()}` : "No expiry"}</span></li>)}</ul>}</section>
    <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6"><h2 className="text-lg font-semibold text-plum">Subscription history</h2>{subscriptions.length === 0 ? <p className="mt-3 text-sm text-taupe">No paid subscriptions. Checkout will be enabled after payment-provider setup and pricing approval.</p> : <ul className="mt-3 space-y-2">{subscriptions.map(item => <li key={item.id} className="flex justify-between text-sm"><span className="text-plum">{item.plan_id}</span><span className="capitalize text-taupe">{item.status}</span></li>)}</ul>}</section>
  </div></main>;
}
