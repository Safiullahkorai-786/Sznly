"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode, type CSSProperties } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Flower2, Gift, GraduationCap, MapPin, MoonStar, Music2, Plane, PartyPopper, BookHeart, Snowflake } from "lucide-react";

export type ExperienceEvent = {
  id: string; title: string; event_type?: string | null; starts_at: string;
  iana_timezone?: string | null; venue?: string | null; address?: string | null;
  dress_code?: string | null; description?: string | null;
  coordinates?: { lat: number; lng: number } | null;
};
export type ExperienceMedia = { id: string; media_type: "photo" | "video" | "music"; url: string; alt_text?: string | null };
type Props = {
  mode?: "preview" | "published"; occasionType: string; occasionTitle?: string;
  themeId: string; title: string; partnerName?: string | null; welcomeMessage?: string | null;
  events: ExperienceEvent[]; media?: ExperienceMedia[]; rsvpEnabled?: boolean;
  rsvpSlot?: ReactNode; slug?: string;
};

const occasionCopy: Record<string, { kicker: string; tap: string; title: string; note: string }> = {
  wedding: { kicker: "A story worth opening", tap: "Open the invitation", title: "Together with their families", note: "A celebration of love" },
  birthday: { kicker: "A little more magic", tap: "Open your gift", title: "You're invited to celebrate", note: "Make a wish. Make a memory." },
  christmas: { kicker: "A season to remember", tap: "Unwrap the invitation", title: "The joy of the season", note: "Warm wishes and brighter moments" },
  halloween: { kicker: "A night of mystery", tap: "Enter if you dare", title: "You're invited… if you dare", note: "A night of delightful mischief" },
  farewell: { kicker: "The next chapter awaits", tap: "Open your boarding pass", title: "Come share one more memory", note: "Until the next adventure" },
  celebration: { kicker: "Gather for something good", tap: "Let the celebration begin", title: "You are warmly invited", note: "Good people. Good moments." },
  mehndi: { kicker: "A night of colour and music", tap: "Light the lantern", title: "Join us for the mehndi", note: "Henna, music and joy" },
  graduation: { kicker: "The next chapter begins", tap: "Toss the cap", title: "Celebrate this achievement", note: "Proud of everything achieved" },
};
const themeTokens: Record<string, { primary: string; accent: string; background: string; foreground: string; cover: string; coverInk: string }> = {
  "rosewater-romance": { primary: "#B98298", accent: "#D9BCA7", background: "#F7F2EC", foreground: "#211827", cover: "linear-gradient(145deg,#B98298,#63384F)", coverInk: "#FFF9F3" },
  "royal-burgundy": { primary: "#8B5A2B", accent: "#D4AF37", background: "#F7F2EC", foreground: "#211827", cover: "linear-gradient(145deg,#70223D,#241521)", coverInk: "#F8EACB" },
  "emerald-garden": { primary: "#2E7D32", accent: "#A5D6A7", background: "#F7F2EC", foreground: "#211827", cover: "linear-gradient(145deg,#2E7D32,#153B2B)", coverInk: "#F4F0DE" },
  "midnight-celestial": { primary: "#1B3A5C", accent: "#C8A9C8", background: "#F7F2EC", foreground: "#211827", cover: "linear-gradient(145deg,#254B73,#111C36)", coverInk: "#F1EAF7" },
  "mehndi-glow": { primary: "#D94A1E", accent: "#FFB74D", background: "#FFF8F0", foreground: "#211827", cover: "linear-gradient(145deg,#D94A1E,#702B20)", coverInk: "#FFF0C5" },
  "minimal-editorial": { primary: "#29252B", accent: "#8B817D", background: "#F7F2EC", foreground: "#211827", cover: "linear-gradient(145deg,#39333B,#17151A)", coverInk: "#F5EEE5" },
};
function fmt(value: string, zone?: string | null, options?: Intl.DateTimeFormatOptions) {
  const date = new Date(value); if (Number.isNaN(date.getTime())) return "";
  try { return new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric", ...options, timeZone: zone || undefined }).format(date); }
  catch { return new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric", ...options }).format(date); }
}
function calendarLink(event: ExperienceEvent, title: string) {
  const start = new Date(event.starts_at); if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 10800000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: title || event.title, dates: stamp(start) + "/" + stamp(end), location: [event.venue, event.address].filter(Boolean).join(", "), details: event.description || "An invitation made with Sznly." });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}

export function InvitationExperience(props: Props) {
  const { mode = "published", occasionType, occasionTitle, themeId, title, partnerName, welcomeMessage, events, media = [], rsvpEnabled = false, rsvpSlot, slug } = props;
  const occasion = occasionType.toLowerCase();
  const copy = occasionCopy[occasion] || occasionCopy.celebration;
  const palette = themeTokens[themeId] || themeTokens["rosewater-romance"];
  const [opened, setOpened] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [pull, setPull] = useState(0);
  const [seconds, setSeconds] = useState<number | null>(null);
  const drag = useRef<{ y: number; value: number } | null>(null);
  const experienceRef = useRef<HTMLDivElement>(null);
  const first = events[0];
  const people = partnerName?.trim() || title || "Your names";
  const dateText = first ? fmt(first.starts_at, first.iana_timezone) : "";
  const timeText = first ? fmt(first.starts_at, first.iana_timezone, { weekday: undefined, day: undefined, month: undefined, year: undefined, hour: "numeric", minute: "2-digit" }) : "";
  const memories = media.filter((item) => item.media_type !== "music");
  const music = media.filter((item) => item.media_type === "music");
  const place = events.find((event) => event.venue || event.address || event.coordinates);
  const mapUrl = place?.coordinates
    ? "https://www.google.com/maps/search/?api=1&query=" + place.coordinates.lat + "," + place.coordinates.lng
    : place ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([place.venue, place.address].filter(Boolean).join(" ")) : "";

  useEffect(() => {
    if (!first?.starts_at) return;
    const update = () => setSeconds(Math.max(0, Math.floor((new Date(first.starts_at).getTime() - Date.now()) / 1000)));
    update(); const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [first?.starts_at]);
  useEffect(() => {
    if (!opened) return;
    const host = experienceRef.current;
    if (!host) return;
    const nodes = Array.from(host.querySelectorAll<HTMLElement>(".sx-hero, .sx-section, .sx-music, .sx-footer"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("sx-reveal-in"));
      return;
    }
    nodes.forEach((node) => node.classList.add("sx-reveal-ready"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("sx-reveal-in");
          observer.unobserve(entry.target);
        }
      });
    }, { root: mode === "preview" ? host : null, threshold: 0.12 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [opened, mode, events.length, media.length]);

  const countdown = useMemo(() => {
    if (seconds === null || seconds <= 0) return null;
    return [[Math.floor(seconds / 86400), "DAYS"], [Math.floor((seconds % 86400) / 3600), "HRS"], [Math.floor((seconds % 3600) / 60), "MIN"], [seconds % 60, "SEC"]] as const;
  }, [seconds]);
  const pullStart = (event: PointerEvent<HTMLButtonElement>) => {
    if (dateRevealed) return;
    drag.current = { y: event.clientY, value: pull };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pullMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag.current && !dateRevealed) setPull(Math.max(0, Math.min(100, drag.current.value + (event.clientY - drag.current.y) * 1.8)));
  };
  const pullEnd = () => { if (!drag.current) return; if (pull > 32) { setDateRevealed(true); setPull(100); } else setPull(0); drag.current = null; };
  const replayOpening = () => {
    setDateRevealed(false);
    setPull(0);
    setOpened(false);
    const host = experienceRef.current;
    if (host && mode === "preview") host.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    else if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const icon = occasion === "birthday" ? <Gift size={68} strokeWidth={1.15} /> :
    occasion === "christmas" ? <Snowflake size={70} strokeWidth={1.1} /> :
    occasion === "halloween" ? <MoonStar size={70} strokeWidth={1.1} /> :
    occasion === "farewell" ? <Plane size={70} strokeWidth={1.1} /> :
    occasion === "celebration" ? <PartyPopper size={70} strokeWidth={1.1} /> :
    occasion === "mehndi" ? <Flower2 size={70} strokeWidth={1.1} /> :
    occasion === "graduation" ? <GraduationCap size={70} strokeWidth={1.1} /> : <BookHeart size={70} strokeWidth={1.1} />;
  const style = {
    "--sx-primary": palette.primary, "--sx-accent": palette.accent,
    "--sx-background": palette.background, "--sx-foreground": palette.foreground, "--theme-primary": palette.primary, "--theme-accent": palette.accent,
    "--sx-cover": palette.cover, "--sx-cover-ink": palette.coverInk,
  } as CSSProperties;

  return (
    <div ref={experienceRef} className={"sznly-experience " + (mode === "preview" ? "is-preview" : "is-published")} data-occasion={occasion} data-theme={themeId} style={style}>
      <div className="sx-ambient" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <section className={"sx-opening " + (opened ? "is-open" : "")} aria-label="Invitation opening">
        <div className={"sx-object sx-object-" + occasion}>
          <div className="sx-object-pages"><span>✦</span><small>{occasionTitle || copy.kicker}</small><strong>{people}</strong><i>✧</i></div>
          <button type="button" className="sx-object-cover" onClick={() => setOpened(true)} aria-label={copy.tap} aria-expanded={opened}>
            <span className="sx-object-art">{icon}</span><span className="sx-object-wordmark">sznly.</span>
            <span className="sx-object-rule" /><strong>{title || occasionTitle || "An invitation"}</strong><small>{copy.tap}</small>
          </button>
          {occasion === "birthday" && <span className="sx-object-ribbon" aria-hidden="true" />}
          {occasion === "christmas" && <span className="sx-object-bow" aria-hidden="true">✦</span>}
          {occasion === "farewell" && <span className="sx-ticket-stamp" aria-hidden="true">SZNLY<br />✈</span>}
        </div>
        <p className="sx-opening-kicker">{copy.kicker}</p>
        <button type="button" className="sx-open-prompt" onClick={() => setOpened(true)}><span>✧</span>{copy.tap}<span>✧</span></button>
      </section>

      <div className={"sx-content " + (opened ? "is-visible" : "")} aria-hidden={!opened}>
        <header className="sx-hero">
          <p className="sx-eyebrow">{occasionTitle || copy.title}</p>
          <div className="sx-monogram">{people.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join(" · ") || "S"}</div>
          <p className="sx-kicker">{copy.title}</p><h1 aria-label={people}>{Array.from(people).map((character, index) => <span key={index} style={{ transitionDelay: (index * 34) + "ms" }}>{character === " " ? "\u00a0" : character}</span>)}</h1>
          <p className="sx-welcome">{copy.note}</p><span className="sx-flourish">✦　❧　✦</span>
        </header>

        {first && <section className="sx-section sx-save-date">
          <p className="sx-eyebrow">SAVE THE DATE</p>
          <h2>{occasion === "birthday" ? "A day to make a wish" : occasion === "christmas" ? "A little festive magic" : occasion === "halloween" ? "The night is calling" : occasion === "farewell" ? "Before the next chapter" : "A date to remember"}</h2>
          <div className={"sx-date-scroll " + (dateRevealed ? "revealed" : "")} style={{ height: (12 + pull * 2.05) + "px" }}>
            <div className="sx-date-paper"><small>{fmt(first.starts_at, first.iana_timezone, { weekday: "long" }).split(",")[0]}</small><strong>{new Date(first.starts_at).toLocaleDateString("en", { day: "numeric", timeZone: first.iana_timezone || undefined })}</strong><em>{new Date(first.starts_at).toLocaleDateString("en", { month: "long", year: "numeric", timeZone: first.iana_timezone || undefined })}</em><span>{timeText}{first.venue ? " · " + first.venue : ""}</span></div>
          </div>
          <div className="sx-scroll-rod" />
          <button type="button" className="sx-pull" onClick={() => { setDateRevealed(true); setPull(100); }} onPointerDown={pullStart} onPointerMove={pullMove} onPointerUp={pullEnd} onPointerCancel={() => { drag.current = null; setPull(0); }} aria-label={dateRevealed ? "Date revealed" : "Pull to reveal the date"} disabled={dateRevealed}>
            <span className="sx-pull-cord" /><span className="sx-pull-token">{occasion === "birthday" ? "🎈" : occasion === "christmas" ? "🔔" : occasion === "halloween" ? "🕷" : occasion === "farewell" ? "✈" : occasion === "celebration" ? "🎉" : occasion === "mehndi" ? "🪔" : occasion === "graduation" ? "🎓" : "✿"}</span>
          </button>
          <p className="sx-pull-hint">{dateRevealed ? dateText : "Pull the keepsake to reveal your date"}</p>
          {dateRevealed && <><p className="sx-date-full">{dateText} · {timeText}</p>{countdown && <div className="sx-countdown">{countdown.map(([value, label]) => <span key={label}><strong>{value}</strong><small>{label}</small></span>)}</div>}<a className="sx-outline-link" href={calendarLink(first, title)} target="_blank" rel="noreferrer"><CalendarDays size={15} /> Add to calendar</a></>}
        </section>}

        {events.length > 0 && <section className="sx-section">
          <p className="sx-eyebrow">{occasion === "birthday" ? "THE PARTY PLAN" : occasion === "christmas" ? "THE FESTIVE PLAN" : occasion === "halloween" ? "TONIGHT'S SCHEDULE" : occasion === "farewell" ? "THE SEND-OFF" : "THE CELEBRATION"}</p>
          <h2>{occasion === "birthday" ? "A little party, a lot of joy" : occasion === "christmas" ? "Moments by the fire" : occasion === "halloween" ? "A delightfully spooky schedule" : occasion === "farewell" ? "One more day together" : "The moments ahead"}</h2>
          <div className="sx-event-rail" aria-label="Swipe through event details">{events.map((event, index) => <article className="sx-event-card" key={event.id}>
            <div className="sx-event-art"><span>{["✦", "❧", "✧", "❀"][index % 4]}</span><small>{event.event_type || occasionTitle || "THE OCCASION"}</small></div>
            <div className="sx-event-copy"><p>{fmt(event.starts_at, event.iana_timezone, { weekday: "short", day: "numeric", month: "short" })}</p><h3>{event.title}</h3><span>{fmt(event.starts_at, event.iana_timezone, { weekday: undefined, day: undefined, month: undefined, year: undefined, hour: "numeric", minute: "2-digit" })}</span>
              {event.venue && <strong><MapPin size={13} /> {event.venue}</strong>}{event.dress_code && <em>Dress · {event.dress_code}</em>}{event.description && <small>{event.description}</small>}
            </div>
          </article>)}</div>
          <p className="sx-swipe-hint"><ChevronLeft size={13} /> Swipe to explore <ChevronRight size={13} /></p>
        </section>}

        {memories.length > 0 && <section className="sx-section sx-memories"><p className="sx-eyebrow">A LITTLE MORE TO REMEMBER</p><h2>Moments & memories</h2>
          <div className="sx-memory-grid">{memories.map((item) => <figure key={item.id}>{item.media_type === "photo" ? <img src={item.url} alt={item.alt_text || "A memory shared by the hosts"} loading="lazy" /> : <video src={item.url} controls preload="metadata" aria-label={item.alt_text || "Invitation video"} />}{item.alt_text && <figcaption>{item.alt_text}</figcaption>}</figure>)}</div>
        </section>}

        {(welcomeMessage || events.some((event) => event.dress_code)) && <section className="sx-section sx-note">
          <p className="sx-eyebrow">{occasion === "halloween" ? "A FRIENDLY WARNING" : occasion === "farewell" ? "BEFORE YOU GO" : "A NOTE FROM THE HOSTS"}</p>
          <h2>{occasion === "birthday" ? "A note before the candles" : occasion === "christmas" ? "A warm welcome" : occasion === "halloween" ? "Beware… in the best way" : "You are invited"}</h2>
          {welcomeMessage && <p>{welcomeMessage}</p>}
          {events.some((event) => event.dress_code) && <div className="sx-dress-code"><span>THE DRESS CODE</span><strong>{Array.from(new Set(events.map((event) => event.dress_code).filter(Boolean))).join(" · ")}</strong></div>}
        </section>}

        {place && mapUrl && <section className="sx-section sx-location"><p className="sx-eyebrow">{occasion === "christmas" ? "WHERE THE MAGIC HAPPENS" : "FIND YOUR WAY"}</p><h2>{place.venue || "The gathering place"}</h2>{place.address && <p>{place.address}</p>}<a className="sx-outline-link" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={15} /> Get directions</a></section>}

        {music.length > 0 && <section className="sx-music"><span><Music2 size={16} /> A song for the moment</span>{music.map((item) => <audio key={item.id} src={item.url} controls preload="none" aria-label={item.alt_text || "Invitation music"} />)}<small>Music plays only when you choose to press play.</small></section>}
        {rsvpEnabled && <section className="sx-section sx-rsvp"><p className="sx-eyebrow">KINDLY REPLY</p><h2>Will you be joining us?</h2>{rsvpSlot || <div className="sx-rsvp-preview"><span>Your name</span><span>Joyfully accepts　·　Regretfully declines</span><span>Number of guests</span><small>Guest RSVP form preview · Active when published</small></div>}</section>}
        <footer className="sx-footer"><span>✦</span><p>{copy.note}</p><button type="button" className="sx-replay" onClick={replayOpening}>Replay the opening</button><small>MADE WITH LOVE · <b>sznly.</b></small>{slug && <span className="sx-footer-slug">INVITATION · {slug}</span>}</footer>
      </div>
      <div className="sx-experience-end" aria-hidden="true">Made with sznly.</div>
    </div>
  );
}
