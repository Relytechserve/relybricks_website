import Link from "next/link";
import { notFound } from "next/navigation";
import { formatInr, formatIstDate, formatPeriodMonth, propertyLabel } from "@/lib/tenant/format";
import { getTenantPortalContext, loadRentConfirmations } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

export default async function TenantReceiptPage({ params }: { params: { id: string } }) {
  const context = await getTenantPortalContext();
  if (context.kind !== "ready") return null;
  if (!context.tenancy) notFound();

  const confirmations = await loadRentConfirmations(context.tenancy.id);
  const row = confirmations.find((item) => item.id === params.id);
  if (!row || row.status !== "verified") notFound();

  const property = propertyLabel(context.property);

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 print:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent-700">RelyBricks rent confirmation</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-stone-900">
        {formatPeriodMonth(row.period_month)}
      </h1>
      <p className="mt-1 text-sm text-stone-600">{property.address}</p>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">Tenant</dt>
          <dd className="font-medium text-stone-900">{context.tenant.full_name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">Amount</dt>
          <dd className="font-medium text-stone-900">{formatInr(row.amount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">UTR</dt>
          <dd className="font-medium text-stone-900">{row.utr_reference || "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">Verified</dt>
          <dd className="font-medium text-stone-900">{formatIstDate(row.verified_at)}</dd>
        </div>
      </dl>
      <p className="mt-6 text-sm text-stone-600">
        This summary is shown because a receipt file has not been attached yet. RelyBricks has marked the payment as verified.
      </p>
      <Link href="/tenant/rent" className="mt-6 inline-flex text-sm font-medium text-accent-700 underline print:hidden">
        Back to rent
      </Link>
    </article>
  );
}
