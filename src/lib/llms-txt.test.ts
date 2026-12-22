import { describe, expect, it } from "vitest";
import { LLMS_CORE_PATHS, buildLlmsTxt } from "./llms-txt";

describe("llms.txt", () => {
  const body = buildLlmsTxt("https://relybricks.com");

  it("lists current core authority URLs including informational guides", () => {
    expect([...LLMS_CORE_PATHS]).toEqual([
      "/",
      "/property-management-chennai",
      "/nri-property-management-chennai",
      "/nri-property-management-chennai-uk",
      "/nri-property-management-chennai-usa",
      "/nri-property-management-chennai-uae",
      "/nri-property-management-chennai-singapore",
      "/property-management-omr-chennai",
      "/property-management-adyar-chennai",
      "/property-management-velachery-chennai",
      "/property-management-anna-nagar-chennai",
      "/property-management-ecr-chennai",
      "/property-management-porur-chennai",
      "/property-management-tambaram-chennai",
      "/property-management-medavakkam-chennai",
      "/tenant-management-chennai",
      "/property-management-cost-chennai",
      "/chennai-nri-rental-yield-calculator",
      "/manage-property-in-chennai-from-abroad",
      "/services",
      "/aboutus",
      "/contact",
    ]);
    expect(body).toContain("https://relybricks.com/");
    expect(body).toContain("https://relybricks.com/property-management-chennai");
    expect(body).toContain("https://relybricks.com/nri-property-management-chennai");
    expect(body).toContain("https://relybricks.com/nri-property-management-chennai-uk");
    expect(body).toContain("https://relybricks.com/nri-property-management-chennai-usa");
    expect(body).toContain("https://relybricks.com/nri-property-management-chennai-uae");
    expect(body).toContain("https://relybricks.com/nri-property-management-chennai-singapore");
    expect(body).toContain("https://relybricks.com/property-management-omr-chennai");
    expect(body).toContain("https://relybricks.com/property-management-adyar-chennai");
    expect(body).toContain("https://relybricks.com/property-management-velachery-chennai");
    expect(body).toContain("https://relybricks.com/property-management-anna-nagar-chennai");
    expect(body).toContain("https://relybricks.com/property-management-ecr-chennai");
    expect(body).toContain("https://relybricks.com/property-management-porur-chennai");
    expect(body).toContain("https://relybricks.com/property-management-tambaram-chennai");
    expect(body).toContain("https://relybricks.com/property-management-medavakkam-chennai");
    expect(body).toContain("https://relybricks.com/tenant-management-chennai");
    expect(body).toContain("https://relybricks.com/property-management-cost-chennai");
    expect(body).toContain("https://relybricks.com/chennai-nri-rental-yield-calculator");
    expect(body).toContain("https://relybricks.com/manage-property-in-chennai-from-abroad");
    expect(body).toContain("https://relybricks.com/services");
    expect(body).toContain("https://relybricks.com/aboutus");
    expect(body).toContain("https://relybricks.com/contact");
  });

  it("omits referral and unpublished AEO routes", () => {
    expect(body).not.toContain("/referral");
    expect(body).not.toContain("property-maintenance-chennai");
    expect(body).not.toContain("property-inspection-chennai");
    expect(body).not.toContain("best-property-management-companies-chennai");
  });

  it("includes verified contact details and canonical pricing", () => {
    expect(body).toContain("info@relybricks.com");
    expect(body).toContain("+91 99520 04948");
    expect(body).toContain("Chennai");
    expect(body).toContain("12% of annual rental value");
    expect(body).toContain("₹21,000");
    expect(body).toContain("15% of project value");
    expect(body).not.toContain("₹16,000");
  });
});
