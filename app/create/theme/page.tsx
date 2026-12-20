"use client";

import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

const themes = [
  { id: "rosewater-romance", name: "Rosewater Romance", description: "Blush, rosewood, and champagne; floral book opening." },
  { id: "royal-burgundy", name: "Royal Burgundy", description: "Burgundy, antique gold, and ivory; sealed envelope reveal." },
  { id: "emerald-garden", name: "Emerald Garden", description: "Emerald, sage, and cream; botanical growth." },
  { id: "midnight-celestial", name: "Midnight Celestial", description: "Navy, violet, and silver; constellation reveal." },
  { id: "mehndi-glow", name: "Mehndi Glow", description: "Festive henna-inspired colors and ornament." },
  { id: "minimal-editorial", name: "Minimal Editorial", description: "Warm white, taupe, and charcoal; typography-led." },
];

export default function CreateTheme() {
  const [theme, setTheme] = useState("rosewater-romance");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setIsSubmitting(true);
    try {
      const occasionId = new URLSearchParams(window.location.search).get("occasionId");
      if (!occasionId) throw new Error("Your occasion is missing. Please start again.");

      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please sign in before creating an invitation.");

      const { data: occasion, error: occasionError } = await supabase
        .from("occasions")
        .select("id, owner_id, title")
        .eq("id", occasionId)
        .eq("owner_id", user.id)
        .single();
      if (occasionError) throw occasionError;

      const { data: invitation, error: insertError } = await supabase
        .from("invitations")
        .insert({
          owner_id: user.id,
          occasion_id: occasion.id,
          theme,
          title: occasion.title,
          status: "draft",
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      window.location.href = `/create/editor?invitationId=${invitation.id}`;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the selected theme.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="mb-6 text-3xl font-bold text-plum">Select Theme</h1>
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        <p className="mb-8 text-taupe">Choose a complete invitation theme:</p>
        <div className="mx-auto grid grid-cols-1 gap-4 sm:grid-cols-2">
          {themes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={theme === item.id}
              onClick={() => setTheme(item.id)}
              className={`rounded-lg border p-6 text-left transition-all ${theme === item.id ? "border-plum bg-plum/10 text-plum" : "border-transparent bg-white hover:border-plum/30"}`}
            >
              <span className="mb-1 block font-medium">{item.name}</span>
              <span className="text-sm text-taupe">{item.description}</span>
            </button>
          ))}
        </div>
        <button disabled={isSubmitting} type="button" onClick={handleSubmit} className="mt-8 w-full rounded-lg bg-plum px-6 py-3 font-medium text-white transition-colors hover:bg-champagne hover:text-plum disabled:opacity-60">
          {isSubmitting ? "Saving…" : "Continue to Editor"}
        </button>
      </div>
    </main>
  );
}
