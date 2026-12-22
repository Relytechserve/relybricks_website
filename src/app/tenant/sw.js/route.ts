import { TENANT_PWA_SW_SOURCE } from "@/lib/tenant/pwa-sw";

export const dynamic = "force-static";

export function GET() {
  return new Response(TENANT_PWA_SW_SOURCE, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/tenant",
    },
  });
}
