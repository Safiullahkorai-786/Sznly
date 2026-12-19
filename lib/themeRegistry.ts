import themes from "@/themes/built";

/**
 * Theme Registry - Central system for theme management
 * Loads theme manifests and provides rendering configuration
 */

export type ThemeToken = "primary" | "accent" | "background" | "foreground";

export interface ThemeManifest {
  id: string;
  version: string;
  occasions: string[];
  tokens: Record<ThemeToken, string>;
  typography: { display: string; ui: string };
  sections: string[];
  animation: {
    entrance: string;
    transition: string;
    reveal: string;
    hover: string;
    reducedMotion: string;
  };
  assets: {
    required: string[];
    optional: string[];
  };
  customization: Record<string, boolean>;
  reducedMotion: "respect-preference" | "disable-animation";
  audio: {
    autoplay: boolean;
    requireGesture: boolean;
    toggle: string;
  };
}

export interface ThemeConfig {
  manifest: ThemeManifest;
  tokens: Record<ThemeToken, string>;
  typography: Record<string, string>;
}

/**
 * Load a theme by its ID from the theme manifests
 */
export function loadTheme(themeId: string): ThemeConfig | null {
  const manifest = themes[themeId as keyof typeof themes];

  if (!manifest) {
    console.warn(`Theme "${themeId}" not found in manifests`);
    return null;
  }

  return {
    manifest,
    tokens: manifest.tokens,
    typography: {
      display: manifest.typography.display,
      ui: manifest.typography.ui,
    },
  };
}

/**
 * Get all available theme IDs
 */
export function getAvailableThemes(): string[] {
  return Object.keys(themes);
}

/**
 * Get theme config for an invitation (by theme slug)
 */
export function getInvitationTheme(theme: string): ThemeConfig {
  const config = loadTheme(theme);
  if (config) return config;

  // Fallback to first available theme
  const available = getAvailableThemes();
  if (available.length > 0) return loadTheme(available[0])!;

  throw new Error("No themes available");
}

/**
 * Get guest-safe data for an invitation
 * Only returns fields that are safe for public rendering
 */
export function getGuestData(invitation: any): any {
  if (!invitation) return null;

  return {
    id: invitation.id,
    title: invitation.title,
    slug: invitation.slug,
    theme: invitation.theme,
    publishedAt: invitation.published_at,
    expiresAt: invitation.expires_at,
    occasions: invitation.occasion?.title,
    events: invitation.events || [],
    media: invitation.media || [],
    venue: invitation.venue,
    rsvpEnabled: invitation.validated_content?.rsvp_enabled || false,
  };
}

/**
 * Check if invitation is still active (not expired)
 */
export function isInvitationActive(invitation: any): boolean {
  if (!invitation?.expires_at) return true;

  return new Date(invitation.expires_at) > new Date();
}

export default { loadTheme, getAvailableThemes, getInvitationTheme, getGuestData, isInvitationActive };