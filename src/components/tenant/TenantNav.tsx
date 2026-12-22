"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-accent-700">RelyBricks</p>
            <p className="font-display text-lg font-semibold text-stone-900">Hi {firstName}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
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
                  active ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white sm:hidden"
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
