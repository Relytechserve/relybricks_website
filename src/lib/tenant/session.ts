import "server-only";

import { cache } from "react";
import { createServerSupabaseClient, createServiceSupabaseClient } from "@/lib/supabase-server";
import { pickCurrentTenancy, tenancyAccess, type TenancyAccess } from "@/lib/tenant/access";
import type { TenantDocumentRow } from "@/lib/tenant/documents";
import type { RentConfirmationStatus } from "@/lib/tenant/rent";

export type TenantRow = {
  id: string;
  organization_id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  activated_at: string | null;
  password_set_at: string | null;
};

export type TenancyRow = {
  id: string;
  organization_id: string;
  customer_property_id: string;
  tenant_id: string;
  start_date: string | null;
  end_date: string | null;
  move_in_date: string | null;
  key_handover_date: string | null;
  rent_amount: number | null;
  rent_due_day: number | null;
  deposit_amount: number | null;
  lock_in_months: number | null;
  notice_months: number | null;
  status: string;
  ended_at: string | null;
  deposit_settled_at: string | null;
  read_only_until: string | null;
  updated_at: string | null;
};

export type PropertySummary = {
  id: string;
  full_address: string | null;
  city: string | null;
  area: string | null;
  property_type: string | null;
  property_bhk: string | null;
};

export type RentConfirmationRow = {
  id: string;
  tenancy_id: string;
  period_month: string;
  amount: number | null;
  utr_reference: string | null;
  screenshot_path: string | null;
  status: RentConfirmationStatus;
  submitted_at: string;
  verified_at: string | null;
  receipt_path: string | null;
};

export type TenantPortalContext =
  | { kind: "unauthenticated" }
  | { kind: "unavailable" }
  | { kind: "wrong_portal"; role: string | null }
  | { kind: "not_tenant" }
  | { kind: "expired"; tenant: TenantRow }
  | {
      kind: "ready";
      userId: string;
      tenant: TenantRow;
      tenancy: TenancyRow | null;
      access: TenancyAccess;
      property: PropertySummary | null;
    };

const TENANT_COLUMNS =
  "id, organization_id, auth_user_id, full_name, email, phone, whatsapp, activated_at, password_set_at";
const TENANCY_COLUMNS =
  "id, organization_id, customer_property_id, tenant_id, start_date, end_date, move_in_date, key_handover_date, rent_amount, rent_due_day, deposit_amount, lock_in_months, notice_months, status, ended_at, deposit_settled_at, read_only_until, updated_at";

async function loadProperty(propertyId: string): Promise<PropertySummary | null> {
  const service = createServiceSupabaseClient();
  if (!service) return null;
  const { data } = await service
    .from("customer_properties")
    .select("id, full_address, city, area, property_type, property_bhk")
    .eq("id", propertyId)
    .maybeSingle();
  return (data as PropertySummary | null) ?? null;
}

export const getTenantPortalContext = cache(async (): Promise<TenantPortalContext> => {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { kind: "unavailable" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { kind: "unauthenticated" };

  const [profileRes, tenantRes] = await Promise.all([
    supabase.from("profiles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("tenants").select(TENANT_COLUMNS).eq("auth_user_id", user.id).maybeSingle(),
  ]);

  const role = (profileRes.data?.role as string | undefined) ?? null;
  const tenant = (tenantRes.data as TenantRow | null) ?? null;

  if (!tenant) {
    if (role === "customer" || role === "admin") {
      return { kind: "wrong_portal", role };
    }
    return { kind: "not_tenant" };
  }

  const { data: tenancyRows } = await supabase
    .from("tenancies")
    .select(TENANCY_COLUMNS)
    .eq("tenant_id", tenant.id)
    .order("updated_at", { ascending: false });

  const tenancies = (tenancyRows ?? []) as TenancyRow[];
  const tenancy = pickCurrentTenancy(tenancies);
  if (!tenancy) {
    return {
      kind: "ready",
      userId: user.id,
      tenant,
      tenancy: null,
      access: "full",
      property: null,
    };
  }

  const access = tenancyAccess(tenancy);
  if (access === "expired") {
    return { kind: "expired", tenant };
  }

  const property = await loadProperty(tenancy.customer_property_id);
  return {
    kind: "ready",
    userId: user.id,
    tenant,
    tenancy,
    access,
    property,
  };
});

export async function stampTenantActivated(authUserId: string): Promise<void> {
  const service = createServiceSupabaseClient();
  if (!service) return;
  await service
    .from("tenants")
    .update({ activated_at: new Date().toISOString() })
    .eq("auth_user_id", authUserId)
    .is("activated_at", null);
}

export async function stampTenantPasswordSet(authUserId: string): Promise<void> {
  const service = createServiceSupabaseClient();
  if (!service) return;
  await service
    .from("tenants")
    .update({ password_set_at: new Date().toISOString() })
    .eq("auth_user_id", authUserId);
}

export async function loadRentConfirmations(tenancyId: string): Promise<RentConfirmationRow[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("rent_confirmations")
    .select(
      "id, tenancy_id, period_month, amount, utr_reference, screenshot_path, status, submitted_at, verified_at, receipt_path",
    )
    .eq("tenancy_id", tenancyId)
    .order("period_month", { ascending: false });
  return (data ?? []) as RentConfirmationRow[];
}

export async function loadTenantDocuments(
  propertyId: string,
  tenancyId: string,
): Promise<TenantDocumentRow[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("property_documents")
    .select("id, file_name, storage_path, file_size, content_type, created_at, category, tenancy_id, customer_property_id, visible_to_tenant")
    .eq("customer_property_id", propertyId)
    .eq("visible_to_tenant", true)
    .order("created_at", { ascending: false });

  return ((data ?? []) as Array<TenantDocumentRow & { customer_property_id: string; visible_to_tenant: boolean }>)
    .filter((doc) => (doc.category ?? "other") !== "bgv")
    .filter((doc) => doc.tenancy_id == null || doc.tenancy_id === tenancyId)
    .map(({ customer_property_id: _propertyId, visible_to_tenant: _visible, ...doc }) => doc);
}
