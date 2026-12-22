import Image from "next/image";
import Link from "next/link";

type TenantBrandProps = {
  href?: string;
  tone?: "light" | "dark";
  compact?: boolean;
};

export default function TenantBrand({
  href = "/tenant/login",
  tone = "light",
  compact = false,
}: TenantBrandProps) {
  const dark = tone === "dark";

  return (
    <Link href={href} className="flex min-w-0 items-center gap-3">
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-xl ${
          dark ? "bg-white px-2 py-1.5 shadow-sm" : "bg-white"
        }`}
      >
        <Image
          src="/images/logo.png"
          alt="RPM Relybricks Property Management"
          width={220}
          height={80}
          className={`w-auto object-contain object-left ${compact ? "h-8 sm:h-9" : "h-10 sm:h-12"}`}
          priority
        />
      </span>
      <span className="min-w-0">
        <span
          className={`block truncate font-display text-sm font-semibold leading-tight sm:text-base ${
            dark ? "text-white" : "text-stone-900"
          }`}
        >
          Relybricks Property Management
        </span>
        <span
          className={`block truncate text-xs font-medium uppercase tracking-[0.14em] ${
            dark ? "text-accent-300" : "text-accent-700"
          }`}
        >
          Tenant Portal
        </span>
      </span>
    </Link>
  );
}
