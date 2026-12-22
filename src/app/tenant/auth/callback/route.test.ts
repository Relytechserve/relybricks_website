import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieSet = vi.fn();
const getAll = vi.fn(() => [{ name: "sb-existing", value: "1" }]);
const exchangeCodeForSession = vi.fn();
const verifyOtp = vi.fn();
const setSession = vi.fn();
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
      setSession: async (args: { access_token: string; refresh_token: string }) => {
        const result = await setSession(args);
        if (!result.error) {
          options.cookies.setAll([
            { name: "sb-access-token", value: "hash-cookie", options: { path: "/", httpOnly: true } },
          ]);
        }
        return result;
      },
      getUser,
    },
  }),
}));

import { GET } from "./route";
import { POST as POST_SESSION } from "@/app/api/tenant/auth/session/route";

beforeEach(() => {
  cookieSet.mockReset();
  exchangeCodeForSession.mockReset();
  verifyOtp.mockReset();
  setSession.mockReset();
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

  it("verifies a magic-link token hash and keeps the session cookie", async () => {
    verifyOtp.mockResolvedValue({ error: null });

    const response = await GET(
      new Request(
        "https://relybricks.com/tenant/auth/callback?token_hash=hashed&type=magiclink&next=/tenant",
      ),
    );

    expect(response.headers.get("location")).toBe("https://relybricks.com/tenant");
    expect(response.headers.get("set-cookie")).toContain("sb-access-token=otp-cookie");
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "hashed", type: "magiclink" });
  });

  it("rejects an owner-portal next path", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });

    const response = await GET(
      new Request("https://relybricks.com/tenant/auth/callback?code=auth-code&next=/dashboard"),
    );

    expect(response.headers.get("location")).toBe("https://relybricks.com/tenant");
  });

  it("returns a hash-session page when the callback has no query token", async () => {
    const response = await GET(new Request("https://relybricks.com/tenant/auth/callback?next=/tenant"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    const html = await response.text();
    expect(html).toContain("access_token");
    expect(html).toContain("/api/tenant/auth/session");
  });
});

describe("POST /api/tenant/auth/session", () => {
  it("adopts implicit hash tokens and sets the session cookie", async () => {
    setSession.mockResolvedValue({ error: null });

    const response = await POST_SESSION(
      new Request("https://relybricks.com/api/tenant/auth/session", {
        method: "POST",
        headers: { origin: "https://relybricks.com", "content-type": "application/json" },
        body: JSON.stringify({
          access_token: "access",
          refresh_token: "refresh",
          next: "/tenant",
        }),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, next: "/tenant" });
    expect(response.headers.get("set-cookie")).toContain("sb-access-token=hash-cookie");
    expect(setSession).toHaveBeenCalledWith({
      access_token: "access",
      refresh_token: "refresh",
    });
  });
});
