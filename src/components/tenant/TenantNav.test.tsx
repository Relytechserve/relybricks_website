/** @vitest-environment jsdom */

import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/tenant",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => {
    // Test mock for next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} />;
  },
}));

vi.mock("@/lib/supabase", () => ({
  createClient: () => null,
}));

import TenantNav from "./TenantNav";

afterEach(() => {
  cleanup();
});

describe("TenantNav", () => {
  it("shows the RPM logo and tenant portal branding", () => {
    render(<TenantNav firstName="Priya" />);

    expect(screen.getByAltText("RPM Relybricks Property Management")).toBeTruthy();
    expect(screen.getByText("Relybricks Property Management")).toBeTruthy();
    expect(screen.getByText("Tenant Portal")).toBeTruthy();
    expect(screen.getByText("Hi Priya")).toBeTruthy();
  });

  it("pads the sticky header and mobile nav for iPhone safe areas", () => {
    const { container } = render(<TenantNav firstName="Priya" />);
    expect(container.querySelector("header")?.className).toContain("safe-area-inset-top");
    expect(container.querySelector("nav.fixed")?.className).toContain("safe-area-inset-bottom");
  });
});
