import { NextResponse } from "next/server";
import { isRecoveryOtpType } from "@/lib/recovery-link";
import { safeTenantNextPath } from "@/lib/tenant/access";
import {
  createTenantCallbackSupabase,
  stampTenantActivatedFromCallback,
  tenantCallbackSuccessUrl,
} from "@/lib/tenant/auth-callback-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function hashSessionPage(nextPath: string): string {
  const next = JSON.stringify(nextPath);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Signing in | Relybricks Tenant Portal</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background:#f8fafc; color:#0f172a; font-family: ui-sans-serif, system-ui, sans-serif; }
    main { max-width: 28rem; padding: 2rem; text-align: center; }
    p { color:#475569; }
  </style>
</head>
<body>
  <main>
    <img src="/images/logo.png" alt="RPM Relybricks Property Management" width="180" height="65" style="display:block; margin:0 auto 12px auto; height:48px; width:auto;">
    <p style="letter-spacing:.12em; text-transform:uppercase; font-size:12px; font-weight:700; color:#b66f07;">Relybricks Property Management · Tenant Portal</p>
    <h1 style="font-size:1.5rem; margin:0.5rem 0;">Signing you in…</h1>
    <p>Please wait while we open your tenant portal.</p>
    <noscript><p><a href="/tenant/login">Continue to tenant sign in</a></p></noscript>
  </main>
  <script>
    (function () {
      var nextPath = ${next};
      var params = new URLSearchParams(location.hash.charAt(0) === "#" ? location.hash.slice(1) : "");
      new URLSearchParams(location.search).forEach(function (value, key) { params.set(key, value); });
      var access = params.get("access_token");
      var refresh = params.get("refresh_token");
      var error = params.get("error") || params.get("error_code") || params.get("error_description");
      function fail() { location.replace("/tenant/login?error=auth"); }
      if (error || !access || !refresh) { fail(); return; }
      fetch("/api/tenant/auth/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ access_token: access, refresh_token: refresh, next: nextPath })
      }).then(function (response) { return response.json().then(function (body) { return { ok: response.ok, body: body }; }); })
        .then(function (result) {
          if (!result.ok || !result.body || !result.body.ok) { fail(); return; }
          location.replace(result.body.next || nextPath);
        })
        .catch(fail);
    })();
  </script>
</body>
</html>`;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = safeTenantNextPath(searchParams.get("next"));
  const successUrl = tenantCallbackSuccessUrl(origin, next);
  const failureUrl = `${origin}/tenant/login?error=auth`;

  const hasCode = Boolean(code);
  const hasOtp = Boolean(tokenHash && isRecoveryOtpType(type));
  if (!hasCode && !hasOtp) {
    return new NextResponse(hashSessionPage(next), {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const { supabase, getResponse } = await createTenantCallbackSupabase(successUrl);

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
    await stampTenantActivatedFromCallback(user.id);
  }

  return getResponse();
}
