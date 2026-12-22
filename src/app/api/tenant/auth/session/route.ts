import { NextResponse } from "next/server";
import { isAllowedEnquiryOrigin } from "@/lib/enquiry-origin";
import { safeTenantNextPath } from "@/lib/tenant/access";
import {
  createTenantCallbackSupabase,
  stampTenantActivatedFromCallback,
  tenantCallbackSuccessUrl,
} from "@/lib/tenant/auth-callback-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAllowedEnquiryOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  let body: { access_token?: unknown; refresh_token?: unknown; next?: unknown };
  try {
    body = (await request.json()) as {
      access_token?: unknown;
      refresh_token?: unknown;
      next?: unknown;
    };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const accessToken = typeof body.access_token === "string" ? body.access_token.trim() : "";
  const refreshToken = typeof body.refresh_token === "string" ? body.refresh_token.trim() : "";
  if (!accessToken || !refreshToken) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const next = safeTenantNextPath(typeof body.next === "string" ? body.next : "/tenant");
  const successUrl = tenantCallbackSuccessUrl(origin, next);
  const { supabase, applyCookies } = await createTenantCallbackSupabase(successUrl);

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (error) {
    return NextResponse.json({ ok: false, error: "That sign-in link could not be completed." }, { status: 401 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await stampTenantActivatedFromCallback(user.id);
  }

  const response = NextResponse.json({ ok: true, next });
  return applyCookies(response);
}
