import { redirect } from "next/navigation";

export default async function LegacyInvitationRoute({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  if (!slug) redirect("/");
  redirect(`/invite/${encodeURIComponent(slug)}`);
}
