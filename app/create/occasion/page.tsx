"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarHeart, Check } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

const occasions = [
  { id: "wedding", name: "Wedding", note: "The day your story becomes one", symbol: "♡" },
  { id: "engagement", name: "Engagement", note: "A beautiful beginning", symbol: "✧" },
  { id: "birthday", name: "Birthday", note: "Celebrate another trip around the sun", symbol: "✳" },
  { id: "graduation", name: "Graduation", note: "A milestone worth sharing", symbol: "✦" },
  { id: "baby-shower", name: "Baby shower", note: "A little one on the way", symbol: "☼" },
  { id: "housewarming", name: "Housewarming", note: "A new place, a new chapter", symbol: "⌂" },
  { id: "eid", name: "Eid", note: "Gather, celebrate, and share joy", symbol: "☾" },
  { id: "diwali", name: "Diwali", note: "A celebration of light", symbol: "✺" },
  { id: "christmas", name: "Christmas", note: "Make the season feel special", symbol: "❄" },
  { id: "halloween", name: "Halloween", note: "A delightfully spooky gathering", symbol: "☻" },
  { id: "new-year", name: "New Year", note: "Welcome a fresh beginning", symbol: "✧" },
];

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
    <main className="min-h-screen bg-[#faf8f5] px-4 pb-16 pt-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-[-0.08em] text-[#211827]">sznly</Link>
          <Link href="/dashboard" className="text-sm font-medium text-[#746b70] transition hover:text-[#211827]">My dashboard</Link>
        </header>

        <div className="mx-auto mt-12 max-w-3xl">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-[#8b8184] transition hover:text-[#211827]"><ArrowLeft size={14} /> Back to home</Link>
          <div className="mt-7 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f0e4dd] text-[#805d63]"><CalendarHeart size={20} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">Step 01 of 03</p><p className="mt-1 text-xs text-[#8b8184]">Your celebration begins here</p></div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2" aria-label="Creation progress">
            <span className="h-1.5 rounded-full bg-[#805d63]" /><span className="h-1.5 rounded-full bg-[#e8e1da]" /><span className="h-1.5 rounded-full bg-[#e8e1da]" />
          </div>
          <h1 className="mt-8 font-serif text-4xl tracking-[-0.04em] text-[#211827] sm:text-5xl">What are we celebrating?</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#746b70] sm:text-base">Choose the occasion that brings everyone together. We’ll help you find a design that feels just right.</p>

          {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-8">
            <fieldset>
              <legend className="mb-4 text-sm font-semibold text-[#51464e]">Choose an occasion</legend>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {occasions.map((item) => {
                  const selected = occasion === item.id;
                  return (
                    <button key={item.id} type="button" aria-pressed={selected} onClick={() => setOccasion(item.id)} className={`group relative flex min-h-28 items-start gap-4 rounded-2xl border p-4 text-left transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e687e] ${selected ? "border-[#8b626f] bg-[#f4ebe6] shadow-sm" : "border-[#e8e1da] bg-white hover:border-[#cdb8ad] hover:bg-[#fffdfb]"}`}>
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-serif text-2xl ${selected ? "bg-white text-[#805d63]" : "bg-[#f5f1ec] text-[#8b8184]"}`}>{item.symbol}</span>
                      <span className="min-w-0 pt-0.5"><span className="block text-sm font-semibold text-[#392b3a]">{item.name}</span><span className="mt-1 block text-xs leading-5 text-[#8b8184]">{item.note}</span></span>
                      {selected && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#805d63] text-white"><Check size={12} /></span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-8 rounded-2xl border border-[#e8e1da] bg-white p-5 sm:p-6">
              <label htmlFor="invitation-title" className="block text-sm font-semibold text-[#392b3a]">Give your invitation a name</label>
              <p className="mt-1 text-xs text-[#8b8184]">This is how you’ll recognise it in your dashboard.</p>
              <input id="invitation-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="e.g. Ayesha & Hamza’s Wedding" className="mt-4 min-h-12 w-full rounded-xl border border-[#e8e1da] bg-[#fdfcfb] px-4 text-sm text-[#392b3a] outline-none transition placeholder:text-[#aaa0a0] focus:border-[#9c747a] focus:ring-4 focus:ring-[#9c747a]/10" />
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#8b8184]">You can change your details as you build.</p>
              <button disabled={isSubmitting || !title.trim()} type="submit" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#211827] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#392b3a] disabled:cursor-not-allowed disabled:opacity-50">
                {isSubmitting ? "Saving your occasion…" : "Continue to themes"} <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
