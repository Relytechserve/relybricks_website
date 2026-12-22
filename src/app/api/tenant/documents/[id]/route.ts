import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { isReadyTenant, requireReadyTenant } from "@/lib/tenant/api";
import { isVisibleTenantDocument } from "@/lib/tenant/documents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const tenant = await requireReadyTenant();
  if (!isReadyTenant(tenant)) return tenant;
  if (!tenant.tenancy) {
    return NextResponse.json({ ok: false, error: "No tenancy is linked." }, { status: 404 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Documents are unavailable." }, { status: 503 });
  }

  const { data: doc } = await supabase
    .from("property_documents")
    .select("id, storage_path, visible_to_tenant, category, tenancy_id, customer_property_id")
    .eq("id", params.id)
    .maybeSingle();

  if (
    !doc ||
    !isVisibleTenantDocument(
      {
        visible_to_tenant: Boolean(doc.visible_to_tenant),
        category: (doc.category as string | null) ?? null,
        tenancy_id: (doc.tenancy_id as string | null) ?? null,
        customer_property_id: String(doc.customer_property_id),
      },
      tenant.tenancy,
    )
  ) {
    return NextResponse.json({ ok: false, error: "Document not found." }, { status: 404 });
  }

  const { data, error } = await supabase.storage
    .from("property-documents")
    .createSignedUrl(String(doc.storage_path), 120);

  if (error || !data?.signedUrl) {
    return NextResponse.json({ ok: false, error: "Could not open the document." }, { status: 500 });
  }

  return NextResponse.redirect(data.signedUrl);
}
