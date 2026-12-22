import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import NriPropertyManagementChennaiUkPage from "@/app/nri-property-management-chennai-uk/page";
import NriPropertyManagementChennaiUsaPage from "@/app/nri-property-management-chennai-usa/page";
import NriPropertyManagementChennaiUaePage from "@/app/nri-property-management-chennai-uae/page";
import NriPropertyManagementChennaiSingaporePage from "@/app/nri-property-management-chennai-singapore/page";
import {
  NRI_COUNTRY_PAGES,
  NRI_COUNTRY_SLUGS,
} from "@/data/nri-countries";
import { MANAGEMENT_INCLUSIONS } from "@/lib/pricing";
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
  uk: NriPropertyManagementChennaiUkPage,
  usa: NriPropertyManagementChennaiUsaPage,
  uae: NriPropertyManagementChennaiUaePage,
  singapore: NriPropertyManagementChennaiSingaporePage,
} as const;

describe("NRI country landing pages", () => {
  const htmlBySlug: Record<string, string> = {};

  beforeAll(async () => {
    for (const slug of NRI_COUNTRY_SLUGS) {
      htmlBySlug[slug] = renderToString(await PAGE_RENDERERS[slug]());
    }
  });

  it("keeps unique titles, H1s, openings and 5–6 FAQs", () => {
    const titles = NRI_COUNTRY_SLUGS.map((slug) => NRI_COUNTRY_PAGES[slug].metadata.title);
    const h1s = NRI_COUNTRY_SLUGS.map((slug) => NRI_COUNTRY_PAGES[slug].h1);
    const openings = NRI_COUNTRY_SLUGS.map((slug) => NRI_COUNTRY_PAGES[slug].opening);
    expect(new Set(titles).size).toBe(4);
    expect(new Set(h1s).size).toBe(4);
    expect(new Set(openings).size).toBe(4);

    for (const slug of NRI_COUNTRY_SLUGS) {
      const country = NRI_COUNTRY_PAGES[slug];
      expect(country.faqs.length).toBeGreaterThanOrEqual(5);
      expect(country.faqs.length).toBeLessThanOrEqual(6);
      expect(country.markets).toHaveLength(8);
    }
  });

  it.each(NRI_COUNTRY_SLUGS)("renders /nri-property-management-chennai-%s with calculator, schema and links", (slug) => {
    const country = NRI_COUNTRY_PAGES[slug];
    const html = htmlBySlug[slug];
    const text = visibleText(html);

    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(country.h1);
    expect(text).toContain(country.opening);
    expect(html).toContain('id="pricing-calculator"');
    expect(html).toContain('href="#pricing-calculator"');
    expect(text).toContain("Expected or current monthly rental value");
    expect(html).toContain("12%");
    expect(html).toContain("₹21,000");
    expect(country.taxDisclaimer).toBeTruthy();
    expect(text).toContain(country.taxDisclaimer!);
    expect(text).toMatch(/general information only/i);
    expect(text).toMatch(/chartered accountant or tax advisor/i);
    expect(text).toContain("OMR");
    expect(text).toContain("Adyar");
    expect(text).toContain("Anna Nagar");
    expect(html).toContain("/services");
    expect(html).toContain("/property-management-cost-chennai");
    expect(html).toContain("/contact");
    expect(html).not.toMatch(/100\+|24\/7|guaranteed occupancy|₹16,000/i);
    expect(text).toContain("RelyBricks");

    for (const inclusion of MANAGEMENT_INCLUSIONS) {
      expect(text).toContain(inclusion);
    }

    for (const other of NRI_COUNTRY_SLUGS) {
      if (other === slug) continue;
      expect(html).toContain(NRI_COUNTRY_PAGES[other].path);
    }

    const services = nodesOfType(html, "Service");
    expect(services).toHaveLength(1);
    expect(services[0].name).toBe(country.service.name);
    expect(services[0]).not.toHaveProperty("aggregateRating");
    const area = JSON.stringify(services[0].areaServed);
    expect(area).toContain("Chennai");
    expect(area).toContain("India");
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    expect(nodesOfType(html, "WebPage")).toHaveLength(1);
    expect(nodesOfType(html, "LocalBusiness")).toHaveLength(0);
    assertFaqMatches(html, country.faqs);
  });

  it("keeps country copy genuinely distinct", () => {
    expect(visibleText(htmlBySlug.uk)).toMatch(/HMRC|Self Assessment|DTAA/);
    expect(visibleText(htmlBySlug.uk)).toContain("UK-based");
    expect(visibleText(htmlBySlug.usa)).toMatch(/10\.5 to 13\.5 hours/);
    expect(visibleText(htmlBySlug.usa)).toMatch(/FBAR|15CA/);
    expect(visibleText(htmlBySlug.uae)).toMatch(/WhatsApp/);
    expect(visibleText(htmlBySlug.uae)).toMatch(/snagging|handover/i);
    expect(visibleText(htmlBySlug.singapore)).toMatch(/monsoon|humidity/i);
    expect(visibleText(htmlBySlug.singapore)).toMatch(/inherited|family home/i);
  });
});
