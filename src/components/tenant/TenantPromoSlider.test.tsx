/** @vitest-environment jsdom */

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TenantPromoSlider from "./TenantPromoSlider";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
});

describe("TenantPromoSlider", () => {
  it("advances with next controls and dot indicators", () => {
    render(<TenantPromoSlider />);

    expect(screen.getByRole("heading", { name: "Move-in savings from trusted Chennai partners" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Next highlight" }));
    expect(
      screen.getByRole("heading", { name: "Settle in with cleaning, utilities, and handover support" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Show Relybricks Updates" }));
    expect(
      screen.getByRole("heading", { name: "Rent receipts, documents, and tenancy news in one portal" }),
    ).toBeTruthy();
  });
});
