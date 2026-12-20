"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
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

/**
 * Reusable, keyboard-operable 3D hardcover opening.
 * The invitation content remains available without requiring motion to finish.
 */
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
  const revealId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openBook = useCallback(() => {
    if (isOpen) return;
    setIsOpen(true);
    setHasOpened(true);
    onOpen?.();
  }, [isOpen, onOpen]);

  const closeBook = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) {
      if (hasOpened) coverRef.current?.focus({ preventScroll: true });
      return;
    }

    // Match the cover rotation and follow-up reveal choreography.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => revealRef.current?.focus({ preventScroll: true }),
      reducedMotion ? 0 : 1_300,
    );
    return () => window.clearTimeout(timer);
  }, [hasOpened, isOpen]);

  return (
    <section
      className={`sznly-book-stage ${className}`}
      aria-label="Interactive invitation opening"
    >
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
            aria-controls={revealId}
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
        id={revealId}
        className={`sznly-book-followup ${isOpen ? "is-visible" : ""}`}
        data-book-reveal
        ref={revealRef}
        tabIndex={-1}
        aria-hidden={!isOpen}
        aria-live="polite"
        role="group"
        aria-label="Invitation book contents"
      >
        <span className="sznly-book-followup-kicker">The pleasure of your company</span>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <span className="sznly-book-followup-divider" aria-hidden="true">✦</span>
      </div>

      {!isOpen && <p className="sznly-book-hint">A moment made to be opened</p>}
      {isOpen && (
        <button
          className="sznly-book-replay"
          type="button"
          onClick={closeBook}
          aria-label="Close the book and replay the opening"
        >
          Replay opening
        </button>
      )}
    </section>
  );
}
