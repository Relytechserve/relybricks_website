import { describe, expect, it } from "vitest";
import { currentPeriodMonth, formatInr, ordinalDay } from "@/lib/tenant/format";
import {
  canSubmitRentForMonth,
  isAllowedRentProof,
  rentProofStoragePath,
  rentStatusLabel,
} from "@/lib/tenant/rent";
import { groupTenantDocuments, isVisibleTenantDocument } from "@/lib/tenant/documents";

describe("tenant rent helpers", () => {
  it("stores the current IST month as YYYY-MM-01", () => {
    expect(currentPeriodMonth(new Date("2026-12-22T10:00:00Z"))).toBe("2026-12-01");
  });

  it("formats rupees and due-day ordinals", () => {
    expect(formatInr(25000)).toContain("25,000");
    expect(ordinalDay(1)).toBe("1st");
    expect(ordinalDay(5)).toBe("5th");
    expect(ordinalDay(22)).toBe("22nd");
  });

  it("builds a storage path that matches live rent-proofs RLS", () => {
    expect(
      rentProofStoragePath({
        organizationId: "org",
        propertyId: "prop",
        tenancyId: "tenancy",
        periodMonth: "2026-12-01",
        timestamp: 123,
        extension: "jpg",
      }),
    ).toBe("org/prop/tenancy/2026-12-01-123.jpg");
  });

  it("blocks verified months and read-only uploads", () => {
    expect(canSubmitRentForMonth("verified", "full").ok).toBe(false);
    expect(canSubmitRentForMonth(null, "read_only").ok).toBe(false);
    expect(canSubmitRentForMonth("rejected", "full").ok).toBe(true);
    expect(rentStatusLabel(null)).toBe("Not submitted yet");
  });

  it("accepts jpeg proofs under 10MB", () => {
    expect(isAllowedRentProof("image/jpeg", 1024)).toBe(true);
    expect(isAllowedRentProof("image/gif", 1024)).toBe(false);
  });
});

describe("tenant documents", () => {
  it("never treats owner-only or other-tenancy files as visible", () => {
    const tenancy = { id: "t1", customer_property_id: "p1" };
    expect(
      isVisibleTenantDocument(
        { visible_to_tenant: false, category: "agreement", tenancy_id: "t1", customer_property_id: "p1" },
        tenancy,
      ),
    ).toBe(false);
    expect(
      isVisibleTenantDocument(
        { visible_to_tenant: true, category: "bgv", tenancy_id: null, customer_property_id: "p1" },
        tenancy,
      ),
    ).toBe(false);
    expect(
      isVisibleTenantDocument(
        { visible_to_tenant: true, category: "agreement", tenancy_id: "t2", customer_property_id: "p1" },
        tenancy,
      ),
    ).toBe(false);
    expect(
      isVisibleTenantDocument(
        { visible_to_tenant: true, category: "handover", tenancy_id: null, customer_property_id: "p1" },
        tenancy,
      ),
    ).toBe(true);
  });

  it("groups lease and move-in files", () => {
    const groups = groupTenantDocuments([
      {
        id: "1",
        file_name: "Lease.pdf",
        storage_path: "a",
        file_size: 1,
        content_type: "application/pdf",
        created_at: "2026-01-01",
        category: "agreement",
        tenancy_id: "t1",
      },
      {
        id: "2",
        file_name: "inventory.jpg",
        storage_path: "b",
        file_size: 1,
        content_type: "image/jpeg",
        created_at: "2026-01-01",
        category: "handover",
        tenancy_id: "t1",
      },
    ]);
    expect(groups.lease).toHaveLength(1);
    expect(groups.move_in).toHaveLength(1);
  });
});
