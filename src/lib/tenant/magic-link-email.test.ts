import { describe, expect, it } from "vitest";
import {
  DEFAULT_TENANT_MAGIC_LINK_FROM,
  TENANT_MAGIC_LINK_LOGO_URL,
  TENANT_MAGIC_LINK_SUBJECT,
  buildTenantMagicLinkEmail,
  tenantMagicLinkFromEmail,
} from "./magic-link-email";

describe("buildTenantMagicLinkEmail", () => {
  it("personalises the greeting and property, and keeps the logo visible", () => {
    const content = buildTenantMagicLinkEmail({
      tenantName: "Priya",
      propertyLabel: "12 Lake View, Adyar, Chennai",
      signInUrl: "https://relybricks.com/tenant/auth/callback?token_hash=abc&type=magiclink&next=/tenant",
      otpCode: "123456",
    });

    expect(content.subject).toBe(TENANT_MAGIC_LINK_SUBJECT);
    expect(content.html).toContain("Hi Priya,");
    expect(content.html).toContain("for 12 Lake View, Adyar, Chennai");
    expect(content.html).toContain(TENANT_MAGIC_LINK_LOGO_URL);
    expect(content.html).toContain("Sign in to Tenant Portal");
    expect(content.html).toContain("#0f172a");
    expect(content.html).toContain("#e18f0a");
    expect(content.html).toContain("123456");
    expect(content.html).toContain("info@relybricks.com");
    expect(content.html).toContain("+91 99520 04948");
    expect(content.text).toContain("Hi Priya,");
    expect(content.text).toContain("https://relybricks.com/tenant/auth/callback?token_hash=abc");
  });

  it("escapes HTML in the tenant name, property, and sign-in URL", () => {
    const content = buildTenantMagicLinkEmail({
      tenantName: `Priya <script>alert("x")</script>`,
      propertyLabel: `Adyar & "Besant" <Nagar>`,
      signInUrl: `https://relybricks.com/tenant/auth/callback?token_hash=abc"><script>`,
      otpCode: null,
    });

    expect(content.html).toContain("Hi Priya &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;,");
    expect(content.html).toContain("Adyar &amp; &quot;Besant&quot; &lt;Nagar&gt;");
    expect(content.html).not.toContain("<script>alert");
    expect(content.html).toContain("token_hash=abc&quot;&gt;&lt;script&gt;");
  });

  it("defaults the from address to the branded Relybricks sender", () => {
    const original = process.env.RESEND_FROM_EMAIL;
    delete process.env.RESEND_FROM_EMAIL;
    expect(tenantMagicLinkFromEmail()).toBe(DEFAULT_TENANT_MAGIC_LINK_FROM);
    if (original === undefined) delete process.env.RESEND_FROM_EMAIL;
    else process.env.RESEND_FROM_EMAIL = original;
  });
});
