"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ExternalLink, Gift, Plus, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type Invitation = {
  id: string; title: string | null; theme: string | null; slug: string;
  created_at: string; status: string; expires_at: string | null;
  occasions?: { title?: string | null } | null;
};

export default function Dashboard() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadInvitations() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) return;
        const { data, error: queryError } = await supabase.from("invitations")
          .select("id,title,theme,slug,created_at,status,expires_at,occasions(title)")
          .eq("owner_id", user.id).order("created_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) setInvitations((data ?? []) as Invitation[]);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load invitations.");
      } finally { if (active) setLoading(false); }
    }
    void loadInvitations();
    return () => { active = false; };
  }, []);

  const publishedCount = invitations.filter((item) => item.status === "published").length;
  const draftCount = invitations.filter((item) => item.status === "draft").length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf8f5] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-5 w-24 rounded bg-[#e8e1da]" />
          <div className="mt-8 h-12 max-w-sm rounded bg-[#e8e1da]" />
          <div className="mt-3 h-4 max-w-md rounded bg-[#eee8e2]" />
          <div className="mt-10 grid gap-4 sm:grid-cols-3"><div className="h-24 rounded-2xl bg-white" /><div className="h-24 rounded-2xl bg-white" /><div className="h-24 rounded-2xl bg-white" /></div>
          <div className="mt-8 h-56 rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 pb-16 pt-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[#e8e1da] pb-5">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-[-0.08em] text-[#211827]">sznly</Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/dashboard/referrals" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#746b70] transition hover:bg-white hover:text-[#211827] sm:text-sm"><Gift size={15} /> <span className="hidden sm:inline">Referrals</span></Link>
            <Link href="/dashboard/billing" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#746b70] transition hover:bg-white hover:text-[#211827] sm:text-sm"><Sparkles size={15} /> <span className="hidden sm:inline">Plans</span></Link>
            <form action="/auth/signout" method="post"><button type="submit" className="rounded-full border border-[#e1d8d1] bg-white px-3 py-2 text-xs font-semibold text-[#746b70] transition hover:border-[#bda9a0] hover:text-[#211827] sm:px-4 sm:text-sm">Sign out</button></form>
          </div>
        </header>

        <section className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-[#211827] px-6 py-8 text-white sm:px-9 sm:py-10">
          <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-32 right-28 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d7b4a9]">Your celebration space</p>
              <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">Welcome to your dashboard.</h1>
              <p className="mt-3 text-sm leading-6 text-white/65">All your invitations, guest responses, and little details together in one place.</p>
            </div>
            <Link href="/create/occasion" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#f3e6dd] px-6 py-3 text-sm font-semibold text-[#211827] transition hover:-translate-y-0.5 hover:bg-white">
              <Plus size={17} /> Create invitation
            </Link>
          </div>
        </section>

        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><p className="font-semibold">We couldn’t load your invitations.</p><p className="mt-1">{error}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 font-semibold underline">Try again</button></div>}

        <section aria-label="Invitation overview" className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: "All invitations", value: invitations.length, icon: CalendarDays },
            { label: "Published", value: publishedCount, icon: Sparkles },
            { label: "Drafts", value: draftCount, icon: Gift },
          ].map((stat) => {
            const Icon = stat.icon;
            return <article key={stat.label} className="flex items-center justify-between rounded-2xl border border-[#e8e1da] bg-white p-5"><div><p className="text-xs font-medium text-[#8b8184]">{stat.label}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-[#392b3a]">{stat.value}</p></div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4ebe5] text-[#805d63]"><Icon size={19} /></span></article>;
          })}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">Your creations</p><h2 className="mt-2 font-serif text-3xl tracking-[-0.035em] text-[#211827]">Your invitations</h2></div>
            <span className="text-xs text-[#8b8184]">{invitations.length} total</span>
          </div>

          {invitations.length === 0 && !error ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#d9cbc1] bg-white/70 px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f4ebe5] text-[#805d63]"><CalendarDays size={23} /></span>
              <h3 className="mt-5 font-serif text-2xl text-[#392b3a]">Your first invitation starts here.</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#81777b]">Choose an occasion, find a theme you love, and create a page your guests will be excited to open.</p>
              <Link href="/create/occasion" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#211827] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#392b3a]">Create your first invitation <ArrowRight size={15} /></Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {invitations.map((invitation) => (
                <article key={invitation.id} className="rounded-2xl border border-[#e8e1da] bg-white p-5 transition hover:border-[#d3c2b8] hover:shadow-lg hover:shadow-[#211827]/[0.04] sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0"><p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#a16f68]">{invitation.occasions?.title || "Your occasion"}</p><h3 className="mt-2 truncate font-serif text-2xl tracking-[-0.03em] text-[#392b3a]">{invitation.title || "Untitled invitation"}</h3><p className="mt-2 text-xs text-[#8b8184]">{invitation.theme?.replace(/-/g, " ") || "Theme not selected"}</p></div>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-[0.65rem] font-semibold capitalize ${invitation.status === "published" ? "bg-[#edf3eb] text-[#526b4d]" : "bg-[#f4eee8] text-[#805d63]"}`}>{invitation.status}</span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#f0ebe6] pt-4">
                    {invitation.status === "published" && <Link href={`/invite/${invitation.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#f4ebe5] px-4 py-2 text-xs font-semibold text-[#694b56] transition hover:bg-[#eadbd2]">View invitation <ExternalLink size={13} /></Link>}
                    <Link href={`/create/editor?invitationId=${invitation.id}`} className="rounded-full border border-[#e1d8d1] px-4 py-2 text-xs font-semibold text-[#51464e] transition hover:border-[#bda9a0]">Edit</Link>
                    <Link href={`/dashboard/invitations/${invitation.id}/rsvps`} className="rounded-full border border-[#e1d8d1] px-4 py-2 text-xs font-semibold text-[#51464e] transition hover:border-[#bda9a0]">Guest responses</Link>
                    {invitation.expires_at && <span className="ml-auto text-[0.68rem] text-[#8b8184]">Expires {new Date(invitation.expires_at).toLocaleDateString()}</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
