"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ArrowLeft, ArrowRight, BookHeart, CalendarDays, Check, ChevronRight, Copy,
  Crown, Gift, ImagePlus, MapPin, MoonStar, Music2, PartyPopper, Plane,
  Plus, Save, Sparkles, Snowflake, Trash2, Upload, WandSparkles
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";
import { InvitationMediaManager } from "@/components/invitations/media-manager";

type OccasionId = "wedding" | "birthday" | "christmas" | "halloween" | "farewell" | "celebration";
type EventDraft = {
  id: string;
  title: string;
  startsAt: string;
  timeZone: string;
  venue: string;
  address: string;
  dressCode: string;
  description: string;
  sortOrder: number;
};
type InvitationCard = {
  id: string; title: string; theme: string; slug: string; status: string;
  created_at: string; expires_at: string | null; occasion_id: string;
  occasions?: { title?: string; occasion_type?: string } | null;
};
type ThemeOption = { id: string; name: string; description: string; palette: string; mood: string };

const occasionOptions: { id: OccasionId; name: string; description: string; Icon: typeof BookHeart; accent: string }[] = [
  { id: "wedding", name: "Wedding", description: "A story worth opening", Icon: BookHeart, accent: "rose" },
  { id: "birthday", name: "Birthday", description: "A little more magic", Icon: Gift, accent: "peach" },
  { id: "christmas", name: "Christmas", description: "A season to remember", Icon: Snowflake, accent: "pine" },
  { id: "halloween", name: "Halloween", description: "A night of mystery", Icon: MoonStar, accent: "violet" },
  { id: "farewell", name: "Farewell", description: "The next chapter awaits", Icon: Plane, accent: "amber" },
  { id: "celebration", name: "Celebration", description: "Gather for something good", Icon: PartyPopper, accent: "plum" },
];

const themeOptions: ThemeOption[] = [
  { id: "rosewater-romance", name: "Rosewater Romance", description: "Soft florals · champagne", palette: "rose", mood: "Romantic" },
  { id: "royal-burgundy", name: "Royal Burgundy", description: "Deep wine · antique gold", palette: "burgundy", mood: "Regal" },
  { id: "emerald-garden", name: "Emerald Garden", description: "Botanical green · ivory", palette: "emerald", mood: "Botanical" },
  { id: "midnight-celestial", name: "Midnight Celestial", description: "Ink blue · silver light", palette: "midnight", mood: "Ethereal" },
  { id: "mehndi-glow", name: "Mehndi Glow", description: "Marigold · festive color", palette: "mehndi", mood: "Festive" },
  { id: "minimal-editorial", name: "Minimal Editorial", description: "Warm paper · quiet type", palette: "minimal", mood: "Modern" },
];

const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const newEvent = (sortOrder: number): EventDraft => ({
  id: crypto.randomUUID(), title: "", startsAt: "", timeZone: localTimeZone(),
  venue: "", address: "", dressCode: "", description: "", sortOrder,
});
function zonedParts(date: Date, zone: string) {
  return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date).map((part) => [part.type, part.value]));
}
const localInputValue = (value: string, zone: string) => {
  const parts = zonedParts(new Date(value), zone);
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute;
};
const utcValue = (value: string, zone: string) => {
  if (!value) throw new Error("Choose a date and time for this function.");
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = zonedParts(new Date(guess), zone);
    const represented = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute));
    const delta = target - represented;
    guess += delta;
    if (!delta) break;
  }
  const iso = new Date(guess).toISOString();
  if (localInputValue(iso, zone) !== value) throw new Error("That local time is invalid in the selected time zone.");
  return iso;
};
const humanDate = (value: string, zone: string) => {
  if (!value) return "Your date will appear here";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Choose a valid date";
  try {
    return new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: zone }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  }
};
const explainError = (error: unknown) => {
  const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
  if (/relation .* does not exist|schema cache|could not find the table/i.test(message)) {
    return "The Studio is connected to Supabase, but the Sznly database tables have not been initialized in this project yet. Your changes have not been saved. The reviewed database setup must be applied before publishing can work.";
  }
  if (/row-level security|permission denied|not allowed/i.test(message)) {
    return "Supabase blocked this action under the current account permissions. Please confirm you are signed in with the invitation owner account.";
  }
  return message;
};

export default function SznlyStudioPage() {
  const [view, setView] = useState<"home" | "create" | "dashboard">("home");
  const [demoMode, setDemoMode] = useState(false);
  const [homeBookOpen, setHomeBookOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState("");
  const [invitations, setInvitations] = useState<InvitationCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [occasionId, setOccasionId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [savedStatus, setSavedStatus] = useState("draft");
  const [occasion, setOccasion] = useState<OccasionId>("wedding");
  const [theme, setTheme] = useState("rosewater-romance");
  const [title, setTitle] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [welcome, setWelcome] = useState("With joy in our hearts, we invite you to celebrate this special moment with us.");
  const [rsvpEnabled, setRsvpEnabled] = useState(true);
  const [events, setEvents] = useState<EventDraft[]>([newEvent(0)]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [tasselOffset, setTasselOffset] = useState(0);
  const dragStart = useRef<number | null>(null);
  const [shareUrl, setShareUrl] = useState("");

  const selectedOccasion = useMemo(() => occasionOptions.find((item) => item.id === occasion) ?? occasionOptions[0], [occasion]);
  const selectedTheme = useMemo(() => themeOptions.find((item) => item.id === theme) ?? themeOptions[0], [theme]);
  const firstEvent = events[0];
  const previewName = partnerName.trim() || title.trim() || "Your names";
  const formattedDate = humanDate(firstEvent?.startsAt || "", firstEvent?.timeZone || localTimeZone());

  const refreshInvitations = useCallback(async (ownerId: string) => {
    const supabase = getSupabaseBrowserClient();
    const { data, error: queryError } = await supabase
      .from("invitations")
      .select("id,title,theme,slug,status,created_at,expires_at,occasion_id,occasions(title,occasion_type)")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });
    if (queryError) throw queryError;
    setInvitations((data ?? []) as InvitationCard[]);
  }, []);

  const loadInvitation = useCallback(async (id: string, ownerId: string) => {
    const supabase = getSupabaseBrowserClient();
    const [{ data: invitation, error: invitationError }, { data: rows, error: eventsError }] = await Promise.all([
      supabase.from("invitations")
        .select("id,owner_id,occasion_id,title,theme,slug,status,validated_content,occasions(title,occasion_type)")
        .eq("id", id).eq("owner_id", ownerId).single(),
      supabase.from("invitation_events")
        .select("id,title,starts_at,iana_timezone,venue,address,dress_code,description,sort_order")
        .eq("invitation_id", id).order("sort_order", { ascending: true }),
    ]);
    if (invitationError) throw invitationError;
    if (eventsError) throw eventsError;
    const linkedOccasion = Array.isArray(invitation.occasions) ? invitation.occasions[0] : invitation.occasions;
    const content = (invitation.validated_content ?? {}) as Record<string, unknown>;
    setInvitationId(invitation.id);
    setOccasionId(invitation.occasion_id);
    setSlug(invitation.slug);
    setSavedStatus(invitation.status);
    setTitle(invitation.title ?? "");
    setTheme(themeOptions.some((item) => item.id === invitation.theme) ? invitation.theme : "minimal-editorial");
    setOccasion(occasionOptions.some((item) => item.id === linkedOccasion?.occasion_type) ? linkedOccasion.occasion_type : "celebration");
    setPartnerName(typeof content.partner_name === "string" ? content.partner_name : "");
    setWelcome(typeof content.welcome_message === "string" ? content.welcome_message : "");
    setRsvpEnabled(content.rsvp_enabled !== false);
    setEvents((rows ?? []).map((item) => ({
      id: item.id, title: item.title, startsAt: localInputValue(item.starts_at, item.iana_timezone || localTimeZone()),
      timeZone: item.iana_timezone || localTimeZone(), venue: item.venue ?? "",
      address: item.address ?? "", dressCode: item.dress_code ?? "",
      description: item.description ?? "", sortOrder: item.sort_order,
    })).concat(rows?.length ? [] : [newEvent(0)]));
    setShareUrl(invitation.status === "published" ? window.location.origin + "/invite/" + invitation.slug : "");
    setPreviewOpen(false);
    setDateRevealed(false);
    setView("create");
    setStep(0);
    setError("");
    setNotice("Invitation loaded. Your edits will be saved to your Sznly account.");
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("demo") === "1") {
          if (!active) return;
          setDemoMode(true);
          setUserEmail("Preview mode");
          setInvitations([{
            id: "demo-wedding", title: "The wedding of Avery & Jordan", theme: "rosewater-romance",
            slug: "sample-wedding", status: "published", created_at: new Date().toISOString(),
            expires_at: null, occasion_id: "demo-occasion",
            occasions: { title: "Wedding", occasion_type: "wedding" },
          }]);
          setView(params.get("view") === "create" ? "create" : params.get("view") === "dashboard" ? "dashboard" : "home");
          setLoading(false);
          return;
        }
        const supabase = getSupabaseBrowserClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) {
          window.location.href = "/login?next=%2Fcreate%2Fstudio";
          return;
        }
        if (!active) return;
        setUserId(user.id);
        setUserEmail(user.email ?? "");
        if (params.get("view") === "dashboard") setView("dashboard");
        else if (params.get("view") === "create") setView("create");
        else setView("home");
        await refreshInvitations(user.id);
        const editId = params.get("invitationId");
        if (editId) await loadInvitation(editId, user.id);
      } catch (cause) {
        if (active) setError(explainError(cause));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [loadInvitation, refreshInvitations]);

  useEffect(() => {
    setPreviewOpen(false);
    setDateRevealed(false);
    setTasselOffset(0);
  }, [occasion, theme]);

  const startNew = () => {
    setInvitationId(null); setOccasionId(null); setSlug(""); setSavedStatus("draft");
    setOccasion("wedding"); setTheme("rosewater-romance"); setTitle(""); setPartnerName("");
    setWelcome("With joy in our hearts, we invite you to celebrate this special moment with us.");
    setRsvpEnabled(true); setEvents([newEvent(0)]); setShareUrl(""); setStep(0);
    setPreviewOpen(false); setDateRevealed(false); setError(""); setNotice("");
    setView("create");
  };

  const patchEvent = (index: number, patch: Partial<EventDraft>) => {
    setEvents((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  };

  const saveInvitation = async (publish: boolean) => {
    setError(""); setNotice("");
    if (demoMode) {
      setNotice("Preview mode only — changes are not saved. Sign in on your Sznly site to create a real invitation.");
      return;
    }
    if (!userId) { setError("Please sign in before saving your invitation."); return; }
    if (!title.trim()) { setStep(1); setError("Add an invitation title before saving."); return; }
    const completedEvents = events.filter((item) => item.title.trim() && item.startsAt);
    if (publish && (!completedEvents.length || completedEvents.length !== events.length)) {
      setStep(2); setError("Complete the name and date for every function before publishing."); return;
    }
    if (publish && !partnerName.trim() && !title.trim()) {
      setStep(1); setError("Add the host or celebrant name before publishing."); return;
    }
    setSaving(true);
    let newOccasionId: string | null = null;
    let newInvitationId: string | null = null;
    try {
      const supabase = getSupabaseBrowserClient();
      const content = {
        partner_name: partnerName.trim(),
        welcome_message: welcome.trim(),
        rsvp_enabled: rsvpEnabled,
      };
      let activeOccasionId = occasionId;
      let activeInvitationId = invitationId;
      let activeSlug = slug;

      if (!activeInvitationId) {
        const { data: occasionRow, error: occasionError } = await supabase.from("occasions")
          .insert({ owner_id: userId, title: title.trim(), occasion_type: occasion, status: "draft" })
          .select("id").single();
        if (occasionError) throw occasionError;
        activeOccasionId = occasionRow.id;
        newOccasionId = occasionRow.id;

        const { data: invitationRow, error: createError } = await supabase.from("invitations")
          .insert({
            owner_id: userId, occasion_id: activeOccasionId, theme, title: title.trim(),
            validated_content: content, status: "draft",
          })
          .select("id,slug").single();
        if (createError) throw createError;
        activeInvitationId = invitationRow.id;
        activeSlug = invitationRow.slug;
        newInvitationId = invitationRow.id;
      } else {
        if (activeOccasionId) {
          const { error: occasionUpdateError } = await supabase.from("occasions")
            .update({ title: title.trim(), occasion_type: occasion })
            .eq("id", activeOccasionId).eq("owner_id", userId);
          if (occasionUpdateError) throw occasionUpdateError;
        }
      }

      if (!activeInvitationId) throw new Error("Unable to create the invitation record.");
      const existingQuery = await supabase.from("invitation_events")
        .select("id").eq("invitation_id", activeInvitationId);
      if (existingQuery.error) throw existingQuery.error;
      const eventRows = completedEvents.map((item) => ({
        id: item.id, invitation_id: activeInvitationId, title: item.title.trim(),
        starts_at: utcValue(item.startsAt, item.timeZone.trim() || localTimeZone()), iana_timezone: item.timeZone.trim() || localTimeZone(),
        venue: item.venue.trim() || null, address: item.address.trim() || null,
        dress_code: item.dressCode.trim() || null, description: item.description.trim() || null,
        sort_order: item.sortOrder,
      }));
      const keepIds = new Set(eventRows.map((item) => item.id));
      const removedIds = (existingQuery.data ?? []).map((item) => item.id).filter((id) => !keepIds.has(id));
      if (removedIds.length) {
        const { error: deleteError } = await supabase.from("invitation_events")
          .delete().eq("invitation_id", activeInvitationId).in("id", removedIds);
        if (deleteError) throw deleteError;
      }
      if (eventRows.length) {
        const { error: eventError } = await supabase.from("invitation_events")
          .upsert(eventRows, { onConflict: "id" });
        if (eventError) throw eventError;
      }

      const targetStatus = publish || savedStatus === "published" ? "published" : "draft";
      const { data: updated, error: updateError } = await supabase.from("invitations")
        .update({ title: title.trim(), theme, validated_content: content, status: targetStatus })
        .eq("id", activeInvitationId).eq("owner_id", userId)
        .select("slug,status,expires_at").single();
      if (updateError) throw updateError;

      setInvitationId(activeInvitationId);
      setOccasionId(activeOccasionId);
      setSlug(updated.slug || activeSlug);
      setSavedStatus(updated.status);
      if (updated.status === "published") {
        const url = window.location.origin + "/invite/" + updated.slug;
        setShareUrl(url);
        setNotice(publish ? "Your invitation is published and ready to share." : "Your published invitation has been updated.");
      } else {
        setNotice("Draft saved to your Sznly account.");
      }
      await refreshInvitations(userId);
    } catch (cause) {
      if (newInvitationId) {
        const supabase = getSupabaseBrowserClient();
        await supabase.from("invitations").delete().eq("id", newInvitationId).eq("owner_id", userId);
      }
      if (newOccasionId) {
        const supabase = getSupabaseBrowserClient();
        await supabase.from("occasions").delete().eq("id", newOccasionId).eq("owner_id", userId);
      }
      setError(explainError(cause));
    } finally {
      setSaving(false);
    }
  };

  const copyShareLink = async () => {
    if (!shareUrl) return;
    try { await navigator.clipboard.writeText(shareUrl); setNotice("Invitation link copied."); }
    catch { setNotice("Copy this link: " + shareUrl); }
  };

  const goStep = (next: number) => {
    setError("");
    setStep(Math.max(0, Math.min(3, next)));
  };

  const openExisting = async (item: InvitationCard) => {
    if (demoMode) {
      setInvitationId(null); setOccasionId(null); setSlug(""); setSavedStatus("draft");
      setTitle(item.title); setTheme(item.theme); setOccasion("wedding");
      setPartnerName("Avery & Jordan");
      setWelcome("With our families, we would be delighted to have you with us as we begin this new chapter together.");
      setEvents([{ ...newEvent(0), title: "Wedding Ceremony", startsAt: "2027-05-15T17:00", timeZone: "Asia/Karachi", venue: "The Grand Garden Hall", address: "12 Rosewood Lane, Springfield", dressCode: "Ivory & gold" }]);
      setView("create"); setStep(0); setPreviewOpen(false); setDateRevealed(false);
      setNotice("Sample invitation loaded. Preview mode does not save changes.");
      return;
    }
    if (!userId) return;
    setLoading(true);
    try { await loadInvitation(item.id, userId); }
    catch (cause) { setError(explainError(cause)); }
    finally { setLoading(false); }
  };

  const previewDate = (() => { if (!firstEvent?.startsAt) return ""; try { return humanDate(utcValue(firstEvent.startsAt, firstEvent.timeZone), firstEvent.timeZone); } catch { return "Check the date and time zone"; } })();
  const CoverIcon = selectedOccasion.Icon;

  if (loading) {
    return <main className="studio-shell"><div className="studio-loading"><span className="studio-spinner" /><p>Preparing your studio…</p></div></main>;
  }

  return (
    <main className="studio-shell">
      <header className="studio-topbar">
        <Link href="/" className="studio-brand" aria-label="Sznly home">
          <Image src="/brand/sznly-logo.png" alt="" width={42} height={42} priority className="studio-brand-mark" />
          <span>sznly<span className="studio-brand-dot">.</span></span>
        </Link>
        <nav className="studio-main-nav" aria-label="Studio navigation">
          <button type="button" className={view === "home" ? "is-current" : ""} onClick={() => { setView("home"); setError(""); }}>Home</button>
          <button type="button" className={view === "dashboard" ? "is-current" : ""} onClick={() => { setView("dashboard"); setError(""); }}>My invitations</button>
          <button type="button" className={view === "create" ? "is-current" : ""} onClick={startNew}>Create</button>
        </nav>
        <div className="studio-account">
          <span className="studio-account-avatar">{(userEmail[0] || "S").toUpperCase()}</span>
          <span className="studio-account-email">{demoMode ? "Preview mode" : userEmail || "Your account"}</span>
          {!demoMode && <form action="/auth/signout" method="post"><button type="submit" aria-label="Sign out" className="studio-signout">Sign out</button></form>}
        </div>
      </header>

      {view === "home" ? (
        <section className="studio-home">
          {demoMode && <p className="studio-alert studio-alert-success" role="status">Public preview mode · explore the Studio and animations. No account data is loaded or saved.</p>}
          {error && <p className="studio-alert studio-alert-error" role="alert">{error}</p>}
          <div className="studio-home-hero">
            <div className="studio-home-copy">
              <p className="studio-overline">THE ART OF INVITING</p>
              <h1>Make every moment an <em>occasion.</em></h1>
              <p>Build an invitation that feels like the beginning of the celebration. Choose a moment, add your details, and share one beautiful link.</p>
              <div className="studio-home-actions">
                <button type="button" className="studio-primary-button" onClick={startNew}><Sparkles size={16} /> Create an invitation <ArrowRight size={16} /></button>
                <button type="button" className="studio-home-secondary" onClick={() => setHomeBookOpen((value) => !value)}>{homeBookOpen ? "Close example" : "See an example"} <ChevronRight size={15} /></button>
              </div>
              <div className="studio-home-proof"><span><Check size={13} /> Live preview</span><span><Check size={13} /> Made for mobile</span><span><Check size={13} /> One shareable link</span></div>
            </div>
            <div className="studio-home-art">
              <span className="studio-home-orbit studio-home-orbit-one" /><span className="studio-home-orbit studio-home-orbit-two" />
              <button type="button" className={"studio-home-book " + (homeBookOpen ? "is-open" : "")} onClick={() => setHomeBookOpen((value) => !value)} aria-expanded={homeBookOpen} aria-label="Open sample Sznly invitation">
                <span className="studio-home-book-pages"><Sparkles size={25} /><small>A NEW CHAPTER</small><strong>Made to<br />be remembered</strong><i>✦</i></span>
                <span className="studio-home-book-cover"><span className="studio-home-book-emblem"><BookHeart size={28} /></span><strong>sznly.</strong><small>AN INVITATION TO REMEMBER</small><i>Tap to open</i></span>
              </button>
              <span className="studio-home-art-caption">A little anticipation. A lovely reveal.</span>
            </div>
          </div>
          <div className="studio-home-section-heading">
            <div><p className="studio-overline">BEGIN WITH THE MOMENT</p><h2>What are we celebrating?</h2><p>Every occasion has its own personality and opening experience.</p></div>
            <button type="button" onClick={startNew}>Explore all designs <ArrowRight size={15} /></button>
          </div>
          <div className="studio-home-occasion-grid">
            {occasionOptions.map((item) => { const Icon = item.Icon; return <button type="button" key={item.id} onClick={() => { startNew(); setOccasion(item.id); }} className={"studio-home-occasion studio-home-" + item.accent}><span><Icon size={23} strokeWidth={1.45} /></span><strong>{item.name}</strong><small>{item.description}</small><i><ArrowRight size={15} /></i></button>; })}
          </div>
          <div className="studio-home-bottom">
            <div><p className="studio-overline">THREE SIMPLE STEPS</p><h2>From a little idea<br />to a lovely invitation.</h2></div>
            <div className="studio-home-how">
              <article><span>01</span><strong>Choose</strong><p>Start with your occasion and find a theme that feels right.</p></article>
              <article><span>02</span><strong>Personalise</strong><p>Add names, dates, venues, programme, photos, and music.</p></article>
              <article><span>03</span><strong>Share</strong><p>Publish your invitation and send one link to everyone.</p></article>
            </div>
          </div>
        </section>
      ) : view === "dashboard" ? (
        <section className="studio-dashboard">
          <div className="studio-page-heading">
            <div><p className="studio-overline">YOUR CREATIVE SPACE</p><h1>Your invitations, <em>beautifully</em> in one place.</h1><p className="studio-subtitle">Pick up where you left off, or start something worth sharing.</p></div>
            <button type="button" className="studio-primary-button" onClick={startNew}><Plus size={17} /> Create invitation</button>
          </div>
          <div className="studio-stats">
            <article><span>All invitations</span><strong>{invitations.length}</strong><small>Created in your studio</small></article>
            <article><span>Published</span><strong>{invitations.filter((item) => item.status === "published").length}</strong><small>Ready for guests</small></article>
            <article><span>Drafts</span><strong>{invitations.filter((item) => item.status === "draft").length}</strong><small>Still taking shape</small></article>
          </div>
          <div className="studio-section-heading"><div><p className="studio-overline">YOUR COLLECTION</p><h2>Recent invitations</h2></div><span>{invitations.length} total</span></div>
          {error && <p className="studio-alert studio-alert-error" role="alert">{error}</p>}
          {invitations.length ? (
            <div className="studio-invitation-grid">
              {invitations.map((item) => {
                const linked = Array.isArray(item.occasions) ? item.occasions[0] : item.occasions;
                const themeItem = themeOptions.find((option) => option.id === item.theme) ?? themeOptions[0];
                const occasionItem = occasionOptions.find((option) => option.id === linked?.occasion_type) ?? occasionOptions[0];
                const Icon = occasionItem.Icon;
                return <article className="studio-invitation-card" key={item.id}>
                  <div className={"studio-card-art theme-" + themeItem.palette}>
                    <span className="studio-card-art-label">{occasionItem.name}</span><Icon size={36} strokeWidth={1.25} />
                    <span className="studio-card-art-title">{item.title}</span>
                    <span className="studio-card-art-brand">sznly.</span>
                  </div>
                  <div className="studio-card-body">
                    <div className="studio-card-title-row"><h3>{item.title}</h3><span className={"studio-status " + (item.status === "published" ? "published" : "draft")}>{item.status}</span></div>
                    <p>{themeItem.name} · Updated {new Date(item.created_at).toLocaleDateString()}</p>
                    {item.expires_at && <small>Invitation expiry · {new Date(item.expires_at).toLocaleDateString()}</small>}
                    <div className="studio-card-actions">
                      <button type="button" onClick={() => void openExisting(item)}><WandSparkles size={15} /> Edit</button>
                      {item.status === "published" && <a href={"/invite/" + item.slug} target="_blank" rel="noreferrer">View <ArrowRight size={14} /></a>}
                    </div>
                  </div>
                </article>;
              })}
            </div>
          ) : (
            <div className="studio-empty-state"><div><BookHeart size={32} strokeWidth={1.2} /></div><h3>Your first invitation starts here.</h3><p>Choose an occasion, find its mood, and watch your invitation come together as you create.</p><button type="button" className="studio-primary-button" onClick={startNew}><Plus size={17} /> Create your first invitation</button></div>
          )}
        </section>
      ) : (
        <section className="studio-workspace">
          <div className="studio-workspace-heading">
            <div><p className="studio-overline">THE SZNLY STUDIO</p><h1>Make something <em>memorable.</em></h1><p>Every detail, in its place. Your invitation takes shape as you do.</p></div>
            <div className="studio-save-state">{savedStatus === "published" ? <><span className="studio-live-dot" /> Published invitation</> : <><span className="studio-draft-dot" /> {invitationId ? "Draft in progress" : "New invitation"}</>}</div>
          </div>

          <div className="studio-stepper" aria-label="Invitation creation steps">
            {["Occasion & theme", "The details", "The schedule", "Media & publish"].map((label, index) => (
              <button key={label} type="button" onClick={() => goStep(index)} className={step === index ? "active" : step > index ? "complete" : ""} aria-current={step === index ? "step" : undefined}>
                <span>{step > index ? <Check size={14} /> : "0" + (index + 1)}</span><b>{label}</b>
              </button>
            ))}
          </div>

          <div className="studio-editor-grid">
            <div className="studio-editor-column">
              {demoMode && <p className="studio-alert studio-alert-success" role="status">Preview mode · explore every step and animation. Saving and publishing are disabled.</p>}
              {error && <p className="studio-alert studio-alert-error" role="alert">{error}</p>}
              {notice && <p className="studio-alert studio-alert-success" role="status">{notice}</p>}

              {step === 0 && (
                <>
                  <section className="studio-panel">
                    <div className="studio-panel-heading"><span>01</span><div><p className="studio-overline">START WITH THE MOMENT</p><h2>What are we celebrating?</h2><p>Choose an occasion. It shapes the opening experience and the little details around it.</p></div></div>
                    <div className="studio-occasion-grid">
                      {occasionOptions.map((item) => {
                        const Icon = item.Icon;
                        return <button key={item.id} type="button" aria-pressed={occasion === item.id} onClick={() => setOccasion(item.id)} className={"studio-occasion-card " + (occasion === item.id ? "selected" : "")}>
                          <span className={"studio-occasion-icon " + item.accent}><Icon size={22} strokeWidth={1.5} /></span>
                          <strong>{item.name}</strong><small>{item.description}</small>
                          {occasion === item.id && <span className="studio-selected-check"><Check size={12} /></span>}
                        </button>;
                      })}
                    </div>
                  </section>
                  <section className="studio-panel">
                    <div className="studio-panel-heading"><span>02</span><div><p className="studio-overline">SET THE ATMOSPHERE</p><h2>Choose your design.</h2><p>Six distinct visual directions. You can change this at any time.</p></div></div>
                    <div className="studio-theme-grid">
                      {themeOptions.map((item) => <button key={item.id} type="button" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)} className={"studio-theme-card theme-" + item.palette + (theme === item.id ? " selected" : "")}>
                        <span className="studio-theme-swatch"><i /><i /><i /><i /></span>
                        <span className="studio-theme-copy"><small>{item.mood}</small><strong>{item.name}</strong><em>{item.description}</em></span>
                        {theme === item.id && <span className="studio-theme-check"><Check size={13} /></span>}
                      </button>)}
                    </div>
                  </section>
                </>
              )}

              {step === 1 && (
                <section className="studio-panel">
                  <div className="studio-panel-heading"><span>03</span><div><p className="studio-overline">THE PEOPLE & THE STORY</p><h2>Make it yours.</h2><p>These are the words your guests will remember. Keep it warm, personal, and unmistakably you.</p></div></div>
                  <div className="studio-field-grid">
                    <label className="studio-field full"><span>Invitation heading <b>Required</b></span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="e.g. The wedding of, Ava's 30th birthday" /><small>This appears as the invitation's small heading.</small></label>
                    <label className="studio-field full"><span>Names of the hosts / celebrants</span><input value={partnerName} onChange={(event) => setPartnerName(event.target.value)} maxLength={120} placeholder="e.g. Ava & Noah" /><small>These names take center stage in the opening reveal.</small></label>
                    <label className="studio-field full"><span>A note to your guests</span><textarea value={welcome} onChange={(event) => setWelcome(event.target.value)} maxLength={1000} rows={4} placeholder="Write a few words from the heart…" /><small>{welcome.length}/1000 characters</small></label>
                  </div>
                  <div className="studio-toggle-row"><div><strong>Guest RSVP</strong><p>Let guests confirm whether they can attend.</p></div><button type="button" role="switch" aria-label="Enable guest RSVP" aria-checked={rsvpEnabled} onClick={() => setRsvpEnabled((value) => !value)} className={"studio-switch " + (rsvpEnabled ? "on" : "")}><span /></button></div>
                </section>
              )}

              {step === 2 && (
                <section className="studio-panel">
                  <div className="studio-panel-heading"><span>04</span><div><p className="studio-overline">THE DAY, BEAUTIFULLY PLANNED</p><h2>Build your schedule.</h2><p>Add each function in the order your guests should experience it. You can include one event or a whole weekend.</p></div></div>
                  <div className="studio-event-list">
                    {events.map((item, index) => (
                      <article className="studio-event-card" key={item.id}>
                        <div className="studio-event-card-heading"><span className="studio-event-number">{String(index + 1).padStart(2, "0")}</span><div><strong>{item.title || "New function"}</strong><small>Event details</small></div><button type="button" disabled={events.length === 1} onClick={() => setEvents((current) => current.filter((_, i) => i !== index))} aria-label={"Remove function " + (index + 1)}><Trash2 size={16} /></button></div>
                        <div className="studio-field-grid">
                          <label className="studio-field full"><span>Function name <b>Required to publish</b></span><input value={item.title} maxLength={120} onChange={(event) => patchEvent(index, { title: event.target.value })} placeholder="Mehndi, Ceremony, Reception…" /></label>
                          <label className="studio-field"><span>Date & time <b>Required to publish</b></span><input type="datetime-local" value={item.startsAt} onChange={(event) => patchEvent(index, { startsAt: event.target.value })} /></label>
                          <label className="studio-field"><span>Time zone</span><input value={item.timeZone} onChange={(event) => patchEvent(index, { timeZone: event.target.value })} maxLength={64} /></label>
                          <label className="studio-field"><span>Venue</span><input value={item.venue} onChange={(event) => patchEvent(index, { venue: event.target.value })} maxLength={160} placeholder="The Garden Hall" /></label>
                          <label className="studio-field"><span>Dress code</span><select value={item.dressCode} onChange={(event) => patchEvent(index, { dressCode: event.target.value })}><option value="">No dress code</option><option value="Formal">Formal</option><option value="Semi-formal">Semi-formal</option><option value="Traditional">Traditional</option><option value="Festive">Festive</option><option value="Casual">Casual</option></select></label>
                          <label className="studio-field full"><span>Venue address</span><input value={item.address} onChange={(event) => patchEvent(index, { address: event.target.value })} maxLength={500} placeholder="Street, city, and anything guests need to know" /></label>
                          <label className="studio-field full"><span>Extra note</span><textarea value={item.description} onChange={(event) => patchEvent(index, { description: event.target.value })} maxLength={2000} rows={2} placeholder="Parking, arrival guidance, or a personal note…" /></label>
                        </div>
                      </article>
                    ))}
                  </div>
                  <button type="button" className="studio-add-event" onClick={() => setEvents((current) => [...current, newEvent(Math.max(-1, ...current.map((item) => item.sortOrder)) + 1)])}><Plus size={16} /> Add another function</button>
                  <p className="studio-helper-line"><CalendarDays size={14} /> Event times are saved with the selected IANA time zone, so guests see the correct local time.</p>
                </section>
              )}

              {step === 3 && (
                <>
                  <section className="studio-panel">
                    <div className="studio-panel-heading"><span>05</span><div><p className="studio-overline">THE FINISHING TOUCHES</p><h2>Bring your memories along.</h2><p>Upload photos, video, or a licensed audio track. Empty sections stay out of the guest experience.</p></div></div>
                    {invitationId ? <InvitationMediaManager invitationId={invitationId} /> : (
                      <div className="studio-upload-placeholder"><ImagePlus size={25} /><strong>Save your draft to add media</strong><p>Once your invitation has an ID, your private media library will be available here.</p><button type="button" onClick={() => void saveInvitation(false)} disabled={saving}><Save size={15} /> Save draft first</button></div>
                    )}
                  </section>
                  <section className="studio-panel studio-publish-panel">
                    <div className="studio-panel-heading"><span>06</span><div><p className="studio-overline">READY WHEN YOU ARE</p><h2>Make it official.</h2><p>Save a private draft to return later, or publish when the details are ready for your guests.</p></div></div>
                    <div className="studio-publish-checklist">
                      <p><Check size={15} /> Occasion and theme selected</p>
                      <p className={title.trim() ? "ready" : ""}>{title.trim() ? <Check size={15} /> : <span />} Invitation heading added</p>
                      <p className={partnerName.trim() ? "ready" : ""}>{partnerName.trim() ? <Check size={15} /> : <span />} Host / celebrant names added</p>
                      <p className={events.some((item) => item.title.trim() && item.startsAt) ? "ready" : ""}>{events.some((item) => item.title.trim() && item.startsAt) ? <Check size={15} /> : <span />} At least one event scheduled</p>
                    </div>
                    <div className="studio-publish-actions">
                      <button type="button" className="studio-secondary-button" onClick={() => void saveInvitation(false)} disabled={saving || demoMode}><Save size={16} /> {saving ? "Saving…" : "Save draft"}</button>
                      <button type="button" className="studio-primary-button" onClick={() => void saveInvitation(true)} disabled={saving || demoMode}><Sparkles size={16} /> {saving ? "Publishing…" : savedStatus === "published" ? "Update invitation" : "Publish invitation"} <ArrowRight size={16} /></button>
                    </div>
                    {shareUrl && <div className="studio-share-box"><div><span className="studio-live-dot" /> Your invitation is live</div><p>{shareUrl}</p><div><button type="button" onClick={() => void copyShareLink()}><Copy size={14} /> Copy link</button><a href={shareUrl} target="_blank" rel="noreferrer">Open invitation <ArrowRight size={14} /></a></div></div>}
                    <p className="studio-publish-footnote">Publishing starts the invitation's 30-day free publication window. Editing an already-published invitation does not reset its expiry.</p>
                  </section>
                </>
              )}

              <div className="studio-step-actions">
                <button type="button" className="studio-back-button" onClick={() => step === 0 ? setView("dashboard") : goStep(step - 1)}><ArrowLeft size={16} /> {step === 0 ? "My invitations" : "Back"}</button>
                {step < 3 ? <button type="button" className="studio-primary-button" onClick={() => goStep(step + 1)}>Continue <ArrowRight size={16} /></button> : <span className="studio-step-finish"><Check size={15} /> You're nearly there</span>}
              </div>
            </div>

            <aside className="studio-preview-column">
              <div className="studio-preview-heading"><div><span className="studio-live-dot" /> LIVE PREVIEW</div><button type="button" onClick={() => { setPreviewOpen(false); setDateRevealed(false); }} title="Replay invitation opening"><WandSparkles size={15} /> Replay</button></div>
              <div className="studio-phone" data-theme={selectedTheme.palette} data-occasion={occasion}>
                <div className={"studio-phone-screen " + (previewOpen ? "is-open" : "")}>
                  <div className="studio-phone-status"><span>9:41</span><span>● ● ●</span></div>
                  <div className="studio-preview-particles" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
                  <div className="studio-preview-cover-wrap">
                    <button type="button" className="studio-preview-cover" onClick={() => setPreviewOpen(true)} aria-label="Open live invitation preview" aria-expanded={previewOpen}>
                      <span className="studio-cover-frame">
                        <span className="studio-cover-emblem"><CoverIcon size={34} strokeWidth={1.2} /></span>
                        <span className="studio-cover-brand">sznly.</span>
                        <span className="studio-cover-rule" />
                        <span className="studio-cover-title">{title || selectedOccasion.name + " invitation"}</span>
                        <span className="studio-cover-prompt">Tap to open</span>
                      </span>
                    </button>
                    <span className="studio-preview-page" aria-hidden="true"><Sparkles size={22} /></span>
                  </div>
                  <div className="studio-preview-reveal">
                    <span className="studio-preview-eyebrow">{title || "YOU ARE INVITED"}</span>
                    <h2>{previewName}</h2>
                    <p>{welcome || "Your personal invitation message will appear here."}</p>
                    {firstEvent?.startsAt && <div className="studio-preview-date"><small>SAVE THE DATE</small><strong>{dateRevealed ? previewDate : "A date awaits your touch"}</strong>{!dateRevealed && <button type="button" onClick={() => setDateRevealed(true)} onPointerDown={(event: PointerEvent<HTMLButtonElement>) => { dragStart.current = event.clientY; }} onPointerMove={(event: PointerEvent<HTMLButtonElement>) => { if (dragStart.current !== null) setTasselOffset(Math.max(0, Math.min(34, event.clientY - dragStart.current))); }} onPointerUp={(event: PointerEvent<HTMLButtonElement>) => { if (dragStart.current !== null && event.clientY - dragStart.current > 12) setDateRevealed(true); dragStart.current = null; setTasselOffset(0); }} onPointerCancel={() => { dragStart.current = null; setTasselOffset(0); }} style={{ transform: "translateY(" + tasselOffset + "px)" }} className="studio-preview-tassel" aria-label="Pull or tap to reveal the date"><i /><i /><i /></button>}</div>}
                    {firstEvent?.venue && <div className="studio-preview-venue"><MapPin size={13} /><span>{firstEvent.venue}</span></div>}
                    <span className="studio-preview-footer">MADE WITH LOVE · SZNLY</span>
                  </div>
                  {!previewOpen && <button type="button" className="studio-preview-open-hint" onClick={() => setPreviewOpen(true)}>Tap the cover to preview <ChevronRight size={13} /></button>}
                </div>
              </div>
              <div className="studio-preview-caption"><span><Sparkles size={14} /> Updates as you type</span><span>Guest view · Mobile</span></div>
              <div className="studio-preview-note"><strong>Design note</strong><p>This preview updates from your editor fields and demonstrates the opening interaction. Your published page is generated from the saved invitation, event details, and uploaded media; the full occasion-specific guest choreography is a separate renderer upgrade.</p></div>
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}
