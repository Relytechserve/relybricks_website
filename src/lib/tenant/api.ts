import "server-only";

import { NextResponse } from "next/server";
import { getTenantPortalContext, type TenantPortalContext } from "@/lib/tenant/session";

export async function requireReadyTenant(): Promise<
  Extract<TenantPortalContext, { kind: "ready" }> | NextResponse
> {
  const context = await getTenantPortalContext();
  if (context.kind === "unauthenticated") {
    return NextResponse.json({ ok: false, error: "Please sign in." }, { status: 401 });
  }
  if (context.kind !== "ready") {
    return NextResponse.json({ ok: false, error: "Tenant access is not available." }, { status: 403 });
  }
  return context;
}

export function isReadyTenant(
  value: Extract<TenantPortalContext, { kind: "ready" }> | NextResponse,
): value is Extract<TenantPortalContext, { kind: "ready" }> {
  return !(value instanceof NextResponse);
}
