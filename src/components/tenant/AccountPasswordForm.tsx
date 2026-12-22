"use client";

import { useState } from "react";

export default function AccountPasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/tenant/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Could not update password.");
        return;
      }
      setPassword("");
      setConfirm("");
      setNotice("Password saved. You can use it the next time you sign in.");
    } catch {
      setError("Could not update password. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
      <div>
        <h2 className="font-display text-lg font-semibold text-stone-900">
          {hasPassword ? "Change password" : "Set a password"}
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Magic link stays available. A password is optional and useful if email is slow.
        </p>
      </div>
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <label className="block text-sm font-medium text-stone-700">
        New password
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:ring-2 focus:ring-accent-500"
        />
      </label>
      <label className="block text-sm font-medium text-stone-700">
        Confirm password
        <input
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:ring-2 focus:ring-accent-500"
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : hasPassword ? "Update password" : "Save password"}
      </button>
    </form>
  );
}
