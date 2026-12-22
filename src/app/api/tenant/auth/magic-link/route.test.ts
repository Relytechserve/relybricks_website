import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const requestTenantMagicLink = vi.fn();

vi.mock("@/lib/tenant/magic-link", async () => {
  const actual = await vi.importActual<typeof import("@/lib/tenant/magic-link")>(
    "@/lib/tenant/magic-link",
  );
  return {
    ...actual,
    requestTenantMagicLink: (...args: unknown[]) => requestTenantMagicLink(...args),
  };
});

import { POST } from "./route";
import { resetTenantMagicLinkRateLimitForTests } from "@/lib/tenant/magic-link-rate-limit";
import { TENANT_MAGIC_LINK_SUCCESS } from "@/lib/tenant/magic-link";

describe("POST /api/tenant/auth/magic-link", () => {
  beforeEach(() => {
    requestTenantMagicLink.mockReset();
    resetTenantMagicLinkRateLimitForTests();
    requestTenantMagicLink.mockResolvedValue({ ok: true, message: TENANT_MAGIC_LINK_SUCCESS });
  });

  it("rejects unexpected origins", async () => {
    const response = await POST(
      new Request("https://relybricks.com/api/tenant/auth/magic-link", {
        method: "POST",
        headers: { origin: "https://evil.example", "content-type": "application/json" },
        body: JSON.stringify({ email: "priya@example.com" }),
      }),
    );
    expect(response.status).toBe(403);
    expect(requestTenantMagicLink).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const response = await POST(
      new Request("https://relybricks.com/api/tenant/auth/magic-link", {
        method: "POST",
        headers: { origin: "https://relybricks.com", "content-type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      }),
    );
    expect(response.status).toBe(400);
    expect(requestTenantMagicLink).not.toHaveBeenCalled();
  });

  it("returns the generic success message for a valid request", async () => {
    const response = await POST(
      new Request("https://relybricks.com/api/tenant/auth/magic-link", {
        method: "POST",
        headers: { origin: "https://relybricks.com", "content-type": "application/json" },
        body: JSON.stringify({ email: "Priya@Example.com" }),
      }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      message: TENANT_MAGIC_LINK_SUCCESS,
    });
    expect(requestTenantMagicLink).toHaveBeenCalledWith("priya@example.com");
  });
});
