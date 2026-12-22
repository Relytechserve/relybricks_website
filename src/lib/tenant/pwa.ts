export const TENANT_PWA_THEME_COLOR = "#0f172a";
export const TENANT_PWA_BACKGROUND_COLOR = "#0f172a";
export const TENANT_PWA_MANIFEST_PATH = "/tenant/manifest.webmanifest";
export const TENANT_PWA_SW_PATH = "/tenant/sw.js";
export const TENANT_PWA_SW_SCOPE = "/tenant";
export const TENANT_PWA_APPLE_TOUCH_ICON = "/tenant-icons/apple-touch-icon-180.png";
export const TENANT_PWA_INSTALL_DISMISS_KEY = "relybricks-tenant-pwa-install-dismissed";

export const TENANT_PWA_MANIFEST = {
  name: "Relybricks Tenant Portal",
  short_name: "Relybricks",
  description:
    "Manage your lease, confirm monthly rent, and access shared documents with Relybricks Property Management.",
  start_url: "/tenant",
  scope: "/tenant",
  display: "standalone",
  orientation: "portrait",
  background_color: TENANT_PWA_BACKGROUND_COLOR,
  theme_color: TENANT_PWA_THEME_COLOR,
  icons: [
    {
      src: "/tenant-icons/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/tenant-icons/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/tenant-icons/icon-maskable-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
} as const;

export function tenantPwaManifestJson(): string {
  return `${JSON.stringify(TENANT_PWA_MANIFEST, null, 2)}\n`;
}
