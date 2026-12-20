"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GestureSurface } from "./gesture-surface";
import { ParticleLayer } from "./particle-layer";

export type WeddingBookExperienceProps = {
  title: string;
  partnerName?: string | null;
  welcomeMessage?: string | null;
  eventDate?: string | null;
  timeZone?: string | null;
  eventName?: string | null;
};

function formatWeddingDate(value: string, timeZone?: string | null) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timeZone || undefined,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  }
}

/** Wedding-specific book opening, name reveal and tactile save-the-date reveal. */
export function WeddingBookExperience({
  title,
  partnerName,
  welcomeMessage,
  eventDate,
  timeZone,
  eventName,
}: WeddingBookExperienceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [skipMotion, setSkipMotion] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [tasselProgress, setTasselProgress] = useState(0);
  const revealRef = useRef<HTMLDivElement>(null);
  const hasOpenedRef = useRef(false);
  const coverRef = useRef<HTMLButtonElement>(null);
  const dateActionRef = useRef<HTMLButtonElement>(null);
  const previousDateRevealedRef = useRef(dateRevealed);
  const dateText = eventDate ? formatWeddingDate(eventDate, timeZone) : null;
  const hasPartnerNames = Boolean(partnerName?.trim());
  const displayNames = partnerName?.trim() || title;

  const openBook = useCallback(() => { hasOpenedRef.current = true; setSkipMotion(false); setIsOpen(true); }, []);
  const skipBook = useCallback(() => { hasOpenedRef.current = true; setSkipMotion(true); setIsOpen(true); }, []);
  const revealDate = useCallback(() => { setDateRevealed(true); setTasselProgress(0); }, []);

  useEffect(() => {
    const changed = previousDateRevealedRef.current !== dateRevealed;
    previousDateRevealedRef.current = dateRevealed;
    if (changed && isOpen) dateActionRef.current?.focus({ preventScroll: true });
  }, [dateRevealed, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      if (hasOpenedRef.current) coverRef.current?.focus({ preventScroll: true });
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => revealRef.current?.focus({ preventScroll: true }),
      skipMotion || reducedMotion ? 0 : 1150,
    );
    return () => window.clearTimeout(timer);
  }, [isOpen, skipMotion]);

  return (
    <section className="sznly-wedding-opening" aria-label="Wedding invitation opening">
      <ParticleLayer kind="petals" density="medium" />
      <div className={`sznly-wedding-book-scene ${isOpen ? "is-open" : ""} ${skipMotion ? "is-skipped" : ""}`}>
        <div className="sznly-wedding-book">
          <div className="sznly-wedding-book-pages" aria-hidden="true">
            <span className="sznly-wedding-page-ornament">✧</span>
            <span className="sznly-wedding-page-kicker">A celebration of love</span>
            <span className="sznly-wedding-page-monogram">Together</span>
            <span className="sznly-wedding-page-rule" />
            <span className="sznly-wedding-page-note">A new chapter begins</span>
          </div>
          <button
            ref={coverRef}
            type="button"
            className="sznly-wedding-book-cover"
            onClick={openBook}
            disabled={isOpen}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Wedding invitation opened" : "Open the wedding invitation"}
          >
            <span className="sznly-wedding-cover-frame">
              <span className="sznly-wedding-cover-emblem" aria-hidden="true">S</span>
              <span className="sznly-wedding-cover-wordmark">sznly.</span>
              <span className="sznly-wedding-cover-rule" />
              <span className="sznly-wedding-cover-caption">You are invited</span>
              <span className="sznly-wedding-cover-prompt">Tap to open</span>
            </span>
          </button>
          <span className="sznly-wedding-book-spine" aria-hidden="true" />
        </div>
      </div>

      {!isOpen && (
        <div className="sznly-wedding-intro-actions">
          <p className="sznly-wedding-opening-hint">An invitation, wrapped in a little anticipation</p>
          <button type="button" className="sznly-wedding-skip" onClick={skipBook}>Skip the opening</button>
        </div>
      )}

      <div
        ref={revealRef}
        className={`sznly-wedding-name-reveal ${isOpen ? "is-visible" : ""} ${skipMotion ? "is-skipped" : ""}`}
        tabIndex={-1}
        aria-hidden={!isOpen}
        inert={!isOpen}
        aria-live="polite"
      >
        {hasPartnerNames && <p className="sznly-wedding-eyebrow">{title}</p>}
        <h1 className="sznly-wedding-names">{displayNames}</h1>
        <p className="sznly-wedding-welcome">
          {welcomeMessage?.trim() || "With joy in our hearts, we invite you to celebrate this special day with us."}
        </p>

        {dateText && (
          <div className={`sznly-wedding-date-card ${dateRevealed ? "is-revealed" : ""}`}>
            <p className="sznly-wedding-date-label">Save the date</p>
            <div className="sznly-wedding-date-hidden" aria-hidden={dateRevealed}>
              <span className="sznly-wedding-date-placeholder">A date awaits your touch</span>
            </div>
            <div className="sznly-wedding-date-value" aria-live="polite" aria-hidden={!dateRevealed}>
              {eventName && <span className="sznly-wedding-event-name">{eventName}</span>}
              <strong>{dateText}</strong>
            </div>
            {!dateRevealed && (
              <div className="sznly-wedding-tassel-row">
                <span className="sznly-wedding-tassel-line" aria-hidden="true" />
                <GestureSurface
                  axis="vertical"
                  threshold={38}
                  label="Pull down the golden tassel to reveal the wedding date"
                  onDragProgress={setTasselProgress}
                  onSwipe={(direction) => { if (direction === "down") revealDate(); }}
                >
                  <button
                    ref={dateActionRef}
                    type="button"
                    className="sznly-wedding-tassel"
                    style={{ transform: `translateY(${tasselProgress * 28}px)` }}
                    onClick={revealDate}
                    aria-label="Reveal the wedding date"
                  >
                    <span className="sznly-wedding-tassel-loop" aria-hidden="true" />
                    <span className="sznly-wedding-tassel-drop" aria-hidden="true" />
                    <span className="sznly-wedding-tassel-tip" aria-hidden="true" />
                  </button>
                </GestureSurface>
                <span className="sznly-wedding-tassel-instruction">Pull or tap the tassel</span>
              </div>
            )}
            {dateRevealed && (
              <button ref={dateActionRef} type="button" className="sznly-wedding-date-replay" onClick={() => setDateRevealed(false)}>
                Hide date
              </button>
            )}
          </div>
        )}
        <button type="button" className="sznly-wedding-replay" onClick={() => { setDateRevealed(false); setSkipMotion(false); setIsOpen(false); }}>
          Replay the invitation
        </button>
      </div>
    </section>
  );
}
