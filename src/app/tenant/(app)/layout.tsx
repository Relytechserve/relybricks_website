import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import ReadOnlyBanner from "@/components/tenant/ReadOnlyBanner";
import TenantNav from "@/components/tenant/TenantNav";
import TenantSupport from "@/components/tenant/TenantSupport";
import WrongPortalNotice from "@/components/tenant/WrongPortalNotice";
import { firstNameFromFullName } from "@/lib/tenant/format";
import { getTenantPortalContext, stampTenantActivated } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

export default async function TenantAppLayout({ children }: { children: ReactNode }) {
  const context = await getTenantPortalContext();

  if (context.kind === "unauthenticated") {
    redirect("/tenant/login");
  }

  if (context.kind === "unavailable") {
    return (
      <TenantSupport message="The tenant portal is temporarily unavailable while we update our systems." />
    );
  }

  if (context.kind === "wrong_portal") {
    return <WrongPortalNotice role={context.role} />;
  }

  if (context.kind === "not_tenant") {
    return (
      <TenantSupport message="This account is not linked to a RelyBricks tenancy yet. Ask the team to resend your invite." />
    );
  }

  if (context.kind === "expired") {
    return (
      <TenantSupport message="Your post-move-out access window has ended. RelyBricks can still help if you need a document or receipt." />
    );
  }

  if (!context.tenant.activated_at) {
    await stampTenantActivated(context.userId);
  }

  return (
    <div className="min-h-screen pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:pb-8">
      <TenantNav firstName={firstNameFromFullName(context.tenant.full_name)} />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        {context.access === "read_only" ? <ReadOnlyBanner /> : null}
        {children}
      </div>
    </div>
  );
}
