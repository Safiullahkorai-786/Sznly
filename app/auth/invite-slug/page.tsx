"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseClient } from "@/lib/supabaseClient";
import { getGuestData, isInvitationActive, getInvitationTheme } from "@/lib/themeRegistry";
import { LeafletMap } from "@/components/sections/leaflet-map";
import { ics } from "@/lib/icsGenerator";

function InvitePageContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") || "";
  const [invitation, setInvitation] = useState<any>(null);
  const [themeConfig, setThemeConfig] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInvitation() {
      if (!slug) {
        setError("Invalid invitation slug");
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const { data, error: queryError } = await supabaseClient
          .from("invitations")
          .select(`*, occasions (title, occasion_type), events (*), media (*)`)
          .eq("slug", slug)
          .single();
        if (queryError) throw queryError;
        if (!data) throw new Error("Invitation not found");
        if (!isInvitationActive(data)) throw new Error("This invitation has expired. The owner can reactivate it upon upgrade.");
        if (active) {
          setInvitation(data);
          setThemeConfig(getInvitationTheme(data.theme));
          setError(null);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Failed to load invitation");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void loadInvitation();
    return () => { active = false; };
  }, [slug]);

  if (isLoading) return <p className="p-8 text-taupe">Loading invitation…</p>;
  if (error) return <p role="alert" className="p-8 text-red-600">{error}</p>;
  if (!invitation || !themeConfig) return null;

  const guestData = getGuestData(invitation);
  return (
    <main className="min-h-screen bg-background text-foreground" data-reduced-motion={reducedMotion}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <a href="#main-content" className="sr-only focus:outline-2 focus:outline-offset-2">Skip to main content</a>
        <section id="main-content">
          <header className="mb-8">
            <h1 className="mb-2 text-4xl font-bold text-plum sm:text-5xl">{guestData.title}</h1>
            {guestData.occasions && <p className="text-taupe">{guestData.occasions}</p>}
          </header>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-medium text-plum">Opening</h2>
            <p className="text-taupe">{guestData.events?.[0]?.title || "Celebrating together"}</p>
          </section>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-medium text-plum">Countdown</h2>
            <p className="text-3xl font-bold text-plum">{guestData.expiresAt ? new Date(guestData.expiresAt).toLocaleDateString() : "Details coming soon"}</p>
          </section>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-medium text-plum">Events</h2>
            <div className="grid grid-cols-1 gap-4">
              {guestData.events?.map((event: any, index: number) => <article key={event.id ?? index} className="rounded-lg border p-4"><h3 className="font-medium text-plum">{event.title}</h3><p className="text-taupe">{event.starts_at ? new Date(event.starts_at).toLocaleDateString() : "Date TBD"}</p></article>)}
            </div>
          </section>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-medium text-plum">Gallery</h2>
            <div className="grid grid-cols-1 gap-4">
              {guestData.media?.filter((item: any) => item.type === "photo").map((item: any, index: number) => <div key={item.id ?? index} className="rounded-lg border p-4 text-sm text-taupe">{item.alt_text || "Invitation photo"}</div>)}
            </div>
          </section>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-medium text-plum">Venue</h2>
            {invitation.venue && <p className="mb-4 text-taupe">{invitation.venue}</p>}
            <LeafletMap coordinates={invitation.coordinates ?? null} address={invitation.address ?? invitation.venue ?? null} />
          </section>
          {guestData.rsvpEnabled && <section className="mb-12"><h2 className="mb-4 text-2xl font-medium text-plum">RSVP</h2><p className="text-taupe">Please let us know if you’ll be attending. <a href="/rsvp" className="text-plum underline">RSVP here</a></p></section>}
          <section className="mb-12 flex items-center gap-4">
            <h2 className="flex-1 text-2xl font-medium text-plum">Calendar</h2>
            <a href={ics(invitation)} download="invitation.ics" className="text-plum underline">Download .ics</a>
          </section>
        </section>
      </div>
    </main>
  );
}

export default function InvitePage() {
  return <Suspense fallback={<p className="p-8 text-taupe">Loading invitation…</p>}><InvitePageContent /></Suspense>;
}
