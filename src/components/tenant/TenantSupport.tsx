import TenantBrand from "@/components/tenant/TenantBrand";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/contact";

export default function TenantSupport({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(4rem+env(safe-area-inset-bottom,0px))] text-center">
      <div className="flex justify-center">
        <TenantBrand href="/tenant/login" />
      </div>
      <p className="mt-6 font-display text-2xl font-semibold text-stone-900">RelyBricks Tenant Portal</p>
      <p className="mt-4 text-stone-600">{message}</p>
      <p className="mt-6 text-sm text-stone-600">
        Contact{" "}
        <a className="font-medium text-accent-700 underline" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>{" "}
        or{" "}
        <a className="font-medium text-accent-700 underline" href={CONTACT_PHONE_TEL}>
          {CONTACT_PHONE_DISPLAY}
        </a>
        .
      </p>
    </div>
  );
}
