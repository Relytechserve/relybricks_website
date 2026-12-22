import { describe, expect, it } from "vitest";
import { SITEMAP_PATHS, buildSitemap } from "@/app/sitemap";

const UNPUBLISHED_AEO_PATHS = [
  "/property-maintenance-chennai",
  "/property-inspection-chennai",
  "/best-property-management-companies-chennai",
];

describe("sitemap", () => {
  const entries = buildSitemap("https://relybricks.com", new Date("2026-08-27"));

  it("emits current public pages on the apex host", () => {
    expect(entries.map((entry) => entry.url)).toEqual([
      "https://relybricks.com/",
      "https://relybricks.com/property-management-chennai",
      "https://relybricks.com/nri-property-management-chennai",
      "https://relybricks.com/nri-property-management-chennai-uk",
      "https://relybricks.com/nri-property-management-chennai-usa",
      "https://relybricks.com/nri-property-management-chennai-uae",
      "https://relybricks.com/nri-property-management-chennai-singapore",
      "https://relybricks.com/property-management-omr-chennai",
      "https://relybricks.com/property-management-adyar-chennai",
      "https://relybricks.com/property-management-velachery-chennai",
      "https://relybricks.com/property-management-anna-nagar-chennai",
      "https://relybricks.com/property-management-ecr-chennai",
      "https://relybricks.com/property-management-porur-chennai",
      "https://relybricks.com/property-management-tambaram-chennai",
      "https://relybricks.com/property-management-medavakkam-chennai",
      "https://relybricks.com/tenant-management-chennai",
      "https://relybricks.com/property-management-cost-chennai",
      "https://relybricks.com/chennai-nri-rental-yield-calculator",
      "https://relybricks.com/manage-property-in-chennai-from-abroad",
      "https://relybricks.com/aboutus",
      "https://relybricks.com/referral",
      "https://relybricks.com/services",
      "https://relybricks.com/contact",
      "https://relybricks.com/privacy",
      "https://relybricks.com/terms",
      "https://relybricks.com/cookies",
    ]);
  });

  it("does not include unpublished AEO routes", () => {
    const urls = entries.map((entry) => entry.url).join(" ");
    const paths = SITEMAP_PATHS.map((item) => item.path);
    for (const path of UNPUBLISHED_AEO_PATHS) {
      expect(urls).not.toContain(path);
      expect(paths).not.toContain(path);
    }
  });
});
