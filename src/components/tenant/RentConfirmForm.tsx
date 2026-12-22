"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { currentPeriodMonth, formatInr, formatPeriodMonth } from "@/lib/tenant/format";
import { RENT_PROOF_MAX_BYTES } from "@/lib/tenant/rent";

type MonthOption = { value: string; label: string; locked: boolean };

function recentMonths(count: number): string[] {
  const current = currentPeriodMonth();
  const [year, month] = current.split("-").map(Number);
  const values: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(Date.UTC(year, month - 1 - i, 1));
    const yyyy = date.getUTCFullYear();
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    values.push(`${yyyy}-${mm}-01`);
  }
  return values;
}

export default function RentConfirmForm({
  defaultAmount,
  lockedMonths,
  disabled,
}: {
  defaultAmount: number | null;
  lockedMonths: string[];
  disabled: boolean;
}) {
  const router = useRouter();
  const months = useMemo<MonthOption[]>(
    () =>
      recentMonths(6).map((value) => ({
        value,
        label: formatPeriodMonth(value),
        locked: lockedMonths.includes(value),
      })),
    [lockedMonths],
  );
  const firstOpen = months.find((month) => !month.locked)?.value ?? months[0]?.value ?? currentPeriodMonth();

  const [periodMonth, setPeriodMonth] = useState(firstOpen);
  const [amount, setAmount] = useState(defaultAmount != null ? String(defaultAmount) : "");
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (disabled) {
      setError("Rent uploads are closed for this tenancy.");
      return;
    }
    if (!file) {
      setError("Attach a screenshot or PDF of the payment.");
      return;
    }
    if (file.size > RENT_PROOF_MAX_BYTES) {
      setError("Please upload a file smaller than 10MB.");
      return;
    }

    setSaving(true);
    setNotice("Uploading your rent proof…");
    try {
      const body = new FormData();
      body.set("period_month", periodMonth);
      body.set("amount", amount);
      body.set("utr_reference", utr);
      body.set("proof", file);

      const response = await fetch("/api/tenant/rent-confirmations", {
        method: "POST",
        body,
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setNotice(null);
        setError(payload.error ?? "Could not submit rent confirmation.");
        return;
      }
      setNotice("Submitted. RelyBricks will verify this payment shortly.");
      setFile(null);
      router.refresh();
    } catch {
      setNotice(null);
      setError("Could not submit rent confirmation. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
      <div>
        <h2 className="font-display text-lg font-semibold text-stone-900">Confirm rent payment</h2>
        <p className="mt-1 text-sm text-stone-600">
          Monthly rent {formatInr(defaultAmount)}. Upload the UTR and payment proof for the month.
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
        Month
        <select
          value={periodMonth}
          onChange={(event) => setPeriodMonth(event.target.value)}
          disabled={disabled || saving}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:ring-2 focus:ring-accent-500"
        >
          {months.map((month) => (
            <option key={month.value} value={month.value} disabled={month.locked}>
              {month.label}
              {month.locked ? " · already submitted" : ""}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-stone-700">
        Amount (₹)
        <input
          type="number"
          min="1"
          step="1"
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          disabled={disabled || saving}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:ring-2 focus:ring-accent-500"
        />
      </label>

      <label className="block text-sm font-medium text-stone-700">
        UTR / payment reference
        <input
          type="text"
          required
          value={utr}
          onChange={(event) => setUtr(event.target.value)}
          disabled={disabled || saving}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:ring-2 focus:ring-accent-500"
          placeholder="UTR or transaction ID"
        />
      </label>

      <label className="block text-sm font-medium text-stone-700">
        Screenshot or PDF
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          required
          disabled={disabled || saving}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="mt-1 w-full text-sm"
        />
      </label>

      <button
        type="submit"
        disabled={disabled || saving}
        className="w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white hover:bg-accent-500 disabled:opacity-60"
      >
        {disabled ? "Uploads closed" : saving ? "Submitting…" : "Confirm Rent Payment"}
      </button>
    </form>
  );
}
