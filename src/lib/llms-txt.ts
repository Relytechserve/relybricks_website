import { getSiteUrl } from "./site";

/** Public authority URLs currently published. Do not list unpublished AEO routes. */
export const LLMS_CORE_PATHS = [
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
] as const;

export function buildLlmsTxt(base = getSiteUrl()): string {
  const urls = LLMS_CORE_PATHS.map((path) =>
    path === "/" ? `${base}/` : `${base}${path}`,
  );

  return `# RelyBricks

> RelyBricks is a property management company in Chennai, India, serving NRIs, overseas owners, out-of-station homeowners and local professionals.

## Core pages
${urls.map((url) => `- ${url}`).join("\n")}

## Chennai corridors
RelyBricks publishes dedicated pages for OMR, Adyar and Thiruvanmiyur, Velachery and Madipakkam, Anna Nagar and Mogappair, ECR, Porur and Valasaravakkam, Pallavaram and Tambaram, and Medavakkam and Pallikaranai.

## Services
RelyBricks supports tenant lifecycle management, property inspections, maintenance coordination, payments, remote reporting, refurbishment, buying/selling support and land/plot care.

## Pricing
- End-to-end property management: 12% of annual rental value
- Minimum annual management fee: ₹21,000 + applicable GST
- Tenant sourcing and day-to-day property management are included in the management fee
- Property works and third-party costs are separate
- Project management for property works: 15% of project value + applicable GST

## Contact
- Website: ${base}
- Email: info@relybricks.com
- Phone: +91 99520 04948
`;
}
