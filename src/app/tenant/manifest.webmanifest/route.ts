import { tenantPwaManifestJson } from "@/lib/tenant/pwa";

export const dynamic = "force-static";

export function GET() {
  return new Response(tenantPwaManifestJson(), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
