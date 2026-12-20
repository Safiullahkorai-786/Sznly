"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ParticleLayer } from "./particle-layer";

export type BookOpeningProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  instruction?: string;
  onOpen?: () => void;
  className?: string;
  showParticles?: boolean;
};

/** Reusable physical invitation-book opening with keyboard focus management. */
export function BookOpening({
  eyebrow = "A little something special",
  title = "A new chapter begins",
  subtitle = "An invitation to celebrate",
  instruction = "Tap to open",
  onOpen,
  className = "",
  showParticles = true,
}: BookOpeningProps) {
  const revealRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openBook = useCallback(() => {
    if (isOpen) return;
    setIsOpen(true);
    if (!hasOpened) {
      setHasOpened(true);
      onOpen?.();
    }
  }, [hasOpened, isOpen, onOpen]);

  useEffect(() => {
    if (!isOpen) {
      if (hasOpened) coverRef.current?.focus({ preventScroll: true });
      return;
    }
    const timer = window.setTimeout(
      () => revealRef.current?.focus({ preventScroll: true }),
      950,
    );
    return () => window.clearTimeout(timer);
  }, [hasOpened, isOpen]);

  return (
    <section className={`sznly-book-stage ${className}`} aria-label="Interactive invitation opening">
      {showParticles && <ParticleLayer kind="petals" density="light" />}
      <div className={`sznly-book-scene ${isOpen ? "is-open" : ""}`}>
        <div className="sznly-book" data-open={isOpen}>
          <div className="sznly-book-pages" aria-hidden="true">
            <div className="sznly-book-page sznly-book-page-back" />
            <div className="sznly-book-page sznly-book-page-front">
              <span className="sznly-book-page-rule" />
              <span className="sznly-book-page-kicker">{eyebrow}</span>
              <span className="sznly-book-page-title">{title}</span>
              <span className="sznly-book-page-subtitle">{subtitle}</span>
              <span className="sznly-book-page-flourish">✧</span>
            </div>
          </div>
          <button
            ref={coverRef}
            type="button"
            className="sznly-book-cover"
            onClick={openBook}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Invitation book opened" : "Open the invitation book"}
            disabled={isOpen}
          >
            <span className="sznly-book-cover-inner">
              <span className="sznly-book-cover-emblem" aria-hidden="true">S</span>
              <span className="sznly-book-cover-wordmark">sznly.</span>
              <span className="sznly-book-cover-caption">{instruction}</span>
            </span>
          </button>
          <div className="sznly-book-spine" aria-hidden="true" />
        </div>
      </div>
      <div
        className={`sznly-book-followup ${isOpen ? "is-visible" : ""}`}
        data-book-reveal
        ref={revealRef}
        tabIndex={-1}
      >
        <span className="sznly-book-followup-kicker">The pleasure of your company</span>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <span className="sznly-book-followup-divider" aria-hidden="true">✦</span>
      </div>
      {!isOpen && <p className="sznly-book-hint">A moment made to be opened</p>}
      {isOpen && (
        <button className="sznly-book-replay" type="button" onClick={() => setIsOpen(false)}>
          Close book
        </button>
      )}
    </section>
  );
}
