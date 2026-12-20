"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type DraftEvent = {
  id: string;
  title: string;
  starts_at: string;
  iana_timezone: string;
  venue: string | null;
  address: string | null;
  dress_code: string | null;
  description: string | null;
};

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

export default function CreateEditor() {
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [welcome, setWelcome] = useState("With joy in our hearts, we invite you to celebrate with us.");
  const [dressCode, setDressCode] = useState("");
  const [rsvpEnabled, setRsvpEnabled] = useState(true);
  const [eventTitle, setEventTitle] = useState("Wedding Ceremony");
  const [startsAt, setStartsAt] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [venue, setVenue] = useState("");
  const [address, setAddress] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventId, setEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDraft() {
      try {
        const id = new URLSearchParams(window.location.search).get("invitationId");
        if (!id) throw new Error("Your invitation draft is missing. Please choose an occasion and theme first.");
        const supabase = getSupabaseBrowserClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) throw new Error("Please sign in before editing an invitation.");
        const { data, error: queryError } = await supabase
          .from("invitations")
          .select("id, slug, title, validated_content")
          .eq("id", id).eq("owner_id", user.id).single();
        if (queryError) throw queryError;
        const { data: events, error: eventError } = await supabase
          .from("invitation_events")
          .select("id,title,starts_at,iana_timezone,venue,address,dress_code,description")
          .eq("invitation_id", id).order("sort_order").limit(1);
        if (eventError) throw eventError;
        if (!active) return;
        setInvitationId(data.id);
        setSlug(data.slug);
        setName(data.title);
        const content = data.validated_content as { partner_name?: string; welcome_message?: string; rsvp_enabled?: boolean };
        setPartner(content.partner_name ?? "");
        setWelcome(content.welcome_message ?? "With joy in our hearts, we invite you to celebrate with us.");
        setRsvpEnabled(content.rsvp_enabled ?? true);
        if (events?.[0]) {
          const event = events[0] as DraftEvent;
          setEventId(event.id);
          setEventTitle(event.title);
          setStartsAt(toLocalDateTime(event.starts_at));
          setTimezone(event.iana_timezone);
          setVenue(event.venue ?? "");
          setAddress(event.address ?? "");
          setDressCode(event.dress_code ?? "");
          setEventDescription(event.description ?? "");
        } else {
          setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load this invitation.");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void loadDraft();
    return () => { active = false; };
  }, []);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!invitationId || !name.trim() || !eventTitle.trim() || !startsAt || !timezone.trim()) {
      setError("Add an invitation title, event title, date and time, and time zone before publishing.");
      return;
    }
    const parsedDate = new Date(startsAt);
    if (Number.isNaN(parsedDate.getTime())) {
      setError("Please enter a valid event date and time.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please sign in before publishing an invitation.");
      const eventPayload = {
        title: eventTitle.trim(),
        starts_at: parsedDate.toISOString(),
        iana_timezone: timezone.trim(),
        venue: venue.trim() || null,
        address: address.trim() || null,
        dress_code: dressCode || null,
        description: eventDescription.trim() || null,
        sort_order: 0,
      };
      const eventQuery = eventId
        ? await supabase.from("invitation_events").update(eventPayload).eq("id", eventId).eq("invitation_id", invitationId)
        : await supabase.from("invitation_events").insert({ ...eventPayload, invitation_id: invitationId });
      if (eventQuery.error) throw eventQuery.error;
      const { data, error: updateError } = await supabase
        .from("invitations")
        .update({
          title: name.trim(),
          validated_content: {
            partner_name: partner.trim(),
            welcome_message: welcome.trim(),
            dress_code: dressCode,
            rsvp_enabled: rsvpEnabled,
          },
          status: "published",
        })
        .eq("id", invitationId).eq("owner_id", user.id).select("slug").single();
      if (updateError) throw updateError;
      if (!data?.slug) throw new Error("The invitation was not found.");
      window.location.href = `/invite/${data.slug}`;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to publish the invitation.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <p className="p-8 text-taupe">Loading your draft…</p>;

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a7b79]">Sznly · Invitation studio</p>
        <h1 className="mt-3 text-3xl font-semibold text-plum sm:text-4xl">Bring your celebration to life</h1>
        <p className="mt-2 text-sm text-taupe">Your event details become the heart of your guest invitation.</p>
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={handlePublish} className="mt-8 space-y-7">
          <section className="rounded-2xl border border-[#e8e1da] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-plum">The invitation</h2>
            <div className="mt-5 grid gap-5">
              <label className="text-sm font-medium text-plum">Invitation title
                <Input className="mt-2 w-full" value={name} maxLength={160} onChange={(e) => setName(e.target.value)} placeholder="Aisha & Hamza's Wedding" required />
              </label>
              <label className="text-sm font-medium text-plum">Partner / celebrant names
                <Input className="mt-2 w-full" value={partner} maxLength={120} onChange={(e) => setPartner(e.target.value)} placeholder="Aisha & Hamza" />
              </label>
              <label className="text-sm font-medium text-plum">Welcome message
                <textarea className="mt-2 min-h-24 w-full rounded-lg border border-[#e8e1da] p-3 text-sm" value={welcome} maxLength={1000} onChange={(e) => setWelcome(e.target.value)} />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e8e1da] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-plum">Event details</h2>
            <p className="mt-1 text-sm text-taupe">Add the main function. Multiple event functions will be available in a later editor iteration.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium text-plum sm:col-span-2">Event name
                <Input className="mt-2 w-full" value={eventTitle} maxLength={120} onChange={(e) => setEventTitle(e.target.value)} required />
              </label>
              <label className="text-sm font-medium text-plum">Date & time
                <Input className="mt-2 w-full" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
              </label>
              <label className="text-sm font-medium text-plum">IANA time zone
                <Input className="mt-2 w-full" value={timezone} maxLength={64} onChange={(e) => setTimezone(e.target.value)} placeholder="Asia/Karachi" required />
              </label>
              <label className="text-sm font-medium text-plum">Venue name
                <Input className="mt-2 w-full" value={venue} maxLength={160} onChange={(e) => setVenue(e.target.value)} placeholder="The Garden Marquee" />
              </label>
              <label className="text-sm font-medium text-plum">Dress code
                <select className="mt-2 h-10 w-full rounded-lg border border-[#e8e1da] bg-white px-3" value={dressCode} onChange={(e) => setDressCode(e.target.value)}>
                  <option value="">No dress code</option><option value="formal">Formal</option><option value="semi-formal">Semi-formal</option><option value="casual">Casual</option><option value="traditional">Traditional</option>
                </select>
              </label>
              <label className="text-sm font-medium text-plum sm:col-span-2">Venue address
                <Input className="mt-2 w-full" value={address} maxLength={500} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city, and directions" />
              </label>
              <label className="text-sm font-medium text-plum sm:col-span-2">A note for your guests
                <textarea className="mt-2 min-h-24 w-full rounded-lg border border-[#e8e1da] p-3 text-sm" value={eventDescription} maxLength={2000} onChange={(e) => setEventDescription(e.target.value)} placeholder="Parking, entrance, family notes…" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e8e1da] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-plum">Guest responses</h2>
            <label className="mt-4 flex items-start gap-3 text-sm text-taupe">
              <input type="checkbox" checked={rsvpEnabled} onChange={(e) => setRsvpEnabled(e.target.checked)} className="mt-1 size-4 accent-[#8b526b]" />
              <span><strong className="text-plum">Enable RSVP</strong><br />Let guests confirm attendance and leave a message.</span>
            </label>
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {slug && <a href={`/invite/${slug}`} target="_blank" rel="noreferrer" className="text-sm text-taupe underline">Open current invitation</a>}
            <button disabled={isSubmitting || !invitationId} type="submit" className="rounded-xl bg-plum px-7 py-3 font-medium text-white hover:bg-[#493548] disabled:opacity-60">
              {isSubmitting ? "Publishing…" : "Save details & publish"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
