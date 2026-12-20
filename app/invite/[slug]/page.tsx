import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RsvpForm } from "@/components/invitations/rsvp-form";
import { InvitationExperience, type ExperienceEvent, type ExperienceMedia } from "@/components/invitations/experience/invitation-experience";

export const dynamic = "force-dynamic";

type PublicInvitation = {
  slug: string;
  title: string;
  theme: string;
  published_at: string;
  expires_at: string;
  occasion_title: string;
  occasion_type: string;
  content: { partner_name?: string; welcome_message?: string; dress_code?: string; rsvp_enabled?: boolean };
  events: ExperienceEvent[];
  media: Array<Omit<ExperienceMedia, "url"> & { storage_path: string; mime_type: string; sort_order: number }>;
};

export default async function PublicInvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("published_invitation_pages").select("*").eq("slug", slug).maybeSingle();
  if (error || !data) notFound();

  const invitation = data as unknown as PublicInvitation;
  const mediaWithUrls = await Promise.all((invitation.media ?? []).map(async (item) => {
    const { data: signed, error: signedError } = await supabase.storage
      .from("invitation-media")
      .createSignedUrl(item.storage_path, 60 * 60);
    if (signedError || !signed?.signedUrl) return null;
    return { id: item.id, media_type: item.media_type, url: signed.signedUrl, alt_text: item.alt_text };
  }));
  const visibleMedia = mediaWithUrls.filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <main className="min-h-screen bg-[var(--sznly-background)]">
      <InvitationExperience
        mode="published"
        occasionType={invitation.occasion_type}
        occasionTitle={invitation.occasion_title}
        themeId={invitation.theme}
        title={invitation.title}
        partnerName={invitation.content?.partner_name}
        welcomeMessage={invitation.content?.welcome_message}
        events={invitation.events ?? []}
        media={visibleMedia}
        rsvpEnabled={invitation.content?.rsvp_enabled === true}
        rsvpSlot={<RsvpForm slug={slug} />}
        slug={slug}
      />
    </main>
  );
}
