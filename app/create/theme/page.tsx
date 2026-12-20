"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

const themes = [
  { id: "rosewater-romance", name: "Rosewater Romance", description: "Blush, rosewood, and champagne; floral book opening.", mood: "Soft & romantic", colors: "bg-gradient-to-br from-[#f8e7e6] via-[#f1d5d4] to-[#d8a9a8]", ink: "text-[#713f49]", mark: "✳" },
  { id: "royal-burgundy", name: "Royal Burgundy", description: "Burgundy, antique gold, and ivory; sealed envelope reveal.", mood: "Classic & regal", colors: "bg-gradient-to-br from-[#5b1e32] via-[#7d3047] to-[#321321]", ink: "text-[#fff0e5]", mark: "✦" },
  { id: "emerald-garden", name: "Emerald Garden", description: "Emerald, sage, and cream; botanical growth.", mood: "Fresh & botanical", colors: "bg-gradient-to-br from-[#dce8d9] via-[#a8c2a6] to-[#58785f]", ink: "text-[#23432f]", mark: "❋" },
  { id: "midnight-celestial", name: "Midnight Celestial", description: "Navy, violet, and silver; constellation reveal.", mood: "Dreamy & celestial", colors: "bg-gradient-to-br from-[#18233f] via-[#303c68] to-[#101528]", ink: "text-[#f3e9c9]", mark: "✧" },
  { id: "mehndi-glow", name: "Mehndi Glow", description: "Festive henna-inspired colors and ornament.", mood: "Festive & vibrant", colors: "bg-gradient-to-br from-[#f1c76d] via-[#d98b42] to-[#8b3e35]", ink: "text-[#48251e]", mark: "❀" },
  { id: "minimal-editorial", name: "Minimal Editorial", description: "Warm white, taupe, and charcoal; typography-led.", mood: "Quiet & modern", colors: "bg-gradient-to-br from-[#f5f1e9] via-[#e3ddd2] to-[#c8c1b5]", ink: "text-[#38332e]", mark: "＋" },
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
    <main className="min-h-screen bg-[#faf8f5] px-4 pb-16 pt-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-[-0.08em] text-[#211827]">sznly</Link>
          <Link href="/dashboard" className="text-sm font-medium text-[#746b70] transition hover:text-[#211827]">My dashboard</Link>
        </header>
        <div className="mx-auto mt-12 max-w-4xl">
          <Link href="/create/occasion" className="inline-flex items-center gap-2 text-xs font-medium text-[#8b8184] transition hover:text-[#211827]"><ArrowLeft size={14} /> Change occasion</Link>
          <div className="mt-7 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f0e4dd] text-[#805d63]"><Sparkles size={20} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">Step 02 of 03</p><p className="mt-1 text-xs text-[#8b8184]">Find the look that feels like you</p></div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2" aria-label="Creation progress">
            <span className="h-1.5 rounded-full bg-[#805d63]" /><span className="h-1.5 rounded-full bg-[#805d63]" /><span className="h-1.5 rounded-full bg-[#e8e1da]" />
          </div>
          <h1 className="mt-8 font-serif text-4xl tracking-[-0.04em] text-[#211827] sm:text-5xl">Choose your invitation style.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#746b70] sm:text-base">Each theme has its own palette and personality. You can add your details and make it yours in the next step.</p>
          {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {themes.map((item) => {
              const selected = theme === item.id;
              return (
                <button key={item.id} type="button" aria-pressed={selected} onClick={() => setTheme(item.id)} className={`group overflow-hidden rounded-2xl border text-left transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e687e] ${selected ? "border-[#8b626f] bg-[#f7efeb] shadow-md shadow-[#211827]/8" : "border-[#e8e1da] bg-white hover:-translate-y-0.5 hover:border-[#cdb8ad] hover:shadow-lg hover:shadow-[#211827]/5"}`}>
                  <span className={`relative flex h-44 items-center justify-center overflow-hidden ${item.colors}`}>
                    <span aria-hidden="true" className={`absolute left-5 top-4 font-serif text-3xl opacity-60 ${item.ink}`}>{item.mark}</span>
                    <span aria-hidden="true" className={`absolute bottom-4 right-5 font-serif text-3xl opacity-60 ${item.ink}`}>{item.mark}</span>
                    <span className={`relative max-w-[80%] text-center ${item.ink}`}>
                      <span className="block text-[0.55rem] font-semibold uppercase tracking-[0.3em] opacity-75">YOU ARE INVITED</span>
                      <span className="mt-3 block font-serif text-3xl italic tracking-[-0.04em]">A celebration</span>
                      <span className="mx-auto mt-3 block h-px w-12 bg-current opacity-40" />
                      <span className="mt-3 block text-[0.58rem] font-medium uppercase tracking-[0.2em] opacity-75">Your special day</span>
                    </span>
                    {selected && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#805d63] shadow"><Check size={15} /></span>}
                  </span>
                  <span className="block p-4">
                    <span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-[#392b3a]">{item.name}</span>{selected && <span className="text-[0.62rem] font-semibold uppercase tracking-wider text-[#805d63]">Selected</span>}</span>
                    <span className="mt-1 block text-xs font-medium text-[#9a7774]">{item.mood}</span>
                    <span className="mt-2 block text-xs leading-5 text-[#81777b]">{item.description}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#8b8184]">You can update your invitation details later from your dashboard.</p>
            <button disabled={isSubmitting} type="button" onClick={handleSubmit} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#211827] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#392b3a] disabled:cursor-not-allowed disabled:opacity-50">
              {isSubmitting ? "Preparing your invitation…" : "Continue to editor"} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
