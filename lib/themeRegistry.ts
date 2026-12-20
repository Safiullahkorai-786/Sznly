import themes from "@/themes/built";

/**
 * Theme Registry - Central system for theme management.
 * The JSON manifests are the source of truth for the available themes.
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
  reducedMotion: string;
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

export function loadTheme(themeId: string): ThemeConfig | null {
  const manifest = themes[themeId as keyof typeof themes];
  if (!manifest) return null;

  return {
    manifest,
    tokens: manifest.tokens,
    typography: {
      display: manifest.typography.display,
      ui: manifest.typography.ui,
    },
  };
}

export function getAvailableThemes(): string[] {
  return Object.keys(themes);
}

export function getInvitationTheme(theme: string): ThemeConfig {
  const config = loadTheme(theme);
  if (config) return config;

  const fallbackTheme = getAvailableThemes()[0];
  if (fallbackTheme) return loadTheme(fallbackTheme)!;

  throw new Error("No themes available");
}

export function getGuestData(invitation: any): any {
  if (!invitation) return null;

  return {
    id: invitation.id,
    title: invitation.title,
    slug: invitation.slug,
    theme: invitation.theme,
    publishedAt: invitation.published_at,
    expiresAt: invitation.expires_at,
    occasions: invitation.occasions?.title ?? invitation.occasion?.title,
    events: invitation.events || [],
    media: invitation.media || [],
    venue: invitation.venue,
    rsvpEnabled: invitation.validated_content?.rsvp_enabled || false,
  };
}

export function isInvitationActive(invitation: any): boolean {
  if (!invitation?.expires_at) return true;
  return new Date(invitation.expires_at) > new Date();
}

export default {
  loadTheme,
  getAvailableThemes,
  getInvitationTheme,
  getGuestData,
  isInvitationActive,
};
