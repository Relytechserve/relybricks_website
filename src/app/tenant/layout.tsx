import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import TenantPwaRegister from "@/components/tenant/TenantPwaRegister";
import {
  TENANT_PWA_APPLE_TOUCH_ICON,
  TENANT_PWA_MANIFEST_PATH,
  TENANT_PWA_THEME_COLOR,
} from "@/lib/tenant/pwa";

export const metadata: Metadata = {
  title: "Tenant portal | RelyBricks",
  robots: { index: false, follow: false },
  applicationName: "Relybricks",
  manifest: TENANT_PWA_MANIFEST_PATH,
  appleWebApp: {
    capable: true,
    title: "Relybricks",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: TENANT_PWA_APPLE_TOUCH_ICON,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: TENANT_PWA_THEME_COLOR,
};

export default function TenantRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-800">
      <TenantPwaRegister />
      {children}
    </div>
  );
}
