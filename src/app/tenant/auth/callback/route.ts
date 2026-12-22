import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isRecoveryOtpType } from "@/lib/recovery-link";
import { createServiceSupabaseClient } from "@/lib/supabase-server";
import { safeTenantNextPath } from "@/lib/tenant/access";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

async function stampActivated(userId: string) {
  const service = createServiceSupabaseClient();
  if (!service) return;
  await service
    .from("tenants")
    .update({ activated_at: new Date().toISOString() })
    .eq("auth_user_id", userId)
    .is("activated_at", null);
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = safeTenantNextPath(searchParams.get("next"));
  const successUrl = `${origin}${next}`;
  const failureUrl = `${origin}/tenant/login?error=auth`;

  const hasCode = Boolean(code);
  const hasOtp = Boolean(tokenHash && isRecoveryOtpType(type));
  if (!hasCode && !hasOtp) {
    return NextResponse.redirect(failureUrl);
  }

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

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(failureUrl);
  } else if (tokenHash && isRecoveryOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) return NextResponse.redirect(failureUrl);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await stampActivated(user.id);
  }

  return response;
}
