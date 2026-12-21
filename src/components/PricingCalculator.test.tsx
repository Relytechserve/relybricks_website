/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const submitWebsiteEnquiry = vi.fn();

vi.mock("@/lib/submit-enquiry", () => ({
  submitWebsiteEnquiry: (...args: unknown[]) => submitWebsiteEnquiry(...args),
}));

import PricingCalculator from "./PricingCalculator";

beforeEach(() => {
  submitWebsiteEnquiry.mockReset();
  submitWebsiteEnquiry.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
});

describe("PricingCalculator", () => {
  it("shows the approved vacant-home helper and fee note", () => {
    render(<PricingCalculator />);

    expect(
      screen.getByText("For vacant homes, enter the approximate monthly rent you expect."),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Covers ongoing property management. Repairs, third-party bills, and supervision for major works (15% project fee) are billed separately only when needed.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/RelyBricks/)).toBeNull();
  });

  it("opens the lead form from the personalised breakdown CTA", () => {
    render(<PricingCalculator />);

    expect(
      screen.getByText(
        "We'll send a written breakdown and answer any questions about your property.",
      ),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Get a personalised breakdown & free consultation",
      }),
    );

    expect(screen.getByText("Get your personalised breakdown")).toBeTruthy();
    expect(
      screen.getByPlaceholderText("e.g. +91 98… — fastest way for a quick callback"),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Request my personalised estimate" }),
    ).toBeTruthy();
  });

  it("submits the enquiry with Relybricks casing and shows the confirmation", async () => {
    render(<PricingCalculator />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Get a personalised breakdown & free consultation",
      }),
    );

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Priya Shah" } });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "priya@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Request my personalised estimate" }));

    await waitFor(() => {
      expect(submitWebsiteEnquiry).toHaveBeenCalledTimes(1);
    });

    expect(submitWebsiteEnquiry.mock.calls[0]?.[1]).toEqual({
      subject: "Priya Shah - Relybricks pricing estimate",
    });
    expect(
      screen.getByText(
        "Thank you — we've received your details and our team will get back to you within 1 business day with your personalised breakdown.",
      ),
    ).toBeTruthy();
  });
});
