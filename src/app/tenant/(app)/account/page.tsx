import AccountPasswordForm from "@/components/tenant/AccountPasswordForm";
import TenantInstallApp from "@/components/tenant/TenantInstallApp";
import { getTenantPortalContext } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

export default async function TenantAccountPage() {
  const context = await getTenantPortalContext();
  if (context.kind !== "ready") return null;

  const { tenant } = context;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-stone-900">Account</h1>
        <p className="mt-1 text-sm text-stone-600">Your contact details on file with RelyBricks.</p>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-stone-500">Name</dt>
            <dd className="font-medium text-stone-900">{tenant.full_name}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Email</dt>
            <dd className="font-medium text-stone-900">{tenant.email || "—"}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Phone</dt>
            <dd className="font-medium text-stone-900">{tenant.phone || "—"}</dd>
          </div>
          <div>
            <dt className="text-stone-500">WhatsApp</dt>
            <dd className="font-medium text-stone-900">{tenant.whatsapp || "—"}</dd>
          </div>
        </dl>
      </section>

      <TenantInstallApp />

      <AccountPasswordForm hasPassword={Boolean(tenant.password_set_at)} />
    </div>
  );
}
