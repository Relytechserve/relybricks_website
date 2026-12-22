/** @vitest-environment jsdom */

import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("./Logo", () => ({
  default: () => <span>Logo</span>,
}));

import Footer from "./Footer";

afterEach(() => {
  cleanup();
});

describe("Footer", () => {
  it("links major services to the live AEO pages", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Property Management" }).getAttribute("href")).toBe(
      "/property-management-chennai",
    );
    expect(screen.getByRole("link", { name: "NRI Property Management" }).getAttribute("href")).toBe(
      "/nri-property-management-chennai",
    );
    expect(screen.getByRole("link", { name: "Tenant Management" }).getAttribute("href")).toBe(
      "/tenant-management-chennai",
    );
    expect(screen.getByRole("link", { name: "Maintenance & Repair" }).getAttribute("href")).toBe(
      "/services",
    );
    expect(screen.getByRole("link", { name: "Buying & Selling" }).getAttribute("href")).toBe(
      "/services",
    );
    expect(screen.getByRole("link", { name: "Land / Plot Care" }).getAttribute("href")).toBe(
      "/services",
    );
  });

  it("links Tier-1 NRI country pages from the footer", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "United Kingdom" }).getAttribute("href")).toBe(
      "/nri-property-management-chennai-uk",
    );
    expect(screen.getByRole("link", { name: "United States" }).getAttribute("href")).toBe(
      "/nri-property-management-chennai-usa",
    );
    expect(screen.getByRole("link", { name: "UAE & GCC" }).getAttribute("href")).toBe(
      "/nri-property-management-chennai-uae",
    );
    expect(screen.getByRole("link", { name: "Singapore" }).getAttribute("href")).toBe(
      "/nri-property-management-chennai-singapore",
    );
  });

  it("links the rental yield calculator from quick links", () => {
    render(<Footer />);
    expect(
      screen.getByRole("link", { name: "Rental yield calculator" }).getAttribute("href"),
    ).toBe("/chennai-nri-rental-yield-calculator");
  });

  it("links social profiles in the contact section", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href")).toBe(
      "https://www.linkedin.com/company/relybricks",
    );
    expect(screen.getByRole("link", { name: "Facebook" }).getAttribute("href")).toBe(
      "https://www.facebook.com/RELYBRICKS/",
    );
    expect(screen.getByRole("link", { name: "Instagram" }).getAttribute("href")).toBe(
      "https://www.instagram.com/relybricks/",
    );
  });
});
