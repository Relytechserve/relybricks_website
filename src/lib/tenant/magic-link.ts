import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { RESEND_EMAILS_ENDPOINT } from "@/lib/pricing-breakdown-email";
import { getSiteUrl } from "@/lib/site";
import { createServiceSupabaseClient } from "@/lib/supabase-server";
import { pickCurrentTenancy } from "@/lib/tenant/access";
import { firstNameFromFullName } from "@/lib/tenant/format";
import {
  TENANT_MAGIC_LINK_REPLY_TO,
  buildTenantMagicLinkEmail,
  tenantMagicLinkFromEmail,
} from "@/lib/tenant/magic-link-email";
import type { PropertySummary, TenancyRow, TenantRow } from "@/lib/tenant/session";

export const TENANT_MAGIC_LINK_SUCCESS =
  "If your email is linked to a Relybricks tenancy, we've sent a sign-in link to your inbox.";

export const TENANT_MAGIC_LINK_UNAVAILABLE =
  "Sign-in is temporarily unavailable. Please try again shortly.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TENANT_COLUMNS =
  "id, organization_id, auth_user_id, full_name, email, phone, whatsapp, activated_at, password_set_at";
const TENANCY_COLUMNS =
  "id, organization_id, customer_property_id, tenant_id, start_date, end_date, move_in_date, key_handover_date, rent_amount, rent_due_day, deposit_amount, lock_in_months, notice_months, status, ended_at, deposit_settled_at, read_only_until, updated_at";

export function normalizeTenantEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

export function escapeIlikeExact(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export function tenantMagicLinkRedirectTo(): string {
  return `${getSiteUrl()}/tenant/auth/callback?next=/tenant`;
}

export function tenantMagicLinkSignInUrl(hashedToken: string, type = "magiclink"): string {
  const url = new URL("/tenant/auth/callback", getSiteUrl());
  url.searchParams.set("token_hash", hashedToken);
  url.searchParams.set("type", type);
  url.searchParams.set("next", "/tenant");
  return url.toString();
}

function propertyLabel(property: PropertySummary | null): string | null {
  if (!property) return null;
  const address = property.full_address?.trim();
  if (address) return address;
  const parts = [property.area, property.city].map((part) => part?.trim()).filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

async function findTenantByEmail(
  service: SupabaseClient,
  email: string,
): Promise<TenantRow | null> {
  const { data, error } = await service
    .from("tenants")
    .select(TENANT_COLUMNS)
    .ilike("email", escapeIlikeExact(email));

  if (error) {
    console.error("Tenant magic link lookup failed.", error.message);
    return null;
  }

  const matches = ((data ?? []) as TenantRow[]).filter(
    (row) => (row.email ?? "").trim().toLowerCase() === email,
  );
  if (matches.length === 0) return null;
  return matches.find((row) => row.auth_user_id) ?? matches[0];
}

async function loadTenantPropertyLabel(
  service: SupabaseClient,
  tenantId: string,
): Promise<string | null> {
  const { data } = await service
    .from("tenancies")
    .select(TENANCY_COLUMNS)
    .eq("tenant_id", tenantId)
    .order("updated_at", { ascending: false });

  const tenancy = pickCurrentTenancy((data ?? []) as TenancyRow[]);
  if (!tenancy) return null;

  const { data: property } = await service
    .from("customer_properties")
    .select("id, full_address, city, area, property_type, property_bhk")
    .eq("id", tenancy.customer_property_id)
    .maybeSingle();

  return propertyLabel((property as PropertySummary | null) ?? null);
}

async function sendTenantMagicLinkEmail(input: {
  to: string;
  tenantName: string | null;
  propertyLabel: string | null;
  signInUrl: string;
  otpCode: string | null;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("Tenant magic link email skipped: RESEND_API_KEY is not set.");
    return false;
  }

  const content = buildTenantMagicLinkEmail({
    tenantName: input.tenantName,
    propertyLabel: input.propertyLabel,
    signInUrl: input.signInUrl,
    otpCode: input.otpCode,
  });

  try {
    const response = await fetch(RESEND_EMAILS_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: tenantMagicLinkFromEmail(),
        to: [input.to],
        reply_to: TENANT_MAGIC_LINK_REPLY_TO,
        subject: content.subject,
        html: content.html,
        text: content.text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Tenant magic link email could not be sent via Resend.", response.status, detail);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Tenant magic link email could not be sent via Resend.", error);
    return false;
  }
}

export type TenantMagicLinkResult =
  | { ok: true; message: string }
  | { ok: false; status: number; error: string };

export async function requestTenantMagicLink(email: string): Promise<TenantMagicLinkResult> {
  const service = createServiceSupabaseClient();
  if (!service) {
    return { ok: false, status: 503, error: TENANT_MAGIC_LINK_UNAVAILABLE };
  }

  const tenant = await findTenantByEmail(service, email);
  if (!tenant) {
    return { ok: true, message: TENANT_MAGIC_LINK_SUCCESS };
  }

  const redirectTo = tenantMagicLinkRedirectTo();
  const { data, error } = await service.auth.admin.generateLink({
    type: "magiclink",
    email: tenant.email?.trim() || email,
    options: { redirectTo },
  });

  if (error || !data?.properties) {
    console.error("Tenant magic link could not be generated.", error?.message);
    return { ok: true, message: TENANT_MAGIC_LINK_SUCCESS };
  }

  const hashedToken = data.properties.hashed_token?.trim();
  const actionLink = data.properties.action_link?.trim();
  const verificationType = data.properties.verification_type?.trim() || "magiclink";
  const signInUrl = hashedToken
    ? tenantMagicLinkSignInUrl(hashedToken, verificationType)
    : actionLink;

  if (!signInUrl) {
    console.error("Tenant magic link generation returned no sign-in URL.");
    return { ok: true, message: TENANT_MAGIC_LINK_SUCCESS };
  }

  const sent = await sendTenantMagicLinkEmail({
    to: email,
    tenantName: firstNameFromFullName(tenant.full_name, ""),
    propertyLabel: await loadTenantPropertyLabel(service, tenant.id),
    signInUrl,
    otpCode: data.properties.email_otp?.trim() || null,
  });

  if (!sent) {
    return { ok: false, status: 503, error: TENANT_MAGIC_LINK_UNAVAILABLE };
  }

  return { ok: true, message: TENANT_MAGIC_LINK_SUCCESS };
}
