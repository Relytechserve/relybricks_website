"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TenantAdvertBanner from "@/components/tenant/TenantAdvertBanner";
import TenantBrand from "@/components/tenant/TenantBrand";
import TenantPromoSlider from "@/components/tenant/TenantPromoSlider";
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
    try {
      const response = await fetch("/api/tenant/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null;
      setLoading(false);
      if (!response.ok || !payload?.ok) {
        setError(payload?.error || "Sign-in is temporarily unavailable. Please try again shortly.");
        return;
      }
      setOtpSent(true);
      setNotice(
        payload.message ||
          "If your email is linked to a Relybricks tenancy, we've sent a sign-in link to your inbox.",
      );
    } catch {
      setLoading(false);
      setError("Sign-in is temporarily unavailable. Please try again shortly.");
    }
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
    <div className="min-h-screen overflow-x-hidden bg-stone-50 pb-[env(safe-area-inset-bottom,0px)]">
      <header className="border-b border-stone-800 bg-stone-900 pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-4">
          <TenantBrand href="/tenant/login" tone="dark" />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:py-10">
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <TenantBrand href="/tenant/login" />
          <h1 className="mt-5 font-display text-3xl font-semibold text-stone-900">Tenant sign in</h1>
          <p className="mt-2 text-stone-600">
            Use the email RelyBricks invited. We will send a one-time sign-in link from Relybricks
            Property Management.
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-xl bg-stone-200 p-1">
            <button
              type="button"
              onClick={() => {
                setTab("magic");
                setError(null);
                setNotice(null);
              }}
              className={`rounded-lg py-2 text-sm font-medium ${tab === "magic" ? "bg-white text-stone-900 shadow-sm" : "text-stone-600"}`}
            >
              Magic link
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("password");
                setError(null);
                setNotice(null);
              }}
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
                    placeholder="Optional if you opened the email link"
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
        </section>

        <div className="space-y-4">
          <TenantPromoSlider />
          <TenantAdvertBanner />
        </div>
      </main>
    </div>
  );
}
