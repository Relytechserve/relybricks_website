import { todayIstDate } from "@/lib/tenant/format";

export type TenancyStatus = "upcoming" | "active" | "notice_given" | "ended";

export type TenancyAccessInput = {
  status: string;
  ended_at: string | null;
  deposit_settled_at: string | null;
  read_only_until: string | null;
};

export type TenancyAccess = "full" | "read_only" | "expired";

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00+05:30`);
  date.setUTCDate(date.getUTCDate() + days);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function utcDate(value: string): string {
  return value.slice(0, 10);
}

/**
 * Decision D10: after move-out the tenant keeps a read-only window.
 * Matches live `sync_tenancy_read_only_until` / `tenant_tenancy_ids`:
 * - ended + deposit unsettled → read-only until staff records settlement
 * - ended + settled → later of ended_at+90 days or settlement date
 */
export function tenancyAccess(
  tenancy: TenancyAccessInput,
  today = todayIstDate(),
): TenancyAccess {
  if (tenancy.status !== "ended") {
    return "full";
  }

  if (tenancy.read_only_until) {
    return tenancy.read_only_until >= today ? "read_only" : "expired";
  }

  if (!tenancy.deposit_settled_at) {
    return "read_only";
  }

  const moveOut = tenancy.ended_at ? utcDate(tenancy.ended_at) : today;
  const settled = utcDate(tenancy.deposit_settled_at);
  const until = addDays(moveOut, 90) > settled ? addDays(moveOut, 90) : settled;
  return until >= today ? "read_only" : "expired";
}

export function pickCurrentTenancy<T extends TenancyAccessInput & { updated_at?: string | null }>(
  tenancies: T[],
  today = todayIstDate(),
): T | null {
  if (tenancies.length === 0) return null;

  const rank = (status: string) => {
    if (status === "active") return 0;
    if (status === "notice_given") return 1;
    if (status === "upcoming") return 2;
    if (status === "ended") return 3;
    return 4;
  };

  const usable = tenancies.filter((row) => tenancyAccess(row, today) !== "expired");
  const pool = usable.length > 0 ? usable : tenancies;
  return [...pool].sort((a, b) => {
    const rankDiff = rank(a.status) - rank(b.status);
    if (rankDiff !== 0) return rankDiff;
    return (b.updated_at ?? "").localeCompare(a.updated_at ?? "");
  })[0];
}

export function safeTenantNextPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/tenant") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return "/tenant";
  }
  if (value.startsWith("/tenant/login") || value.startsWith("/tenant/auth")) {
    return "/tenant";
  }
  return value;
}
