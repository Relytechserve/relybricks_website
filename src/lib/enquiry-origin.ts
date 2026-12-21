const ALLOWED_HOSTS = new Set([
  "relybricks.com",
  "www.relybricks.com",
  "relybrickswebsite.vercel.app",
  "localhost",
  "127.0.0.1",
]);

function hostnameFromUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isAllowedEnquiryOrigin(request: Request): boolean {
  const originHost = hostnameFromUrl(request.headers.get("origin"));
  const refererHost = hostnameFromUrl(request.headers.get("referer"));
  const host = originHost ?? refererHost;

  // Same-origin browser posts always send Origin. Allow missing headers for
  // non-browser health checks, but reject unexpected third-party sites.
  if (!host) return true;
  if (ALLOWED_HOSTS.has(host)) return true;
  return host.endsWith(".vercel.app");
}
