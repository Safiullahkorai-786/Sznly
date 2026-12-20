"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type Referral = { id: string; status: string; attributed_at: string; qualified_at: string | null };
type Reward = { id: string; reward_type: string; status: string; created_at: string };
type Invitation = { id: string; title: string; status: string };

export default function ReferralsPage() {
  const [code, setCode] = useState("");
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [claimCode, setClaimCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/referral", { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Unable to load referrals.");
    setCode(payload.code);
    setReferrals(payload.referrals);
    setRewards(payload.rewards);
    const supabase = getSupabaseBrowserClient();
    const { data, error: queryError } = await supabase.from("invitations").select("id,title,status").order("created_at", { ascending: false });
    if (queryError) throw queryError;
    setInvitations((data ?? []) as Invitation[]);
  }, []);

  useEffect(() => { load().catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load referrals.")); }, [load]);

  async function claim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/referral", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: claimCode }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to claim code.");
      setClaimCode(""); setMessage("Referral code linked to your account."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to claim code."); }
    finally { setBusy(false); }
  }

  async function redeem(rewardId: string, invitationId: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/referral/redeem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rewardId, invitationId }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to redeem reward.");
      setMessage("30 days of Premium have been applied to that invitation."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to redeem reward."); }
    finally { setBusy(false); }
  }

  async function copyCode() {
    try { await navigator.clipboard.writeText(`${window.location.origin}/login?ref=${code}`); setMessage("Referral link copied."); }
    catch { setError("Clipboard access is unavailable. Copy the code manually."); }
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <a href="/dashboard" className="text-sm text-taupe underline">← Dashboard</a>
        <h1 className="mt-4 text-3xl font-semibold text-plum">Refer friends, earn Premium</h1>
        <p className="mt-2 max-w-2xl text-sm text-taupe">Share your personal link. When a friend verifies their account and publishes their first invitation, you earn 30 days of Premium for one of your invitations.</p>
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        <section className="mt-7 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-taupe">Your referral code</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <strong className="text-2xl tracking-[0.18em] text-plum">{code || "Loading…"}</strong>
            <button type="button" disabled={!code} onClick={copyCode} className="rounded-lg bg-plum px-4 py-2 text-sm text-white disabled:opacity-50">Copy invite link</button>
          </div>
        </section>
        <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <h2 className="text-lg font-semibold text-plum">Have a referral code?</h2>
          <form onSubmit={claim} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input value={claimCode} onChange={e => setClaimCode(e.target.value.toUpperCase())} minLength={6} maxLength={20} pattern="[A-Za-z0-9]{6,20}" required placeholder="Enter your friend's code" className="min-w-0 flex-1 rounded-lg border border-[#e8e1da] px-3 py-2.5 text-sm" />
            <button disabled={busy} className="rounded-lg border border-plum px-5 py-2.5 text-sm font-medium text-plum disabled:opacity-50">Claim code</button>
          </form>
          <p className="mt-2 text-xs text-taupe">Your email must be verified. Each account can claim one code, and self-referrals are not allowed.</p>
        </section>
        <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <h2 className="text-lg font-semibold text-plum">Your referrals</h2>
          <p className="mt-1 text-sm text-taupe">{referrals.length} account(s) attributed</p>
          {referrals.length === 0 ? <p className="mt-4 text-sm text-taupe">No referrals yet. Share your link to get started.</p> : <ul className="mt-4 divide-y divide-[#eee8e2]">{referrals.map(item => <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm"><span className="text-taupe">{new Date(item.attributed_at).toLocaleDateString()}</span><span className="rounded-full bg-[#f3eee8] px-3 py-1 capitalize text-plum">{item.status}</span></li>)}</ul>}
        </section>
        <section className="mt-6 rounded-2xl border border-[#e8e1da] bg-white p-6">
          <h2 className="text-lg font-semibold text-plum">Rewards</h2>
          {rewards.length === 0 ? <p className="mt-3 text-sm text-taupe">Qualified referrals unlock 30 days of Premium here.</p> : <ul className="mt-3 space-y-4">{rewards.map(reward => <li key={reward.id} className="rounded-xl border border-[#eee8e2] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-plum">30 days of Premium</strong><span className="text-xs capitalize text-taupe">{reward.status}</span></div>{reward.status === "available" && <div className="mt-3 flex flex-col gap-2 sm:flex-row"><select id={`invitation-${reward.id}`} className="min-w-0 flex-1 rounded-lg border border-[#e8e1da] px-3 py-2 text-sm" defaultValue=""><option value="" disabled>Choose an invitation</option>{invitations.map(invitation => <option key={invitation.id} value={invitation.id}>{invitation.title} ({invitation.status})</option>)}</select><button type="button" disabled={busy || invitations.length === 0} onClick={() => { const select = document.getElementById(`invitation-${reward.id}`) as HTMLSelectElement | null; if (select?.value) redeem(reward.id, select.value); }} className="rounded-lg bg-plum px-4 py-2 text-sm text-white disabled:opacity-50">Redeem reward</button></div>}</li>)}</ul>}
        </section>
      </div>
    </main>
  );
}
