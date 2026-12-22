const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_IP = 8;
const MAX_REQUESTS_PER_EMAIL = 3;

const hits = new Map<string, number[]>();

export function resetTenantMagicLinkRateLimitForTests() {
  hits.clear();
}

function allow(key: string, max: number, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function checkTenantMagicLinkRateLimit(
  ip: string,
  email: string,
  now = Date.now(),
): boolean {
  const ipAllowed = allow(`ip:${ip}`, MAX_REQUESTS_PER_IP, now);
  const emailAllowed = allow(`email:${email}`, MAX_REQUESTS_PER_EMAIL, now);
  return ipAllowed && emailAllowed;
}

export function tenantMagicLinkClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim();
  if (ip) return ip;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
