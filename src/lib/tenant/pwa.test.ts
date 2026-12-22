import { describe, expect, it } from "vitest";
import { TENANT_PWA_MANIFEST, tenantPwaManifestJson } from "./pwa";
import { TENANT_PWA_SW_SOURCE } from "./pwa-sw";

describe("tenant PWA manifest", () => {
  it("is scoped to the tenant portal with the required install fields", () => {
    expect(TENANT_PWA_MANIFEST.name).toBe("Relybricks Tenant Portal");
    expect(TENANT_PWA_MANIFEST.short_name).toBe("Relybricks");
    expect(TENANT_PWA_MANIFEST.start_url).toBe("/tenant");
    expect(TENANT_PWA_MANIFEST.scope).toBe("/tenant");
    expect(TENANT_PWA_MANIFEST.display).toBe("standalone");
    expect(TENANT_PWA_MANIFEST.orientation).toBe("portrait");
    expect(TENANT_PWA_MANIFEST.background_color).toBe("#0f172a");
    expect(TENANT_PWA_MANIFEST.theme_color).toBe("#0f172a");
    expect(TENANT_PWA_MANIFEST.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/tenant-icons/icon-192.png", sizes: "192x192", purpose: "any" }),
        expect.objectContaining({ src: "/tenant-icons/icon-512.png", sizes: "512x512", purpose: "any" }),
        expect.objectContaining({
          src: "/tenant-icons/icon-maskable-512.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ]),
    );
    expect(JSON.parse(tenantPwaManifestJson())).toMatchObject({ scope: "/tenant" });
  });
});

describe("tenant PWA service worker", () => {
  it("never caches APIs, auth, Supabase, or mutating requests", () => {
    expect(TENANT_PWA_SW_SOURCE).toContain('url.pathname.startsWith("/api/")');
    expect(TENANT_PWA_SW_SOURCE).toContain('url.pathname.startsWith("/tenant/auth/")');
    expect(TENANT_PWA_SW_SOURCE).toContain("supabase");
    expect(TENANT_PWA_SW_SOURCE).toContain('request.method !== "GET"');
    expect(TENANT_PWA_SW_SOURCE).toContain('request.mode === "navigate"');
    expect(TENANT_PWA_SW_SOURCE).toContain("/tenant-icons/");
    expect(TENANT_PWA_SW_SOURCE).toContain("/images/logo.png");
    expect(TENANT_PWA_SW_SOURCE).toContain("caches.delete");
  });
});
