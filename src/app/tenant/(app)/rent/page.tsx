import Link from "next/link";
import RentConfirmForm from "@/components/tenant/RentConfirmForm";
import { formatInr, formatIstDate, formatPeriodMonth } from "@/lib/tenant/format";
import { rentHistoryBadge } from "@/lib/tenant/rent";
import { getTenantPortalContext, loadRentConfirmations } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

export default async function TenantRentPage() {
  const context = await getTenantPortalContext();
  if (context.kind !== "ready") return null;

  const tenancy = context.tenancy;
  const confirmations = tenancy ? await loadRentConfirmations(tenancy.id) : [];
  const lockedMonths = confirmations
    .filter((row) => row.status === "submitted" || row.status === "verified")
    .map((row) => row.period_month);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-stone-900">Rent</h1>
        <p className="mt-1 text-sm text-stone-600">Confirm payments and download verified receipts.</p>
      </div>

      {tenancy ? (
        <RentConfirmForm
          defaultAmount={tenancy.rent_amount}
          lockedMonths={lockedMonths}
          disabled={context.access !== "full"}
        />
      ) : (
        <p className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
          No tenancy is linked yet, so rent confirmation is unavailable.
        </p>
      )}

      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <h2 className="font-display text-lg font-semibold text-stone-900">Rent history</h2>
        {confirmations.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No rent confirmations yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {confirmations.map((row) => (
              <li key={row.id} className="rounded-xl border border-stone-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-stone-900">{formatPeriodMonth(row.period_month)}</p>
                    <p className="text-sm text-stone-600">
                      {formatInr(row.amount)} · {row.utr_reference || "No UTR"}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">Submitted {formatIstDate(row.submitted_at)}</p>
                  </div>
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700">
                    {rentHistoryBadge(row.status)}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {row.screenshot_path ? (
                    <a
                      href={`/api/tenant/rent-files/${row.id}?kind=proof`}
                      className="font-medium text-accent-700 underline"
                    >
                      View proof
                    </a>
                  ) : null}
                  {row.status === "verified" ? (
                    row.receipt_path ? (
                      <a
                        href={`/api/tenant/rent-files/${row.id}?kind=receipt`}
                        className="font-medium text-accent-700 underline"
                      >
                        Download receipt
                      </a>
                    ) : (
                      <Link href={`/tenant/rent/receipt/${row.id}`} className="font-medium text-accent-700 underline">
                        View confirmation
                      </Link>
                    )
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
