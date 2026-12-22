"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isTenantPortal = pathname === "/tenant" || pathname.startsWith("/tenant/");

  if (isTenantPortal) {
    return <main className="flex-1 w-full min-w-0">{children}</main>;
  }

  return (
    <>
      <Navigation />
      <main className="flex-1 w-full min-w-0">{children}</main>
      <Footer />
      <CookieConsent />
    </>
  );
}
