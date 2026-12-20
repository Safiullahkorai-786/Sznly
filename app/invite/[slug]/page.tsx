import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type InvitationEvent = {
  id: string;
  title: string;
  event_type: string | null;
  starts_at: string;
  iana_timezone: string;
  venue: string | null;
  address: string | null;
  dress_code: string | null;
  description: string | null;
};

type PublicInvitation = {
  slug: string;
  title: string;
  theme: string;
  published_at: string;
  expires_at: string;
  occasion_title: string;
  occasion_type: string;
  content: { partner_name?: string; dress_code?: string; rsvp_enabled?: boolean };
  events: InvitationEvent[];
  media: { id: string; media_type: string; alt_text: string | null }[];
};

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("published_invitation_pages")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) notFound();

  const invitation = data as unknown as PublicInvitation;

  return (
    <main className="min-h-screen bg-[#fbf8f5] px-4 py-12 text-[#34252e]">
      <article className="mx-auto max-w-3xl rounded-2xl border border-[#e9ded8] bg-white px-6 py-12 shadow-sm sm:px-12">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#9a7b79]">{invitation.occasion_title}</p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">{invitation.title}</h1>
          {invitation.content.partner_name && (
            <p className="mt-4 text-lg text-[#806d70]">{invitation.content.partner_name}</p>
          )}
        </header>

        <section className="mt-12 border-t border-[#eee5e0] pt-8">
          <h2 className="text-xl font-medium">You are invited</h2>
          {invitation.events.length === 0 ? (
            <p className="mt-3 text-sm text-[#806d70]">Event details will be shared soon.</p>
          ) : (
            <div className="mt-5 space-y-5">
              {invitation.events.map((event) => (
                <section key={event.id} className="rounded-xl bg-[#fbf8f5] p-5">
                  <h3 className="font-medium">{event.title}</h3>
                  <p className="mt-1 text-sm text-[#806d70]">
                    {new Date(event.starts_at).toLocaleString("en", {
                      dateStyle: "long",
                      timeStyle: "short",
                      timeZone: event.iana_timezone,
                    })}
                  </p>
                  {event.venue && <p className="mt-2 text-sm">{event.venue}</p>}
                  {event.address && <p className="text-sm text-[#806d70]">{event.address}</p>}
                  {event.dress_code && <p className="mt-2 text-sm">Dress code: {event.dress_code}</p>}
                  {event.description && <p className="mt-2 text-sm text-[#806d70]">{event.description}</p>}
                </section>
              ))}
            </div>
          )}
        </section>

        {invitation.media.length > 0 && (
          <section className="mt-10 border-t border-[#eee5e0] pt-8">
            <h2 className="text-xl font-medium">Gallery</h2>
            <p className="mt-2 text-sm text-[#806d70]">
              {invitation.media.length} media item{invitation.media.length === 1 ? "" : "s"} added.
            </p>
          </section>
        )}

        {invitation.content.rsvp_enabled && (
          <section className="mt-10 rounded-xl bg-[#f8f1ed] p-5 text-center">
            <h2 className="font-medium">RSVP</h2>
            <p className="mt-2 text-sm text-[#806d70]">
              RSVP collection is being prepared. Please contact the host directly for now.
            </p>
          </section>
        )}
      </article>
      <p className="mt-6 text-center text-xs tracking-wide text-[#9a7b79]">Made with Sznly</p>
    </main>
  );
}
