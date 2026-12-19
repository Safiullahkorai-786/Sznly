# Logo & Brand Asset Specification

This document defines what agents may use and what design deliverables must exist. It does not claim that final vector artwork has already been approved.

## Logo concept
Create a memorable, ownable Sznly symbol: an abstract ribbon, folded invitation, or flowing “S” gesture suggesting a moment being unveiled. Pair it with a refined Sznly wordmark. Avoid generic wedding rings, obvious clip-art envelopes, stock icons, and overly ornate wedding-only imagery because Sznly serves many occasions.

## Required master files
Store approved assets under `public/brand/`:
- `sznly-logo-primary.svg` — horizontal symbol + wordmark.
- `sznly-logo-dark.svg` — for light backgrounds.
- `sznly-logo-light.svg` — for dark backgrounds.
- `sznly-wordmark.svg` — wordmark only.
- `sznly-symbol.svg` — symbol only.
- `sznly-symbol-monochrome.svg` — single-color.
- `sznly-app-icon.svg` and exported PNG sizes.
- `favicon.svg` plus favicon PNG/ICO exports as required.
- `social-avatar.png`, `social-cover.png`, `og-default.png`.
- `brand-preview.png` — approved reference sheet.
- `README.md` — asset names, intended use, source files, export sizes, and license/source notes.

## Variants and safe use
Create horizontal, stacked (if needed), symbol-only, light, dark, and monochrome variants. Maintain clear space of at least the symbol's key stroke width or a documented proportional unit. Never stretch, skew, rotate, add arbitrary gradients/shadows, alter letter spacing, or place low-contrast variants on unsuitable backgrounds. Define minimum digital sizes after visual testing.

## App icon and favicon
Use a simplified symbol with strong silhouette, centered optical balance, no tiny wordmark, no hairline detail. Test at 16, 32, 48, 180, 192, 512 px and common platform masks. Keep transparent and solid-background exports where useful.

## Color and type tokens
Use CSS custom properties and a single source of truth. Core colors: plum #211827, champagne #D9BCA7, ivory #F7F2EC, dusty rose #B98298, charcoal #29252B, muted taupe #8B817D. Display: Playfair Display; UI: DM Sans. Document font licensing and fallbacks.

## Iconography and illustration
Use one coherent icon family (Lucide is the baseline for interface icons). Do not mix unrelated icon styles. Occasion-specific illustration packs must be consistent within each theme and licensed or original. Cultural/religious symbols must be opt-in.

## Motion and sound identity
Platform motion should be subtle and purposeful. Invitation motion is theme-specific, with documented entrance, transition, reveal, hover/tap, and reduced-motion behavior. Sound is optional, user-controlled, and never autoplayed with sound.

## Brand voice
Warm, concise, welcoming, celebratory, inclusive. Avoid excessive slang, manipulative urgency, and assumptions about family structure, religion, or culture.

## Approval gate
The final logo, vector masters, app icon, social assets, exact font files, and usage rules require owner approval. Agents may prepare concepts but must not silently replace approved artwork.
