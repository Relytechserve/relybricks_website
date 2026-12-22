import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import ChennaiNriRentalYieldCalculatorPage from "@/app/chennai-nri-rental-yield-calculator/page";
import {
  YIELD_FAQS,
  YIELD_H1,
  YIELD_METADATA,
  YIELD_OPENING,
} from "./chennai-nri-rental-yield-calculator";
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
  return Array.from(
    html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
  ).map((match) => JSON.parse(match[1]));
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
  });
}

describe("/chennai-nri-rental-yield-calculator", () => {
  const html = renderToString(<ChennaiNriRentalYieldCalculatorPage />);
  const text = visibleText(html);

  it("keeps the matrix title, description and H1 lengths", () => {
    expect(YIELD_METADATA.title.length).toBeLessThanOrEqual(60);
    expect(YIELD_METADATA.description.length).toBeLessThanOrEqual(155);
    expect(YIELD_METADATA.title).toBe(
      "Chennai Rental Yield Calculator for NRIs | RelyBricks",
    );
  });

  it("renders one H1, the free calculator and supporting sections", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(YIELD_H1);
    expect(text).toContain(YIELD_OPENING);
    expect(html).toContain('id="yield-calculator"');
    expect(text).toContain("Gross rental yield");
    expect(text).toContain("not tax or investment advice");
    expect(text).toContain("vaadagai.homes");
    expect(text).toContain("16 December 2026");
    expect(html).toContain("/property-management-cost-chennai");
    expect(html).toContain("/nri-property-management-chennai");
    expect(html).toContain("/nri-property-management-chennai-uk");
    expect(html).toContain("/nri-property-management-chennai-usa");
    expect(html).toContain("/nri-property-management-chennai-uae");
    expect(html).toContain("/nri-property-management-chennai-singapore");
    expect(html).not.toMatch(/aggregateRating|reviewCount/);
  });

  it("emits BreadcrumbList, FAQPage and WebApplication schema without ratings", () => {
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    const apps = nodesOfType(html, "WebApplication");
    expect(apps).toHaveLength(1);
    expect(apps[0]).not.toHaveProperty("aggregateRating");
    expect(apps[0]).not.toHaveProperty("review");
    expect(YIELD_FAQS.length).toBeGreaterThanOrEqual(5);
    expect(YIELD_FAQS.length).toBeLessThanOrEqual(6);
    assertFaqMatches(html, YIELD_FAQS);
  });
});
