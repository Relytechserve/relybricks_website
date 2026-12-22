import { describe, expect, it } from "vitest";
import { pickCurrentTenancy, safeTenantNextPath, tenancyAccess } from "@/lib/tenant/access";

describe("tenancyAccess", () => {
  it("gives full access while the tenancy is active", () => {
    expect(
      tenancyAccess(
        { status: "active", ended_at: null, deposit_settled_at: null, read_only_until: null },
        "2026-12-22",
      ),
    ).toBe("full");
  });

  it("keeps read-only access after move-out while the deposit is unsettled", () => {
    expect(
      tenancyAccess(
        {
          status: "ended",
          ended_at: "2026-10-01T00:00:00Z",
          deposit_settled_at: null,
          read_only_until: null,
        },
        "2026-12-22",
      ),
    ).toBe("read_only");
  });

  it("honours read_only_until after settlement", () => {
    expect(
      tenancyAccess(
        {
          status: "ended",
          ended_at: "2026-09-01T00:00:00Z",
          deposit_settled_at: "2026-09-15T00:00:00Z",
          read_only_until: "2026-12-01",
        },
        "2026-12-22",
      ),
    ).toBe("expired");
  });
});

describe("pickCurrentTenancy", () => {
  it("prefers an active tenancy over an ended one", () => {
    const current = pickCurrentTenancy(
      [
        {
          id: "ended",
          status: "ended",
          ended_at: "2026-11-01T00:00:00Z",
          deposit_settled_at: null,
          read_only_until: null,
          updated_at: "2026-11-02T00:00:00Z",
        },
        {
          id: "active",
          status: "active",
          ended_at: null,
          deposit_settled_at: null,
          read_only_until: null,
          updated_at: "2026-10-01T00:00:00Z",
        },
      ],
      "2026-12-22",
    );
    expect(current?.id).toBe("active");
  });
});

describe("safeTenantNextPath", () => {
  it("keeps tenant paths and rejects owner or off-site redirects", () => {
    expect(safeTenantNextPath("/tenant/rent")).toBe("/tenant/rent");
    expect(safeTenantNextPath("/dashboard")).toBe("/tenant");
    expect(safeTenantNextPath("https://evil.example")).toBe("/tenant");
    expect(safeTenantNextPath("/tenant/login")).toBe("/tenant");
  });
});
