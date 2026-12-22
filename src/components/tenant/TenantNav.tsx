"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import TenantBrand from "@/components/tenant/TenantBrand";
import { createClient } from "@/lib/supabase";

const links = [
  { href: "/tenant", label: "Home" },
  { href: "/tenant/rent", label: "Rent" },
  { href: "/tenant/documents", label: "Documents" },
  { href: "/tenant/account", label: "Account" },
];

export default function TenantNav({ firstName }: { firstName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/tenant/login");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-800 bg-stone-900/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <TenantBrand href="/tenant" tone="dark" compact />
            <p className="mt-1 truncate text-sm text-stone-300">Hi {firstName}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-stone-200 hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
        <nav className="mx-auto hidden max-w-3xl gap-2 px-4 pb-3 sm:flex" aria-label="Tenant">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-2 text-sm font-medium ${
                  active ? "bg-accent-600 text-white" : "bg-white/10 text-stone-200 hover:bg-white/15"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom,0px)] sm:hidden"
        aria-label="Tenant"
      >
        <ul className="grid grid-cols-4">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex h-14 items-center justify-center text-sm font-medium ${
                    active ? "text-accent-700" : "text-stone-500"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
