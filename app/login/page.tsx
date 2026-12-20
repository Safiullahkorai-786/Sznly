"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
        setError(
          "Google sign-in hasn't been enabled for Sznly yet. Email sign-in still works. The project administrator must enable Google in Supabase Authentication and add the Google OAuth Client ID and Secret."
        );
      } else {
        setError(message || "Google sign-in is unavailable. Please try again.");
      }
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <a href="/" className="mb-8 inline-flex text-2xl font-semibold tracking-tight text-plum">sznly</a>
        <h1 className="text-2xl font-semibold text-plum">
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-2 text-sm text-taupe">
          {mode === "signin" ? "Sign in to manage your invitations." : "Start creating memorable invitations."}
        </p>
        {referralCode && <p className="mt-3 rounded-lg bg-[#f5eee8] p-3 text-sm text-plum">Referral code <strong>{referralCode}</strong> will be applied after account verification.</p>}

        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="mt-7 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-60"
        >
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" />
          OR CONTINUE WITH EMAIL
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-plum focus:ring-2 focus:ring-plum/20"
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Password
            <input
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-plum focus:ring-2 focus:ring-plum/20"
              placeholder="At least 8 characters"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-plum px-4 py-3 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-taupe">
          {mode === "signin" ? "New to Sznly?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setMessage(null); }}
            className="font-medium text-plum underline underline-offset-4"
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}
