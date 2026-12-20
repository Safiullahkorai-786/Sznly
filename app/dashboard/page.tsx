"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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

  if (loading) return <p className="p-8 text-taupe">Loading your invitations…</p>;
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div><h1 className="text-3xl font-bold text-plum">Dashboard</h1><p className="text-taupe">Your invitations and guest responses</p></div>
          <nav className="flex flex-wrap gap-2"><a href="/dashboard/referrals" className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-plum">Referrals & rewards</a><a href="/dashboard/billing" className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-plum">Plans & billing</a></nav><form action="/auth/signout" method="post"><button type="submit" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">Sign out</button></form>
        </header>
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        {!error && invitations.length === 0 && <p className="py-12 text-center text-taupe">No invitations yet. <a href="/create" className="font-medium text-plum">Create your first invitation</a>.</p>}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {invitations.map((invitation) => (
            <article key={invitation.id} className="rounded-lg border bg-white p-6 transition-shadow hover:shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-medium text-plum">{invitation.title || "Untitled"}</h2>
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs capitalize text-gray-700">{invitation.status}</span>
              </div>
              <p className="mt-2 text-sm text-taupe">Theme: {invitation.theme || "Not selected"}</p>
              <p className="text-sm text-taupe">{invitation.occasions?.title || "Select an occasion"}</p>
              {invitation.expires_at && <p className="mt-2 text-xs text-taupe">Invitation expiry: {new Date(invitation.expires_at).toLocaleDateString()}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button type="button" onClick={() => { window.location.href = `/invite/${invitation.slug}`; }}>View</Button>
                <a href={`/create/editor?invitationId=${invitation.id}`} className="rounded-md border px-3 py-2 text-sm text-plum">Edit</a>
                <a href={`/dashboard/invitations/${invitation.id}/rsvps`} className="rounded-md border px-3 py-2 text-sm text-plum">RSVPs</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
