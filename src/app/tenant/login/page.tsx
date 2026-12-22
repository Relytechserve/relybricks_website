"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

type Tab = "magic" | "password";

export default function TenantLoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("magic");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "auth") {
      setError("That sign-in link could not be completed. Request a new one or try again.");
    }
  }, []);

  async function sendMagicLink(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setError("Sign-in is temporarily unavailable. Please try again shortly.");
      return;
    }

    const redirectTo = `${window.location.origin}/tenant/auth/callback?next=/tenant`;
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
    });
    setLoading(false);
    if (otpError) {
      setError(otpError.message);
      return;
    }
    setOtpSent(true);
    setNotice("Check your email for a sign-in link. You can also enter the 6-digit code if you received one.");
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setError("Sign-in is temporarily unavailable. Please try again shortly.");
      return;
    }
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otp.trim(),
      type: "email",
    });
    setLoading(false);
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    router.replace("/tenant");
    router.refresh();
  }

  async function signInWithPassword(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setError("Sign-in is temporarily unavailable. Please try again shortly.");
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.replace("/tenant");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-12 sm:justify-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent-700">RelyBricks</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-stone-900">Tenant sign in</h1>
      <p className="mt-2 text-stone-600">Use the email RelyBricks invited. Magic link is the fastest way in.</p>

      <div className="mt-6 grid grid-cols-2 rounded-xl bg-stone-200 p-1">
        <button
          type="button"
          onClick={() => setTab("magic")}
          className={`rounded-lg py-2 text-sm font-medium ${tab === "magic" ? "bg-white text-stone-900 shadow-sm" : "text-stone-600"}`}
        >
          Magic link
        </button>
        <button
          type="button"
          onClick={() => setTab("password")}
          className={`rounded-lg py-2 text-sm font-medium ${tab === "password" ? "bg-white text-stone-900 shadow-sm" : "text-stone-600"}`}
        >
          Password
        </button>
      </div>

      {notice && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {tab === "magic" ? (
        <form onSubmit={(event) => void (otpSent ? verifyCode(event) : sendMagicLink(event))} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-stone-700">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-accent-500"
              placeholder="you@example.com"
            />
          </label>
          {otpSent && (
            <label className="block text-sm font-medium text-stone-700">
              6-digit code
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-accent-500"
                placeholder="Optional if you opened the link"
              />
            </label>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white hover:bg-accent-500 disabled:opacity-70"
          >
            {loading ? "Please wait…" : otpSent ? "Verify code" : "Email me a sign-in link"}
          </button>
        </form>
      ) : (
        <form onSubmit={(event) => void signInWithPassword(event)} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-stone-700">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-accent-500"
            />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-accent-500"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white hover:bg-accent-500 disabled:opacity-70"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-stone-600">
        Property owner?{" "}
        <Link href="/login" className="font-medium text-accent-700 underline">
          Open the owner portal
        </Link>
      </p>
    </div>
  );
}
