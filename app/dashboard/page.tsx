"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type Invitation = {
  id: string;
  title: string | null;
  theme: string | null;
  slug: string;
  created_at: string;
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

        const { data, error: queryError } = await supabase
          .from("invitations")
          .select(`*, occasions (title, occasion_type)`)
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false });

        if (queryError) throw queryError;
        if (active) setInvitations((data ?? []) as Invitation[]);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load invitations.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInvitations();
    return () => { active = false; };
  }, []);

  if (loading) return <p className="p-8 text-taupe">Loading your invitations…</p>;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-plum">Dashboard</h1>
            <p className="text-taupe">Your invitations and rewards</p>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">Sign out</button>
          </form>
        </header>
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        {!error && invitations.length === 0 && <p className="py-12 text-center text-taupe">No invitations yet. <a href="/create" className="font-medium text-plum">Create your first invitation</a>.</p>}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {invitations.map((invitation) => (
            <article key={invitation.id} className="group min-h-[300px] rounded-lg border p-6 transition-colors hover:bg-white">
              <h2 className="mb-2 text-lg font-medium text-plum">{invitation.title || "Untitled"}</h2>
              <p className="mb-3 text-sm text-taupe">Theme: {invitation.theme || "Not selected"}</p>
              <p className="text-sm text-taupe">{invitation.occasions?.title || "Select an occasion"}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-taupe">{new Date(invitation.created_at).toLocaleDateString()}</span>
                <Button type="button" onClick={() => { window.location.href = `/invite/${invitation.slug}`; }}>View</Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
