const IST = "Asia/Kolkata";

export function firstNameFromFullName(fullName: string | null | undefined, fallback = "there"): string {
  if (!fullName) return fallback;
  const cleaned = fullName.trim().replace(/\s+/g, " ");
  if (!cleaned) return fallback;
  const parts = cleaned.split(" ");
  const titles = new Set(["mr", "mr.", "mrs", "mrs.", "ms", "ms.", "dr", "dr."]);
  const firstIndex = parts.length > 1 && titles.has(parts[0].toLowerCase()) ? 1 : 0;
  return parts[firstIndex] || fallback;
}

export function formatInr(amount: number | string | null | undefined): string {
  if (amount == null || amount === "") return "—";
  const value = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatIstDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = value.length === 10 ? new Date(`${value}T00:00:00+05:30`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: IST,
  });
}

export function ordinalDay(day: number): string {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function todayIstDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function currentPeriodMonth(now = new Date()): string {
  return `${todayIstDate(now).slice(0, 7)}-01`;
}

export function isPeriodMonth(value: string): boolean {
  return /^\d{4}-\d{2}-01$/.test(value);
}

export function formatPeriodMonth(periodMonth: string): string {
  const date = new Date(`${periodMonth}T00:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return periodMonth;
  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: IST,
  });
}

export function daysUntil(dateValue: string | null | undefined, today = todayIstDate()): number | null {
  if (!dateValue) return null;
  const end = Date.parse(`${dateValue.slice(0, 10)}T00:00:00+05:30`);
  const start = Date.parse(`${today}T00:00:00+05:30`);
  if (Number.isNaN(end) || Number.isNaN(start)) return null;
  return Math.round((end - start) / 86_400_000);
}

export function propertyLabel(property: {
  area?: string | null;
  city?: string | null;
  full_address?: string | null;
  property_bhk?: string | null;
  property_type?: string | null;
} | null): { title: string; address: string } {
  if (!property) {
    return { title: "Your home", address: "Address on file with RelyBricks" };
  }
  const bits = [property.area, property.city].filter(Boolean);
  const title =
    bits.length > 0
      ? bits.join(", ")
      : property.full_address?.trim() ||
        [property.property_bhk, property.property_type].filter(Boolean).join(" ") ||
        "Your home";
  return {
    title,
    address: property.full_address?.trim() || bits.join(", ") || "Address on file with RelyBricks",
  };
}
