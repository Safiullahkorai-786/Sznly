# Design System

## Principles
Platform UI: clean, restrained, accessible. Public invitation: immersive, emotional, occasion-specific. Mobile-first. Motion supports storytelling. Customization is curated before advanced controls.

## Tokens
Define CSS variables for brand plum #211827, champagne #D9BCA7, ivory #F7F2EC, dusty rose #B98298, charcoal #29252B, taupe #8B817D, plus semantic background/surface/text/border/primary/accent/success/warning/danger/focus/overlay tokens. Support theme modes where required.

## Typography
Playfair Display for display; DM Sans for UI/body. Define responsive display, heading, body, caption, label and button styles. Ensure readable line lengths.

## Components
Shared accessible buttons, fields, dialogs, menus, tabs, toasts, upload states and navigation. Every control needs real behavior and appropriate loading/disabled/success/error states. No inert UI.

## Layout
Consistent spacing scale, responsive containers, no horizontal overflow, comfortable touch targets, semantic landmarks. Do not trap keyboard/screen-reader users in full-screen invitation sections.

## Theme contract
Every theme documents ID/version, occasions, palette, typography, opening, section composition, motion choreography, assets, customizable fields, responsive behavior, reduced-motion behavior, and audio behavior. A recolor of another theme is not a new theme.

## Accessibility
Visible focus; labels; sufficient contrast; keyboard operation; reduced-motion alternative; no essential info only in color, sound, hover, or animation.
