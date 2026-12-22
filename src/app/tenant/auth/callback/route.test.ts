import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieSet = vi.fn();
const getAll = vi.fn(() => [{ name: "sb-existing", value: "1" }]);
const exchangeCodeForSession = vi.fn();
const verifyOtp = vi.fn();
const getUser = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll,
    set: cookieSet,
  }),
}));

vi.mock("@/lib/supabase-server", () => ({
  createServiceSupabaseClient: () => null,
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: (
    _url: string,
    _key: string,
    options: {
      cookies: {
        setAll: (
          cookies: { name: string; value: string; options?: { path?: string; httpOnly?: boolean } }[],
        ) => void;
      };
    },
  ) => ({
    auth: {
      exchangeCodeForSession: async (code: string) => {
        const result = await exchangeCodeForSession(code);
        if (!result.error) {
          options.cookies.setAll([
            { name: "sb-access-token", value: "session-cookie", options: { path: "/", httpOnly: true } },
          ]);
        }
        return result;
      },
      verifyOtp: async (args: { token_hash: string; type: string }) => {
        const result = await verifyOtp(args);
        if (!result.error) {
          options.cookies.setAll([
            { name: "sb-access-token", value: "otp-cookie", options: { path: "/", httpOnly: true } },
          ]);
        }
        return result;
      },
      getUser,
    },
  }),
}));

import { GET } from "./route";

beforeEach(() => {
  cookieSet.mockReset();
  exchangeCodeForSession.mockReset();
  verifyOtp.mockReset();
  getUser.mockReset();
  getUser.mockResolvedValue({ data: { user: { id: "tenant-user" } } });
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://ofkhtpnsagtcemuycmpp.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
});

describe("tenant auth callback", () => {
  it("keeps the session cookie when redirecting to the tenant home", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });

    const response = await GET(
      new Request("https://relybricks.com/tenant/auth/callback?code=auth-code&next=/tenant"),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://relybricks.com/tenant");
    expect(response.headers.get("set-cookie")).toContain("sb-access-token=session-cookie");
  });

  it("rejects an owner-portal next path", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });

    const response = await GET(
      new Request("https://relybricks.com/tenant/auth/callback?code=auth-code&next=/dashboard"),
    );

    expect(response.headers.get("location")).toBe("https://relybricks.com/tenant");
  });

  it("sends a callback with no token to tenant login", async () => {
    const response = await GET(new Request("https://relybricks.com/tenant/auth/callback"));
    expect(response.headers.get("location")).toBe("https://relybricks.com/tenant/login?error=auth");
  });
});
