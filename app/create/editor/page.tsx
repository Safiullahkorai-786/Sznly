"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function CreateEditor() {
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [dressCode, setDressCode] = useState("");
  const [rsvpEnabled, setRsvpEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDraft() {
      try {
        const id = new URLSearchParams(window.location.search).get("invitationId");
        if (!id) throw new Error("Your invitation draft is missing. Please choose an occasion and theme first.");

        const supabase = getSupabaseBrowserClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) throw new Error("Please sign in before editing an invitation.");

        const { data, error: queryError } = await supabase
          .from("invitations")
          .select("id, title, validated_content")
          .eq("id", id)
          .eq("owner_id", user.id)
          .single();
        if (queryError) throw queryError;

        if (active) {
          setInvitationId(data.id);
          setName(data.title);
          const content = data.validated_content as {
            partner_name?: string;
            dress_code?: string;
            rsvp_enabled?: boolean;
          };
          setPartner(content.partner_name ?? "");
          setDressCode(content.dress_code ?? "");
          setRsvpEnabled(content.rsvp_enabled ?? false);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load this invitation.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadDraft();
    return () => { active = false; };
  }, []);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Invitation name is required");
      return;
    }
    if (!invitationId) {
      setError("No invitation draft is selected.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please sign in before publishing an invitation.");

      const { data, error: updateError } = await supabase
        .from("invitations")
        .update({
          title: name.trim(),
          validated_content: {
            partner_name: partner.trim(),
            dress_code: dressCode,
            rsvp_enabled: rsvpEnabled,
          },
          status: "published",
        })
        .eq("id", invitationId)
        .eq("owner_id", user.id)
        .select("slug")
        .single();

      if (updateError) throw updateError;
      if (!data?.slug) throw new Error("The invitation was not found.");
      window.location.href = `/invite/${data.slug}`;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to publish the invitation.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <p className="p-8 text-taupe">Loading your draft…</p>;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-bold text-plum">Editor</h1>
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        <form onSubmit={handlePublish} className="space-y-6">
          <label className="block text-sm font-medium text-plum">Invitation name
            <Input className="mt-2 w-full" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sarah & Michael's Wedding" required />
          </label>
          <label className="block text-sm font-medium text-plum">Partner / spouse name
            <Input className="mt-2 w-full" value={partner} onChange={(event) => setPartner(event.target.value)} placeholder="Optional" />
          </label>
          <label className="block text-sm font-medium text-plum">Dress code
            <Select className="mt-2" onValueChange={setDressCode} defaultValue={dressCode}>
              <SelectTrigger><SelectValue placeholder="No dress code" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="semi-formal">Semi-formal</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="traditional">Traditional</SelectItem>
              </SelectContent>
            </Select>
          </label>
          <div className="flex items-center gap-2">
            <Checkbox id="rsvp-enabled" checked={rsvpEnabled} onCheckedChange={setRsvpEnabled} />
            <label htmlFor="rsvp-enabled" className="text-sm text-taupe">Enable RSVP for guests</label>
          </div>
          <button disabled={isSubmitting || !invitationId} type="submit" className="w-full rounded-lg bg-plum px-6 py-3 font-medium text-white transition-colors hover:bg-champagne hover:text-plum disabled:opacity-60">
            {isSubmitting ? "Publishing…" : "Publish Invitation"}
          </button>
        </form>
      </div>
    </main>
  );
}
