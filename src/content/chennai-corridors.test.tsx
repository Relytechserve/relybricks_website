import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import PropertyManagementOmrChennaiPage from "@/app/property-management-omr-chennai/page";
import PropertyManagementAdyarChennaiPage from "@/app/property-management-adyar-chennai/page";
import PropertyManagementVelacheryChennaiPage from "@/app/property-management-velachery-chennai/page";
import PropertyManagementAnnaNagarChennaiPage from "@/app/property-management-anna-nagar-chennai/page";
import PropertyManagementEcrChennaiPage from "@/app/property-management-ecr-chennai/page";
import PropertyManagementPorurChennaiPage from "@/app/property-management-porur-chennai/page";
import PropertyManagementTambaramChennaiPage from "@/app/property-management-tambaram-chennai/page";
import PropertyManagementMedavakkamChennaiPage from "@/app/property-management-medavakkam-chennai/page";
import {
  CHENNAI_CORRIDOR_PAGES,
  CHENNAI_CORRIDOR_SLUGS,
  RENT_BENCHMARK_ATTRIBUTION,
  corridorFeeForMonthlyRent,
} from "@/data/chennai-corridors";
import { NRI_COUNTRY_NAV } from "@/data/nri-countries";
import { MANAGEMENT_INCLUSIONS, formatInr } from "@/lib/pricing";
import type { FaqItem } from "@/lib/home-faq";

function visibleText(html: string) {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

function parseJsonLdBlocks(html: string): unknown[] {
  return Array.from(html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)).map(
    (match) => JSON.parse(match[1]),
  );
}

function flattenNodes(blocks: unknown[]): Record<string, unknown>[] {
  return blocks.flatMap((block) => {
    if (!block || typeof block !== "object") return [];
    const record = block as Record<string, unknown>;
    if (Array.isArray(record["@graph"])) {
      return record["@graph"] as Record<string, unknown>[];
    }
    return [record];
  });
}

function nodesOfType(html: string, type: string) {
  return flattenNodes(parseJsonLdBlocks(html)).filter((node) => node["@type"] === type);
}

function assertFaqMatches(html: string, items: FaqItem[]) {
  const faqPages = nodesOfType(html, "FAQPage");
  expect(faqPages).toHaveLength(1);
  const entities = faqPages[0].mainEntity as {
    name: string;
    acceptedAnswer: { text: string };
  }[];
  expect(entities).toHaveLength(items.length);
  entities.forEach((entity, index) => {
    expect(entity.name).toBe(items[index].question);
    expect(entity.acceptedAnswer.text).toBe(items[index].answer);
    expect(html).toContain(items[index].question);
    expect(html).toContain(items[index].answer);
  });
}

const PAGE_RENDERERS = {
  omr: PropertyManagementOmrChennaiPage,
  adyar: PropertyManagementAdyarChennaiPage,
  velachery: PropertyManagementVelacheryChennaiPage,
  "anna-nagar": PropertyManagementAnnaNagarChennaiPage,
  ecr: PropertyManagementEcrChennaiPage,
  porur: PropertyManagementPorurChennaiPage,
  tambaram: PropertyManagementTambaramChennaiPage,
  medavakkam: PropertyManagementMedavakkamChennaiPage,
} as const;

const EXPECTED_RENTS = {
  omr: { twoBhkMonthly: 26_000, threeBhkMonthly: 40_000 },
  ecr: { twoBhkMonthly: 30_000, threeBhkMonthly: 55_000 },
  adyar: { twoBhkMonthly: 25_000, threeBhkMonthly: 45_000 },
  "anna-nagar": { twoBhkMonthly: 27_000, threeBhkMonthly: 45_000 },
  velachery: { twoBhkMonthly: 24_000, threeBhkMonthly: 38_000 },
  tambaram: { twoBhkMonthly: 26_000, threeBhkMonthly: 38_000 },
  medavakkam: { twoBhkMonthly: 26_000, threeBhkMonthly: 36_000 },
  porur: { twoBhkMonthly: 20_000, threeBhkMonthly: 34_000 },
} as const;

describe("Chennai corridor landing pages", () => {
  const htmlBySlug: Record<string, string> = {};

  beforeAll(async () => {
    for (const slug of CHENNAI_CORRIDOR_SLUGS) {
      htmlBySlug[slug] = renderToString(await PAGE_RENDERERS[slug]());
    }
  });

  it("keeps unique titles, H1s, openings and 4–5 FAQs within SEO limits", () => {
    const titles = CHENNAI_CORRIDOR_SLUGS.map(
      (slug) => CHENNAI_CORRIDOR_PAGES[slug].metadata.title,
    );
    const h1s = CHENNAI_CORRIDOR_SLUGS.map((slug) => CHENNAI_CORRIDOR_PAGES[slug].h1);
    const openings = CHENNAI_CORRIDOR_SLUGS.map(
      (slug) => CHENNAI_CORRIDOR_PAGES[slug].opening,
    );
    expect(new Set(titles).size).toBe(8);
    expect(new Set(h1s).size).toBe(8);
    expect(new Set(openings).size).toBe(8);

    for (const slug of CHENNAI_CORRIDOR_SLUGS) {
      const corridor = CHENNAI_CORRIDOR_PAGES[slug];
      expect(corridor.metadata.title.length).toBeLessThanOrEqual(60);
      expect(corridor.metadata.description.length).toBeLessThanOrEqual(155);
      expect(corridor.faqs.length).toBeGreaterThanOrEqual(4);
      expect(corridor.faqs.length).toBeLessThanOrEqual(5);
      expect(corridor.rent).toEqual(EXPECTED_RENTS[slug]);
    }
  });

  it.each(CHENNAI_CORRIDOR_SLUGS)(
    "renders /property-management-%s-chennai with calculator, schema and links",
    (slug) => {
      const corridor = CHENNAI_CORRIDOR_PAGES[slug];
      const html = htmlBySlug[slug];
      const text = visibleText(html);
      const twoBhkFee = corridorFeeForMonthlyRent(corridor.rent.twoBhkMonthly);
      const threeBhkFee = corridorFeeForMonthlyRent(corridor.rent.threeBhkMonthly);

      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(text).toContain(corridor.h1);
      expect(text).toContain(corridor.opening);
      expect(html).toContain('id="pricing-calculator"');
      expect(html).toContain('href="#pricing-calculator"');
      expect(text).toContain("Expected or current monthly rental value");
      expect(html).toContain("12%");
      expect(html).toContain("₹21,000");
      expect(html).toContain("15%");
      expect(text).toContain("10+ years");
      expect(text).toContain("RelyBricks");
      expect(text).toContain(RENT_BENCHMARK_ATTRIBUTION);
      expect(text).toContain(formatInr(corridor.rent.twoBhkMonthly));
      expect(text).toContain(formatInr(corridor.rent.threeBhkMonthly));
      expect(text).toContain(formatInr(twoBhkFee.annualManagementFee));
      expect(text).toContain(formatInr(threeBhkFee.annualManagementFee));
      expect(html).not.toMatch(/100\+|24\/7|guaranteed occupancy|₹16,000/i);
      expect(html).not.toMatch(/builder handover attendance/i);

      for (const inclusion of MANAGEMENT_INCLUSIONS) {
        expect(text).toContain(inclusion);
      }

      expect(html).toContain("/property-management-chennai");
      expect(html).toContain("/property-management-cost-chennai");
      expect(html).toContain("/services");
      expect(html).toContain("/contact");
      expect(html).toContain("/nri-property-management-chennai");

      for (const country of NRI_COUNTRY_NAV) {
        expect(html).toContain(country.path);
      }

      for (const neighbor of corridor.neighborSlugs) {
        expect(html).toContain(CHENNAI_CORRIDOR_PAGES[neighbor].path);
      }

      const services = nodesOfType(html, "Service");
      expect(services).toHaveLength(1);
      expect(services[0].name).toBe(corridor.service.name);
      expect(services[0]).not.toHaveProperty("aggregateRating");
      const area = JSON.stringify(services[0].areaServed);
      expect(area).toContain("Chennai");
      expect(area).toContain("India");
      expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
      expect(nodesOfType(html, "WebPage")).toHaveLength(1);
      expect(nodesOfType(html, "LocalBusiness")).toHaveLength(0);
      assertFaqMatches(html, corridor.faqs);
    },
  );

  it("keeps corridor copy genuinely distinct", () => {
    expect(visibleText(htmlBySlug.omr)).toMatch(/Sholinganallur|Perungudi|Thoraipakkam/);
    expect(visibleText(htmlBySlug.omr)).toMatch(/IT tenant|IT rental/i);
    expect(visibleText(htmlBySlug.adyar)).toMatch(/Thiruvanmiyur/);
    expect(visibleText(htmlBySlug.adyar)).toMatch(/inherited|family flat/i);
    expect(visibleText(htmlBySlug.velachery)).toMatch(/Madipakkam/);
    expect(visibleText(htmlBySlug.velachery)).toMatch(/monsoon|drainage/i);
    expect(visibleText(htmlBySlug["anna-nagar"])).toMatch(/Mogappair/);
    expect(visibleText(htmlBySlug.ecr)).toMatch(/Neelankarai|Palavakkam|Injambakkam/);
    expect(visibleText(htmlBySlug.ecr)).toMatch(/salt air|villa/i);
    expect(visibleText(htmlBySlug.porur)).toMatch(/Valasaravakkam/);
    expect(visibleText(htmlBySlug.tambaram)).toMatch(/Pallavaram|Chromepet|GST Road/);
    expect(visibleText(htmlBySlug.medavakkam)).toMatch(/Pallikaranai/);
    expect(visibleText(htmlBySlug.medavakkam)).toMatch(/gated/i);
  });
});
