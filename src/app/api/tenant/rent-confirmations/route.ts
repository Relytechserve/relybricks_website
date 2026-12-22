import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { isPeriodMonth } from "@/lib/tenant/format";
import { isReadyTenant, requireReadyTenant } from "@/lib/tenant/api";
import {
  canSubmitRentForMonth,
  isAllowedRentProof,
  rentProofExtension,
  rentProofStoragePath,
  type RentConfirmationStatus,
} from "@/lib/tenant/rent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const tenant = await requireReadyTenant();
  if (!isReadyTenant(tenant)) return tenant;
  if (!tenant.tenancy) {
    return NextResponse.json({ ok: false, error: "No tenancy is linked to this account." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Rent confirmation is unavailable." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid form submission." }, { status: 400 });
  }

  const periodMonth = String(formData.get("period_month") ?? "");
  const amountRaw = String(formData.get("amount") ?? "");
  const utr = String(formData.get("utr_reference") ?? "").trim();
  const proof = formData.get("proof");

  if (!isPeriodMonth(periodMonth)) {
    return NextResponse.json({ ok: false, error: "Choose a valid rent month." }, { status: 400 });
  }

  const amount = Number(amountRaw);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ ok: false, error: "Enter a valid rent amount." }, { status: 400 });
  }
  if (!utr) {
    return NextResponse.json({ ok: false, error: "Enter the UTR or payment reference." }, { status: 400 });
  }
  if (!(proof instanceof File)) {
    return NextResponse.json({ ok: false, error: "Attach a payment screenshot or PDF." }, { status: 400 });
  }
  if (!isAllowedRentProof(proof.type, proof.size)) {
    return NextResponse.json(
      { ok: false, error: "Upload a JPEG, PNG, WebP, or PDF smaller than 10MB." },
      { status: 400 },
    );
  }

  const extension = rentProofExtension(proof.type, proof.name);
  if (!extension) {
    return NextResponse.json({ ok: false, error: "Unsupported file type." }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("rent_confirmations")
    .select("id, status")
    .eq("tenancy_id", tenant.tenancy.id)
    .eq("period_month", periodMonth)
    .maybeSingle();

  const existingStatus = (existing?.status as RentConfirmationStatus | undefined) ?? null;
  const allowed = canSubmitRentForMonth(existingStatus, tenant.access);
  if (!allowed.ok) {
    return NextResponse.json({ ok: false, error: allowed.reason }, { status: 409 });
  }

  const storagePath = rentProofStoragePath({
    organizationId: tenant.tenancy.organization_id,
    propertyId: tenant.tenancy.customer_property_id,
    tenancyId: tenant.tenancy.id,
    periodMonth,
    timestamp: Date.now(),
    extension,
  });

  const bytes = Buffer.from(await proof.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from("rent-proofs").upload(storagePath, bytes, {
    contentType: proof.type,
    upsert: false,
  });
  if (uploadError) {
    return NextResponse.json({ ok: false, error: "Could not upload the payment proof." }, { status: 500 });
  }

  const payload = {
    organization_id: tenant.tenancy.organization_id,
    tenancy_id: tenant.tenancy.id,
    period_month: periodMonth,
    amount,
    utr_reference: utr,
    screenshot_path: storagePath,
    status: "submitted" as const,
    submitted_at: new Date().toISOString(),
    verified_by: null,
    verified_at: null,
    receipt_path: existingStatus === "rejected" ? null : undefined,
  };

  const { error: upsertError } = existing
    ? await supabase
        .from("rent_confirmations")
        .update({
          amount: payload.amount,
          utr_reference: payload.utr_reference,
          screenshot_path: payload.screenshot_path,
          status: "submitted",
          submitted_at: payload.submitted_at,
          verified_by: null,
          verified_at: null,
          receipt_path: null,
        })
        .eq("id", existing.id)
        .eq("tenancy_id", tenant.tenancy.id)
        .eq("status", "rejected")
    : await supabase.from("rent_confirmations").insert({
        organization_id: payload.organization_id,
        tenancy_id: payload.tenancy_id,
        period_month: payload.period_month,
        amount: payload.amount,
        utr_reference: payload.utr_reference,
        screenshot_path: payload.screenshot_path,
        status: "submitted",
        submitted_at: payload.submitted_at,
      });

  if (upsertError) {
    return NextResponse.json({ ok: false, error: "Could not save the rent confirmation." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
