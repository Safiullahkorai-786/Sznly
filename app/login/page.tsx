"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const incomingReferral = params.get("ref") || "";
    if (/^[A-Za-z0-9]{6,20}$/.test(incomingReferral)) setReferralCode(incomingReferral.toUpperCase());
    if (params.get("reason") === "auth-not-configured") {
      setError("Sign-in is not configured on this deployment yet. Add the Supabase URL and publishable key to the hosting environment.");
    } else if (params.get("error")) {
      setError("We couldn't complete sign-in. Please try again.");
    }

    try {
      getSupabaseBrowserClient().auth.getUser().then(({ data, error: authError }) => {
        if (!authError && data.user) router.replace("/dashboard");
      }).catch(() => undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Supabase is not configured.");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const supabase = getSupabaseBrowserClient();

      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ""}`,
        },
      });
      if (signUpError) throw signUpError;

      if (data.session) {
        if (referralCode) await supabase.rpc("claim_referral_code", { p_code: referralCode });
        router.replace("/dashboard");
        router.refresh();
      } else {
        setMessage("Check your email for the confirmation link. After confirming, you'll be redirected to your dashboard.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to authenticate. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setBusy(true);
    try {
      const { error: oauthError } = await getSupabaseBrowserClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ""}` },
      });
      if (oauthError) throw oauthError;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      if (/provider is not enabled|unsupported provider/i.test(message)) {
        setError("Google sign-in hasn't been enabled for Sznly yet. Email sign-in still works. The project administrator must enable Google in Supabase Authentication and add the Google OAuth Client ID and Secret.");
      } else {
        setError(message || "Google sign-in is unavailable. Please try again.");
      }
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
        <header className="flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-[-0.08em] text-[#211827]">sznly</Link>
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-[#81777b] transition hover:text-[#211827]"><ArrowLeft size={14} /> Back to home</Link>
        </header>

        <div className="mx-auto grid w-full flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-14">
          <section className="mx-auto w-full max-w-md">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e7d9d0] bg-white/75 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#8b625f]"><Sparkles size={13} /> Your celebration space</div>
            <h1 className="font-serif text-4xl tracking-[-0.045em] text-[#211827] sm:text-5xl">{mode === "signin" ? "Welcome back." : "Let’s make something lovely."}</h1>
            <p className="mt-3 text-sm leading-7 text-[#746b70]">{mode === "signin" ? "Sign in to pick up where you left off and manage your invitations." : "Create your Sznly account and start designing an invitation worth opening."}</p>

            {referralCode && <p className="mt-5 rounded-xl border border-[#e7d9d0] bg-[#f4ebe5] p-3 text-sm text-[#694b56]">Referral code <strong>{referralCode}</strong> will be applied after account verification.</p>}
            {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">{error}</p>}
            {message && <p role="status" className="mt-5 rounded-xl border border-[#d8e5d4] bg-[#f0f5ee] p-3 text-sm leading-6 text-[#496346]">{message}</p>}

            <button type="button" disabled={busy} onClick={handleGoogleSignIn} className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#ded5ce] bg-white px-4 py-3 text-sm font-semibold text-[#392b3a] transition hover:border-[#bda9a0] hover:bg-[#fffdfb] disabled:cursor-not-allowed disabled:opacity-60">
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full border border-[#eee8e2] bg-white text-sm font-bold text-[#4285f4]">G</span>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-4 text-[0.62rem] font-semibold tracking-[0.16em] text-[#a69b9c]"><span className="h-px flex-1 bg-[#e8e1da]" /> OR USE EMAIL <span className="h-px flex-1 bg-[#e8e1da]" /></div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label htmlFor="email" className="block text-xs font-semibold text-[#51464e]">Email address
                <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#e8e1da] bg-white px-4 text-sm text-[#392b3a] outline-none transition placeholder:text-[#aaa0a0] focus:border-[#9c747a] focus:ring-4 focus:ring-[#9c747a]/10" placeholder="you@example.com" />
              </label>
              <label htmlFor="password" className="block text-xs font-semibold text-[#51464e]">Password
                <input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#e8e1da] bg-white px-4 text-sm text-[#392b3a] outline-none transition placeholder:text-[#aaa0a0] focus:border-[#9c747a] focus:ring-4 focus:ring-[#9c747a]/10" placeholder="At least 8 characters" />
              </label>
              <button type="submit" disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#211827] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#392b3a] disabled:cursor-not-allowed disabled:opacity-60">
                {busy ? "Please wait…" : mode === "signin" ? "Sign in to Sznly" : "Create your account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#81777b]">
              {mode === "signin" ? "New to Sznly?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setMessage(null); }} className="font-semibold text-[#694b56] underline decoration-[#c8aaa3] underline-offset-4 hover:text-[#211827]">
                {mode === "signin" ? "Create an account" : "Sign in instead"}
              </button>
            </p>
            <p className="mt-7 text-center text-[0.68rem] leading-5 text-[#a09799]">By continuing, you agree to use Sznly respectfully and keep your account details secure.</p>
          </section>

          <aside className="relative hidden min-h-[35rem] items-center justify-center overflow-hidden rounded-[2rem] bg-[#211827] p-10 lg:flex">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div aria-hidden="true" className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />
            <div className="relative w-full max-w-sm">
              <div className="mb-8 text-center"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d7b4a9]">A little preview</p><p className="mt-3 font-serif text-3xl text-white">A day to remember.</p></div>
              <div className="rotate-[-2deg] rounded-[1.5rem] bg-[#f2e3dc] p-3 shadow-2xl shadow-black/20">
                <div className="rounded-[1rem] border border-[#a46d68]/30 px-6 py-10 text-center">
                  <p className="text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-[#8b5a5b]">Together with our families</p>
                  <p className="mt-8 font-serif text-2xl italic text-[#75464d]">Joyfully invite you</p>
                  <h2 className="mt-3 font-serif text-5xl tracking-[-0.06em] text-[#542f3b]">Ayesha <span className="text-[#a66d70]">&</span> Hamza</h2>
                  <div className="mx-auto my-7 h-px w-14 bg-[#a46d68]/50" />
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#75464d]">18 · 04 · 2027</p>
                  <p className="mt-2 text-xs text-[#805e60]">Lahore · Pakistan</p>
                  <div className="mt-8 flex items-center justify-center gap-2 text-[#a46d68]"><Heart size={15} fill="currentColor" /><Heart size={15} fill="currentColor" /><Heart size={15} fill="currentColor" /></div>
                </div>
              </div>
              <p className="mt-8 text-center text-xs leading-6 text-white/55">Thoughtful details. Beautiful themes. One link that brings everyone together.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
