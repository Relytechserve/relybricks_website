import { NextResponse } from "next/server";
import { isAllowedEnquiryOrigin } from "@/lib/enquiry-origin";
import {
  TENANT_MAGIC_LINK_SUCCESS,
  TENANT_MAGIC_LINK_UNAVAILABLE,
  normalizeTenantEmail,
  requestTenantMagicLink,
} from "@/lib/tenant/magic-link";
import {
  checkTenantMagicLinkRateLimit,
  tenantMagicLinkClientKey,
} from "@/lib/tenant/magic-link-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAllowedEnquiryOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  let body: { email?: unknown };
  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }

  const email = normalizeTenantEmail(body.email);
  if (!email) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }

  if (!checkTenantMagicLinkRateLimit(tenantMagicLinkClientKey(request), email)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  try {
    const result = await requestTenantMagicLink(email);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, message: result.message || TENANT_MAGIC_LINK_SUCCESS });
  } catch (error) {
    console.error("Tenant magic link request failed.", error);
    return NextResponse.json({ ok: false, error: TENANT_MAGIC_LINK_UNAVAILABLE }, { status: 503 });
  }
}
