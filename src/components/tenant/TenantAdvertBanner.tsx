import Link from "next/link";
import {
  TENANT_LOGIN_ADVERT_BANNER,
  type TenantLoginAdvertBanner,
} from "@/lib/tenant/login-promos";

export default function TenantAdvertBanner({
  banner = TENANT_LOGIN_ADVERT_BANNER,
}: {
  banner?: TenantLoginAdvertBanner;
}) {
  return (
    <aside className="overflow-hidden rounded-3xl border border-accent-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 bg-[linear-gradient(90deg,#fff7e8_0%,#ffffff_48%,#f8fafc_100%)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700">
            {banner.eyebrow}
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-stone-900 sm:text-xl">
            {banner.title}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">{banner.body}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <span className="rounded-full border border-accent-200 bg-white px-3 py-1 text-xs font-medium text-stone-600">
            {banner.sizeLabel}
          </span>
          <Link
            href={banner.href}
            className="inline-flex rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            {banner.ctaLabel}
          </Link>
        </div>
      </div>
    </aside>
  );
}
