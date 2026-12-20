"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function CreateOccasion() {
  const [occasion, setOccasion] = useState("wedding");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Invitation title is required");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please sign in before creating an occasion.");

      const slug = title.trim().toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || crypto.randomUUID();

      const { data, error: insertError } = await supabase
        .from("occasions")
        .insert({
          owner_id: user.id,
          title: title.trim(),
          occasion_type: occasion,
          slug,
          status: "draft",
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      window.location.href = `/create/theme?occasionId=${data.id}`;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the occasion.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-bold text-plum">Select Occasion</h1>
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block text-sm font-medium text-plum">Occasion type
            <Select onValueChange={setOccasion} defaultValue="wedding" className="mt-2">
              <SelectTrigger><SelectValue placeholder="Choose an occasion" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="wedding">Wedding</SelectItem>
                <SelectItem value="birthday">Birthday</SelectItem>
                <SelectItem value="graduation">Graduation</SelectItem>
                <SelectItem value="engagement">Engagement / Anniversary</SelectItem>
                <SelectItem value="baby-shower">Baby Shower</SelectItem>
                <SelectItem value="housewarming">Housewarming / Reunion</SelectItem>
                <SelectItem value="christmas">Christmas</SelectItem>
                <SelectItem value="halloween">Halloween</SelectItem>
                <SelectItem value="eid">Eid</SelectItem>
                <SelectItem value="diwali">Diwali</SelectItem>
                <SelectItem value="new-year">New Year</SelectItem>
              </SelectContent>
            </Select>
          </label>
          <label className="block text-sm font-medium text-plum">Invitation title
            <Input className="mt-2 w-full" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Enter invitation title" required />
          </label>
          <button disabled={isSubmitting} type="submit" className="w-full rounded-lg bg-plum px-6 py-3 font-medium text-white transition-colors hover:bg-champagne hover:text-plum disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? "Saving…" : "Continue to Theme Selection"}
          </button>
        </form>
      </div>
    </main>
  );
}
