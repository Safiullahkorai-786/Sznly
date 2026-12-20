import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getInvitationTheme } from "@/lib/themeRegistry";
import { RsvpForm } from "@/components/invitations/rsvp-form";
import { WeddingBookExperience } from "@/components/invitations/experience/wedding-book-experience";
import { ScrollReveal } from "@/components/invitations/experience/scroll-reveal";

export const dynamic = "force-dynamic";

type InvitationEvent = {
  id: string; title: string; event_type: string | null; starts_at: string;
  iana_timezone: string; venue: string | null; address: string | null;
  dress_code: string | null; description: string | null; coordinates?: { lat: number; lng: number } | null;
};
type PublicMedia = {
  id: string; media_type: "photo" | "video" | "music"; mime_type: string;
  alt_text: string | null; storage_path: string; sort_order: number;
};
type PublicInvitation = {
  slug: string; title: string; theme: string; published_at: string; expires_at: string;
  occasion_title: string; occasion_type: string;
  content: { partner_name?: string; welcome_message?: string; dress_code?: string; rsvp_enabled?: boolean };
  events: InvitationEvent[]; media: PublicMedia[];
};

export default async function PublicInvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("published_invitation_pages").select("*").eq("slug", slug).maybeSingle();
  if (error || !data) notFound();

  const invitation = data as unknown as PublicInvitation;
  const theme = getInvitationTheme(invitation.theme);
  const style = {
    "--theme-primary": theme.tokens.primary, "--theme-accent": theme.tokens.accent,
    "--theme-background": theme.tokens.background, "--theme-foreground": theme.tokens.foreground,
  } as CSSProperties;

  const mediaWithUrls = await Promise.all((invitation.media ?? []).map(async (item) => {
    const { data: signed, error: signedError } = await supabase.storage.from("invitation-media").createSignedUrl(item.storage_path, 60 * 60);
    return signedError || !signed?.signedUrl ? null : { ...item, url: signed.signedUrl };
  }));
  const visibleMedia = mediaWithUrls.filter((item): item is NonNullable<typeof item> => item !== null);
  const isWedding = invitation.occasion_type.toLowerCase() === "wedding";
  const firstEvent = invitation.events[0] ?? null;

  return (
    <main style={style} className="min-h-screen bg-[var(--theme-background)] px-4 py-12 text-[var(--theme-foreground)] sm:py-16">
      <article className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-[var(--theme-accent)]/60 bg-white/75 shadow-xl shadow-black/5">
        <div className="h-2 w-full bg-[var(--theme-primary)]" />
        {isWedding ? (
          <WeddingBookExperience
            title={invitation.title}
            partnerName={invitation.content.partner_name}
            welcomeMessage={invitation.content.welcome_message}
            eventDate={firstEvent?.starts_at}
            timeZone={firstEvent?.iana_timezone}
            eventName={firstEvent?.title}
          />
        ) : (
          <header className="px-6 pb-10 pt-12 text-center sm:px-14 sm:pt-16">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--theme-primary)]">{invitation.occasion_title}</p>
            <div className="mx-auto my-7 h-px w-16 bg-[var(--theme-accent)]" />
            <p className="text-sm uppercase tracking-[0.2em] opacity-70">The pleasure of your company is requested</p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl" style={{ fontFamily: theme.typography.display }}>{invitation.title}</h1>
            {invitation.content.partner_name && <p className="mt-5 text-lg opacity-80">{invitation.content.partner_name}</p>}
            <p className="mx-auto mt-6 max-w-xl text-base leading-7 opacity-75">{invitation.content.welcome_message || "With joy in our hearts, we invite you to celebrate with us."}</p>
          </header>
        )}

        <ScrollReveal as="section" className="border-t border-[var(--theme-accent)]/50 px-6 py-9 sm:px-14">
          <h2 className="text-center text-2xl font-semibold" style={{ fontFamily: theme.typography.display }}>The celebration</h2>
          {invitation.events.length === 0 ? <p className="mt-5 text-center text-sm opacity-70">Event details will be shared soon.</p> : (
            <div className="mt-7 space-y-4">
              {invitation.events.map((event) => (
                <section key={event.id} className="rounded-2xl border border-[var(--theme-accent)]/50 bg-[var(--theme-background)]/80 p-5 text-center sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--theme-primary)]">{event.event_type || invitation.occasion_type}</p>
                  <h3 className="mt-2 text-xl font-semibold">{event.title}</h3>
                  <p className="mt-3 text-sm">{new Date(event.starts_at).toLocaleString("en", { dateStyle: "full", timeStyle: "short", timeZone: event.iana_timezone })}</p>
                  <p className="mt-1 text-xs opacity-60">{event.iana_timezone}</p>
                  {event.venue && <p className="mt-4 font-medium">{event.venue}</p>}
                  {event.address && <p className="mt-1 text-sm opacity-75">{event.address}</p>}
                  {event.dress_code && <p className="mt-3 text-xs uppercase tracking-wider">Dress code · {event.dress_code}</p>}
                  {event.description && <p className="mx-auto mt-4 max-w-xl text-sm leading-6 opacity-75">{event.description}</p>}
                  {event.coordinates && <a className="mt-4 inline-block text-sm font-medium text-[var(--theme-primary)] underline" href={`https://www.google.com/maps/search/?api=1&query=${event.coordinates.lat},${event.coordinates.lng}`} target="_blank" rel="noreferrer">View location</a>}
                </section>
              ))}
            </div>
          )}
        </ScrollReveal>

        {visibleMedia.length > 0 && (
          <ScrollReveal as="section" className="border-t border-[var(--theme-accent)]/50 px-6 py-8 sm:px-14">
            <h2 className="text-center text-xl font-semibold" style={{ fontFamily: theme.typography.display }}>A little more to remember</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {visibleMedia.map((item) => <figure key={item.id} className="overflow-hidden rounded-xl bg-[var(--theme-background)]">
                {item.media_type === "photo" && <img src={item.url} alt={item.alt_text || "A memory shared by the hosts"} loading="lazy" className="max-h-[28rem] w-full object-cover" />}
                {item.media_type === "video" && <video src={item.url} controls preload="metadata" className="w-full" aria-label={item.alt_text || "Invitation video"} />}
                {item.media_type === "music" && <div className="p-4"><p className="mb-2 text-sm font-medium">{item.alt_text || "A song for the celebration"}</p><audio src={item.url} controls preload="none" className="w-full" /></div>}
                {item.alt_text && item.media_type === "photo" && <figcaption className="p-3 text-center text-xs opacity-70">{item.alt_text}</figcaption>}
              </figure>)}
            </div>
          </ScrollReveal>
        )}

        {invitation.content.rsvp_enabled && (
          <ScrollReveal as="section" className="border-t border-[var(--theme-accent)]/50 bg-[var(--theme-background)]/70 px-6 py-9 sm:px-14">
            <h2 className="text-center text-2xl font-semibold" style={{ fontFamily: theme.typography.display }}>Kindly reply</h2>
            <p className="mt-2 text-center text-sm opacity-70">Please let the hosts know if you can join.</p>
            <div className="mx-auto max-w-lg"><RsvpForm slug={slug} /></div>
          </ScrollReveal>
        )}
        <footer className="border-t border-[var(--theme-accent)]/50 px-6 py-8 text-center"><p className="text-xs uppercase tracking-[0.24em] opacity-60">With love · Sznly</p></footer>
      </article>
      <p className="mt-6 text-center text-xs tracking-wide opacity-50">Made with Sznly</p>
    </main>
  );
}
