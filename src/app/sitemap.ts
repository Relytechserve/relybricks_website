import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

/** Public marketing and legal pages only (no auth or customer portal). */
export const SITEMAP_PATHS: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/property-management-chennai", changeFrequency: "weekly", priority: 0.95 },
  { path: "/nri-property-management-chennai", changeFrequency: "weekly", priority: 0.9 },
  { path: "/nri-property-management-chennai-uk", changeFrequency: "weekly", priority: 0.85 },
  { path: "/nri-property-management-chennai-usa", changeFrequency: "weekly", priority: 0.85 },
  { path: "/nri-property-management-chennai-uae", changeFrequency: "weekly", priority: 0.85 },
  { path: "/nri-property-management-chennai-singapore", changeFrequency: "weekly", priority: 0.85 },
  { path: "/property-management-omr-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-adyar-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-velachery-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-anna-nagar-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-ecr-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-porur-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-tambaram-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/property-management-medavakkam-chennai", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tenant-management-chennai", changeFrequency: "weekly", priority: 0.9 },
  { path: "/property-management-cost-chennai", changeFrequency: "monthly", priority: 0.85 },
  { path: "/chennai-nri-rental-yield-calculator", changeFrequency: "monthly", priority: 0.85 },
  { path: "/manage-property-in-chennai-from-abroad", changeFrequency: "monthly", priority: 0.85 },
  { path: "/aboutus", changeFrequency: "monthly", priority: 0.9 },
  { path: "/referral", changeFrequency: "monthly", priority: 0.75 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.85 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
  { path: "/cookies", changeFrequency: "yearly", priority: 0.3 },
];

export function buildSitemap(
  base = getSiteUrl(),
  lastModified = new Date(),
): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: path === "" ? `${base}/` : `${base}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
