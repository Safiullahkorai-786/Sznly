"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function CreateEditor() {
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [dressCode, setDressCode] = useState("");
  const [rsvpEnabled, setRsvpEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Invitation name is required");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const { data: { user }, error: authError } = await getSupabaseBrowserClient().auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please sign in before publishing an invitation.");

      const publishedAt = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error: updateError } = await getSupabaseBrowserClient()
        .from("invitations")
        .update({
          title: name.trim(),
          validated_content: { partner_name: partner.trim(), dress_code: dressCode, rsvp_enabled: rsvpEnabled },
          status: "published",
          published_at: publishedAt,
          expires_at: expiresAt,
        })
        .eq("owner_id", user.id)
        .select("slug")
        .single();

      if (updateError) throw updateError;
      if (!data?.slug) throw new Error("The invitation was not found. Create a draft first.");
      window.location.href = `/invite/${data.slug}`;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to publish the invitation.");
    } finally {
      setIsSubmitting(false);
    }
  }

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
            <Select className="mt-2" onValueChange={setDressCode} defaultValue="">
              <SelectTrigger><SelectValue placeholder="No dress code" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">No dress code</SelectItem>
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
          <button disabled={isSubmitting} type="submit" className="w-full rounded-lg bg-plum px-6 py-3 font-medium text-white transition-colors hover:bg-champagne hover:text-plum disabled:opacity-60">
            {isSubmitting ? "Publishing…" : "Publish Invitation"}
          </button>
        </form>
      </div>
    </main>
  );
}
