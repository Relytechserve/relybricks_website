import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { isReadyTenant, requireReadyTenant } from "@/lib/tenant/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const tenant = await requireReadyTenant();
  if (!isReadyTenant(tenant)) return tenant;
  if (!tenant.tenancy) {
    return NextResponse.json({ ok: false, error: "No tenancy is linked." }, { status: 404 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "File access is unavailable." }, { status: 503 });
  }

  const kind = new URL(request.url).searchParams.get("kind") === "receipt" ? "receipt" : "proof";
  const { data: row } = await supabase
    .from("rent_confirmations")
    .select("id, tenancy_id, status, screenshot_path, receipt_path")
    .eq("id", params.id)
    .eq("tenancy_id", tenant.tenancy.id)
    .maybeSingle();

  if (!row) {
    return NextResponse.json({ ok: false, error: "File not found." }, { status: 404 });
  }

  if (kind === "receipt" && row.status !== "verified") {
    return NextResponse.json({ ok: false, error: "Receipt is not ready yet." }, { status: 403 });
  }

  const path = kind === "receipt" ? row.receipt_path : row.screenshot_path;
  if (!path) {
    return NextResponse.json({ ok: false, error: "File not found." }, { status: 404 });
  }

  const buckets = kind === "receipt" ? (["rent-proofs", "property-documents"] as const) : (["rent-proofs"] as const);
  for (const bucket of buckets) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 120);
    if (!error && data?.signedUrl) {
      return NextResponse.redirect(data.signedUrl);
    }
  }

  return NextResponse.json({ ok: false, error: "Could not open the file." }, { status: 500 });
}
