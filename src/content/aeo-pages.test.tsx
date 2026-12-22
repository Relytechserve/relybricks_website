import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import type { FaqItem } from "@/lib/home-faq";
import PropertyManagementChennaiPage from "@/app/property-management-chennai/page";
import NriPropertyManagementChennaiPage from "@/app/nri-property-management-chennai/page";
import TenantManagementChennaiPage from "@/app/tenant-management-chennai/page";
import PropertyManagementCostChennaiPage from "@/app/property-management-cost-chennai/page";
import ManagePropertyInChennaiFromAbroadPage from "@/app/manage-property-in-chennai-from-abroad/page";
import { HUB_FAQS, HUB_H1, HUB_OPENING } from "./property-management-chennai";
import {
  NRI_FAQS,
  NRI_H1,
  NRI_OPENING,
} from "./nri-property-management-chennai";
import {
  getGoogleReviewById,
  NRI_FEATURED_GOOGLE_REVIEW_ID,
} from "@/data/google-reviews";
import {
  TENANT_FAQS,
  TENANT_H1,
  TENANT_OPENING,
} from "./tenant-management-chennai";
import {
  COST_FAQS,
  COST_H1,
  COST_OPENING,
} from "./property-management-cost-chennai";
import {
  ABROAD_FAQS,
  ABROAD_H1,
  ABROAD_OPENING,
  ABROAD_STEPS,
} from "./manage-property-in-chennai-from-abroad";
import { AEO_INFO_PUBLISHER } from "./aeo-shared";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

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

describe("/property-management-chennai", () => {
  const html = renderToString(<PropertyManagementChennaiPage />);
  const text = visibleText(html);

  it("renders one locked H1 and the server-rendered opening", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(HUB_H1);
    expect(text).toContain(HUB_OPENING);
    expect(html).toContain("12%");
    expect(html).toContain("₹21,000");
    expect(html).not.toContain("₹16,000");
    expect(html).toContain("tenant sourcing");
    expect(html).toContain("Vacant property care");
    expect(text).toContain("Areas We Cover in Chennai");
    expect(html).toContain("/property-management-omr-chennai");
    expect(html).toContain("/property-management-adyar-chennai");
    expect(html).toContain("/property-management-velachery-chennai");
    expect(html).toContain("/property-management-anna-nagar-chennai");
    expect(html).toContain("/property-management-ecr-chennai");
    expect(html).toContain("/property-management-porur-chennai");
    expect(html).toContain("/property-management-tambaram-chennai");
    expect(html).toContain("/property-management-medavakkam-chennai");
  });

  it("emits Service, BreadcrumbList and matching FAQ schema", () => {
    const services = nodesOfType(html, "Service");
    expect(services).toHaveLength(1);
    expect(services[0].name).toBe("Property management in Chennai");
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    expect(nodesOfType(html, "WebPage")).toHaveLength(1);
    expect(nodesOfType(html, "LocalBusiness")).toHaveLength(0);
    assertFaqMatches(html, HUB_FAQS);
  });
});

describe("/nri-property-management-chennai", () => {
  let html = "";
  let text = "";

  beforeAll(async () => {
    html = renderToString(await NriPropertyManagementChennaiPage());
    text = visibleText(html);
  });

  it("renders the overseas-owner opening, vacant and tenanted sections, and featured Google review", () => {
    const featuredReview = getGoogleReviewById(NRI_FEATURED_GOOGLE_REVIEW_ID);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(NRI_H1);
    expect(text).toContain(NRI_OPENING);
    expect(text).toContain("If the property is tenanted");
    expect(text).toContain("If the property is vacant");
    expect(featuredReview).toBeDefined();
    expect(text).toContain(featuredReview!.quote);
    expect(text).toContain("Niranjan Reddy");
    expect(text).toContain("Google review");
    expect(text).toContain("36 reviews");
    expect(text).toContain(">5.0<");
  });

  it("emits Chennai-only Service schema and matching FAQs", () => {
    const services = nodesOfType(html, "Service");
    expect(services).toHaveLength(1);
    expect(services[0].name).toBe(
      "Property management in Chennai for owners living abroad",
    );
    expect(services[0]).not.toHaveProperty("aggregateRating");
    expect(services[0]).not.toHaveProperty("reviewCount");
    const area = JSON.stringify(services[0].areaServed);
    expect(area).toContain("Chennai");
    expect(area).toContain("India");
    expect(area).not.toMatch(/United Kingdom|\bUK\b|\bUAE\b|Singapore|\bUS\b/);
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    assertFaqMatches(html, NRI_FAQS);
  });
});

describe("/tenant-management-chennai", () => {
  const html = renderToString(<TenantManagementChennaiPage />);
  const text = visibleText(html);

  it("renders sourcing channels and the Market & source step", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(TENANT_H1);
    expect(text).toContain(TENANT_OPENING);
    expect(text).toContain("Market & source");
    expect(html).toContain("own network");
    expect(html).toContain("property marketplace");
    expect(html).toContain("partners");
    expect(html).toContain("brokers");
    expect(html).not.toMatch(/MagicBricks|99acres|Housing\.com|NoBroker/i);
    expect(html).not.toMatch(/guaranteed occupancy|time-to-let|guaranteed rent/i);
  });

  it("emits Tenant Service schema and matching FAQs", () => {
    const services = nodesOfType(html, "Service");
    expect(services).toHaveLength(1);
    expect(services[0].name).toBe("Tenant management in Chennai");
    expect(String(services[0].description)).toMatch(/own network/);
    expect(String(services[0].description)).not.toMatch(
      /MagicBricks|99acres|Housing\.com|NoBroker/i,
    );
    assertFaqMatches(html, TENANT_FAQS);
  });
});

describe("/property-management-cost-chennai", () => {
  const html = renderToString(<PropertyManagementCostChennaiPage />);
  const text = visibleText(html);

  it("renders one H1, direct answer, pricing models and comparison table", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(COST_H1);
    expect(text).toContain(COST_OPENING);
    expect(text).toContain("₹21,000");
    expect(text).toContain("12%");
    expect(text).toContain("15%");
    expect(html).not.toContain("₹16,000");
    expect(html).not.toContain("does not publish percentage-of-rent pricing");
    expect(text).toContain("RelyBricks pricing at a glance");
    expect(text).toContain("Percentage of annual rental value");
    expect(text).toContain("Flat annual subscription");
    expect(text).toContain("Tenant placement / sourcing fees");
    expect(text).toContain("Maintenance coordination fees and vendor charges");
    expect(html).toContain("<table");
    expect(html).not.toMatch(/MagicBricks|99acres|Housing\.com|NoBroker/i);
    expect(html).not.toMatch(/cheapest|best value|24\/7/i);
  });

  it("emits Article, BreadcrumbList and matching FAQ schema — not Service", () => {
    expect(nodesOfType(html, "Article")).toHaveLength(1);
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    expect(nodesOfType(html, "Service")).toHaveLength(0);
    expect(nodesOfType(html, "LocalBusiness")).toHaveLength(0);
    const articles = nodesOfType(html, "Article");
    expect(articles[0].author).toEqual({
      "@type": "Organization",
      name: AEO_INFO_PUBLISHER,
      url: "https://relybricks.com",
    });
    assertFaqMatches(html, COST_FAQS);
  });
});

describe("/manage-property-in-chennai-from-abroad", () => {
  const html = renderToString(<ManagePropertyInChennaiFromAbroadPage />);
  const text = visibleText(html);

  it("renders one H1, direct answer, twelve steps and key sections", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(text).toContain(ABROAD_H1);
    expect(text).toContain(ABROAD_OPENING);
    expect(ABROAD_STEPS).toHaveLength(12);
    for (const step of ABROAD_STEPS) {
      expect(text).toContain(step.title);
    }
    expect(text).toContain("Tenanted vs vacant while you are away");
    expect(text).toContain("What you should not rely on alone");
    expect(text).toContain("appropriate professional advice");
    expect(text).toContain("not legal or tax advice");
    expect(html).not.toMatch(/United Kingdom|\bUK\b|\bUAE\b|Singapore|\bUS\b/i);
    expect(html).not.toMatch(/24\/7|overnight/i);
    expect(html).not.toMatch(/MagicBricks|99acres|Housing\.com|NoBroker/i);
  });

  it("emits Article, BreadcrumbList and matching FAQ schema — not Service", () => {
    expect(nodesOfType(html, "Article")).toHaveLength(1);
    expect(nodesOfType(html, "BreadcrumbList")).toHaveLength(1);
    expect(nodesOfType(html, "Service")).toHaveLength(0);
    expect(nodesOfType(html, "LocalBusiness")).toHaveLength(0);
    assertFaqMatches(html, ABROAD_FAQS);
    expect(text).toContain("Can I manage a Chennai property while living overseas?");
    expect(text).toContain("How should urgent issues be handled while I am abroad?");
  });
});
