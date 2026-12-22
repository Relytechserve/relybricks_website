/**
 * Static indicative FX rates for display only.
 * Source snapshot: Xe mid-market INR crosses on 21 December 2026.
 * These are not live quotes and must not be used for remittance.
 */
export const FX_RATES_AS_OF_ISO = "2026-12-21";
export const FX_RATES_AS_OF_LABEL = "21 December 2026";
export const FX_RATES_SOURCE_NOTE =
  "Indicative FX rates — verify live rate before remitting";

export const DISPLAY_CURRENCIES = ["INR", "GBP", "USD", "AED", "SGD"] as const;
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number];

/** INR per 1 unit of the foreign currency. INR itself is 1. */
export const INR_PER_UNIT: Record<DisplayCurrency, number> = {
  INR: 1,
  GBP: 118.04,
  USD: 92.39,
  AED: 25.16,
  SGD: 71.0,
};

export const CURRENCY_LABELS: Record<DisplayCurrency, string> = {
  INR: "INR ₹",
  GBP: "GBP £",
  USD: "USD $",
  AED: "AED",
  SGD: "SGD S$",
};

export function convertInrToCurrency(
  amountInr: number,
  currency: DisplayCurrency,
): number {
  const rate = INR_PER_UNIT[currency];
  if (!Number.isFinite(amountInr) || !Number.isFinite(rate) || rate <= 0) {
    return NaN;
  }
  return amountInr / rate;
}

export function formatCurrencyAmount(
  amountInr: number,
  currency: DisplayCurrency,
): string {
  if (currency === "INR") {
    return `₹${Math.round(amountInr).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;
  }

  const converted = convertInrToCurrency(amountInr, currency);
  const formatted = converted.toLocaleString("en-GB", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  if (currency === "GBP") return `£${formatted}`;
  if (currency === "USD") return `$${formatted}`;
  if (currency === "SGD") return `S$${formatted}`;
  return `AED ${formatted}`;
}
