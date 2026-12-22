import Link from "next/link";
import TenantBrand from "@/components/tenant/TenantBrand";

export default function WrongPortalNotice({ role }: { role: string | null }) {
  const owner = role === "customer";
  return (
    <div className="mx-auto max-w-md px-4 py-16 pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(4rem+env(safe-area-inset-bottom,0px))]">
      <TenantBrand href="/tenant/login" />
      <p className="mt-6 font-display text-2xl font-semibold text-stone-900">This is the tenant portal</p>
      <p className="mt-4 text-stone-600">
        {owner
          ? "You are signed in as a property owner. Tenant pages stay separate from the owner portal."
          : "This account is not linked to a tenant record. Use the owner portal if you manage properties with RelyBricks."}
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex rounded-xl bg-accent-600 px-5 py-3 text-sm font-semibold text-white hover:bg-accent-500"
      >
        Go to Owner Portal
      </Link>
    </div>
  );
}
