import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Tenant portal | RelyBricks",
  robots: { index: false, follow: false },
};

export default function TenantRootLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-800">{children}</div>;
}
