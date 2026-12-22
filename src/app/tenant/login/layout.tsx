import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tenant sign in | RelyBricks",
  robots: { index: false, follow: false },
};

export default function TenantLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
