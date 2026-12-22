import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/supabase-server";
import { safeTenantNextPath } from "@/lib/tenant/access";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

export async function stampTenantActivatedFromCallback(userId: string) {
  const service = createServiceSupabaseClient();
  if (!service) return;
  await service
    .from("tenants")
    .update({ activated_at: new Date().toISOString() })
    .eq("auth_user_id", userId)
    .is("activated_at", null);
}

export async function createTenantCallbackSupabase(successUrl: string) {
  const cookieStore = await cookies();
  const pendingCookies: CookieToSet[] = [];
  let response = NextResponse.redirect(successUrl);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value, options }) => {
            try {
              cookieStore.set(name, value, options);
            } catch {
              // Route-handler redirects keep cookies on the response below.
            }
            const existing = pendingCookies.findIndex((cookie) => cookie.name === name);
            if (existing >= 0) pendingCookies.splice(existing, 1);
            pendingCookies.push({ name, value, options });
          });
          response = NextResponse.redirect(successUrl);
          pendingCookies.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  return {
    supabase,
    getResponse() {
      return response;
    },
    applyCookies(target: NextResponse) {
      pendingCookies.forEach(({ name, value, options }) => {
        target.cookies.set(name, value, options);
      });
      return target;
    },
  };
}

export function tenantCallbackSuccessUrl(origin: string, next: string | null): string {
  return `${origin}${safeTenantNextPath(next)}`;
}
