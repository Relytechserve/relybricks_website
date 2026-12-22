import Link from "next/link";
import TenantInstallBanner from "@/components/tenant/TenantInstallBanner";
import {
  currentPeriodMonth,
  daysUntil,
  firstNameFromFullName,
  formatInr,
  formatIstDate,
  ordinalDay,
  propertyLabel,
} from "@/lib/tenant/format";
import { rentStatusLabel } from "@/lib/tenant/rent";
import { getTenantPortalContext, loadRentConfirmations } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

export default async function TenantHomePage() {
  const context = await getTenantPortalContext();
  if (context.kind !== "ready") {
    return null;
  }

  const firstName = firstNameFromFullName(context.tenant.full_name);
  const tenancy = context.tenancy;
  const property = propertyLabel(context.property);
  const confirmations = tenancy ? await loadRentConfirmations(tenancy.id) : [];
  const currentMonth = currentPeriodMonth();
  const currentRent = confirmations.find((row) => row.period_month === currentMonth) ?? null;
  const remaining = daysUntil(tenancy?.end_date ?? null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-stone-900">Welcome, {firstName}</h1>
        <p className="mt-1 text-sm text-stone-600">Your lease, rent, and shared documents in one place.</p>
      </div>

      <TenantInstallBanner />

      {!tenancy ? (
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-lg font-semibold text-stone-900">No active tenancy yet</h2>
          <p className="mt-2 text-sm text-stone-600">
            RelyBricks will show your lease here once your tenancy is linked.
          </p>
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-700">Lease summary</p>
            <h2 className="mt-1 font-display text-xl font-semibold text-stone-900">{property.title}</h2>
            <p className="mt-1 text-sm text-stone-600">{property.address}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-stone-500">Monthly rent</dt>
                <dd className="font-semibold text-stone-900">{formatInr(tenancy.rent_amount)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Rent due</dt>
                <dd className="font-semibold text-stone-900">
                  {tenancy.rent_due_day ? `Due ${ordinalDay(tenancy.rent_due_day)} of every month` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Security deposit</dt>
                <dd className="font-semibold text-stone-900">{formatInr(tenancy.deposit_amount)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Renewal countdown</dt>
                <dd className="font-semibold text-stone-900">
                  {remaining == null
                    ? "—"
                    : remaining < 0
                      ? "Lease end date has passed"
                      : `${remaining} day${remaining === 1 ? "" : "s"} left`}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Lease start</dt>
                <dd className="font-semibold text-stone-900">{formatIstDate(tenancy.start_date)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Lease end</dt>
                <dd className="font-semibold text-stone-900">{formatIstDate(tenancy.end_date)}</dd>
              </div>
            </dl>
          </section>

          <section
            className={`rounded-2xl border p-5 ${
              currentRent?.status === "verified"
                ? "border-emerald-200 bg-emerald-50"
                : currentRent?.status === "rejected"
                  ? "border-red-200 bg-red-50"
                  : currentRent?.status === "submitted"
                    ? "border-amber-200 bg-amber-50"
                    : "border-stone-200 bg-white"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">This month’s rent</p>
            <p className="mt-1 font-display text-lg font-semibold text-stone-900">
              {rentStatusLabel(currentRent?.status ?? null)}
            </p>
            {context.access === "full" && (!currentRent || currentRent.status === "rejected") ? (
              <Link
                href="/tenant/rent"
                className="mt-4 inline-flex rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-500"
              >
                Confirm Rent Payment
              </Link>
            ) : (
              <Link href="/tenant/rent" className="mt-4 inline-flex text-sm font-medium text-accent-700 underline">
                View rent history
              </Link>
            )}
          </section>
        </>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/tenant/rent" className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-accent-300">
          <p className="font-semibold text-stone-900">Confirm Rent Payment</p>
          <p className="mt-1 text-sm text-stone-600">Upload UTR and payment proof.</p>
        </Link>
        <Link
          href="/tenant/documents"
          className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-accent-300"
        >
          <p className="font-semibold text-stone-900">Agreement & Move-in Documents</p>
          <p className="mt-1 text-sm text-stone-600">Lease, inventory, and shared files.</p>
        </Link>
        <Link
          href="/tenant/account"
          className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-accent-300"
        >
          <p className="font-semibold text-stone-900">Account & Password</p>
          <p className="mt-1 text-sm text-stone-600">Contact details and sign-in options.</p>
        </Link>
      </div>
    </div>
  );
}
