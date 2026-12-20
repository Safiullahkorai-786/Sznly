"use client";

import { useState, type FormEvent } from "react";

export function RsvpForm({ slug }: { slug: string }) {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState("yes");
  const [guestCount, setGuestCount] = useState("1");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch(`/api/invitations/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: name, attendance: attendance === "yes", guestCount: Number(guestCount), message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your response could not be submitted.");
      setStatus("sent");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your response could not be submitted.");
      setStatus("error");
    }
  }

  if (status === "sent") return <div role="status" className="rounded-xl border border-[var(--theme-accent)] bg-white/70 p-5 text-center"><p className="font-semibold">Thank you, {name.trim()}!</p><p className="mt-1 text-sm opacity-75">Your response has been received.</p></div>;

  return (
    <form onSubmit={submit} className="mt-5 space-y-4 text-left">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <label className="block text-sm font-medium">Your name
        <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--theme-accent)] bg-white px-3 py-2" />
      </label>
      <fieldset>
        <legend className="text-sm font-medium">Will you attend?</legend>
        <div className="mt-2 flex gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="radio" name="attendance" value="yes" checked={attendance === "yes"} onChange={(e) => setAttendance(e.target.value)} /> Joyfully accepts</label>
          <label className="flex items-center gap-2"><input type="radio" name="attendance" value="no" checked={attendance === "no"} onChange={(e) => setAttendance(e.target.value)} /> Regretfully declines</label>
        </div>
      </fieldset>
      <label className="block text-sm font-medium">Number of guests
        <select value={guestCount} onChange={(e) => setGuestCount(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--theme-accent)] bg-white px-3 py-2">
          {Array.from({ length: 20 }, (_, i) => String(i + 1)).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">A message for the hosts (optional)
        <textarea maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-[var(--theme-accent)] bg-white px-3 py-2" />
      </label>
      <button disabled={status === "sending"} className="w-full rounded-lg bg-[var(--theme-primary)] px-5 py-3 font-semibold text-white disabled:opacity-60">{status === "sending" ? "Sending…" : "Send RSVP"}</button>
    </form>
  );
}
