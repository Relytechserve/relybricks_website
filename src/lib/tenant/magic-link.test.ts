import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const generateLink = vi.fn();
const from = vi.fn();

vi.mock("@/lib/supabase-server", () => ({
  createServiceSupabaseClient: () => ({
    from,
    auth: { admin: { generateLink } },
  }),
}));

import { RESEND_EMAILS_ENDPOINT } from "@/lib/pricing-breakdown-email";
import {
  TENANT_MAGIC_LINK_SUCCESS,
  escapeIlikeExact,
  normalizeTenantEmail,
  requestTenantMagicLink,
  tenantMagicLinkSignInUrl,
} from "./magic-link";

function tenantQuery(rows: unknown[]) {
  return {
    select: () => ({
      ilike: async () => ({ data: rows, error: null }),
      eq: () => ({
        order: async () => ({ data: [], error: null }),
        maybeSingle: async () => ({ data: null, error: null }),
      }),
    }),
  };
}

describe("normalizeTenantEmail", () => {
  it("trims and lowercases a valid email", () => {
    expect(normalizeTenantEmail("  Priya@Example.COM ")).toBe("priya@example.com");
  });

  it("rejects invalid emails", () => {
    expect(normalizeTenantEmail("not-an-email")).toBeNull();
    expect(normalizeTenantEmail("")).toBeNull();
  });
});

describe("escapeIlikeExact", () => {
  it("escapes LIKE wildcards in email addresses", () => {
    expect(escapeIlikeExact("priya_k@example.com")).toBe("priya\\_k@example.com");
  });
});

describe("requestTenantMagicLink", () => {
  const originalApiKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    generateLink.mockReset();
    from.mockReset();
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.RESEND_FROM_EMAIL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://relybricks.com";
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => "",
    });
  });

  afterEach(() => {
    if (originalApiKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalApiKey;
    if (originalFrom === undefined) delete process.env.RESEND_FROM_EMAIL;
    else process.env.RESEND_FROM_EMAIL = originalFrom;
    globalThis.fetch = originalFetch;
  });

  it("returns a generic success without sending mail when no tenant matches", async () => {
    from.mockImplementation(() => tenantQuery([]));

    const result = await requestTenantMagicLink("unknown@example.com");

    expect(result).toEqual({ ok: true, message: TENANT_MAGIC_LINK_SUCCESS });
    expect(generateLink).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("generates a magic link and sends a branded Resend email for a matched tenant", async () => {
    from.mockImplementation((table: string) => {
      if (table === "tenants") {
        return tenantQuery([
          {
            id: "tenant-1",
            full_name: "Priya Sharma",
            email: "Priya@Example.com",
            auth_user_id: "user-1",
          },
        ]);
      }
      if (table === "tenancies") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: [
                  {
                    id: "tenancy-1",
                    customer_property_id: "prop-1",
                    tenant_id: "tenant-1",
                    status: "active",
                    ended_at: null,
                    deposit_settled_at: null,
                    read_only_until: null,
                    updated_at: "2026-12-01T00:00:00Z",
                  },
                ],
                error: null,
              }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                id: "prop-1",
                full_address: "12 Lake View, Adyar, Chennai",
                city: "Chennai",
                area: "Adyar",
              },
              error: null,
            }),
          }),
        }),
      };
    });

    generateLink.mockResolvedValue({
      data: {
        properties: {
          hashed_token: "hashed-token",
          action_link: "https://example.supabase.co/auth/v1/verify?token=abc",
          verification_type: "magiclink",
          email_otp: "654321",
        },
      },
      error: null,
    });

    const result = await requestTenantMagicLink("priya@example.com");
    expect(result).toEqual({ ok: true, message: TENANT_MAGIC_LINK_SUCCESS });
    expect(generateLink).toHaveBeenCalledWith({
      type: "magiclink",
      email: "Priya@Example.com",
      options: { redirectTo: "https://relybricks.com/tenant/auth/callback?next=/tenant" },
    });

    expect(globalThis.fetch).toHaveBeenCalledOnce();
    const [url, init] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe(RESEND_EMAILS_ENDPOINT);
    const payload = JSON.parse(String(init.body));
    expect(payload.from).toBe("Relybricks Property Management <info@relybricks.com>");
    expect(payload.reply_to).toBe("info@relybricks.com");
    expect(payload.subject).toBe("Sign in to your Relybricks Tenant Portal");
    expect(payload.html).toContain("Hi Priya,");
    expect(payload.html).toContain("12 Lake View, Adyar, Chennai");
    expect(payload.html).toContain(
      "https://relybricks.com/tenant/auth/callback?token_hash=hashed-token&amp;type=magiclink&amp;next=%2Ftenant",
    );
    expect(payload.text).toContain(tenantMagicLinkSignInUrl("hashed-token"));
    expect(payload.html).not.toContain("mail.app.supabase.io");
  });
});
