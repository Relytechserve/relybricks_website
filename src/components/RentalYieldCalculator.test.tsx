/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const submitWebsiteEnquiry = vi.fn();

vi.mock("@/lib/submit-enquiry", () => ({
  submitWebsiteEnquiry: (...args: unknown[]) => submitWebsiteEnquiry(...args),
}));

import RentalYieldCalculator from "./RentalYieldCalculator";

beforeEach(() => {
  submitWebsiteEnquiry.mockReset();
  submitWebsiteEnquiry.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
});

describe("RentalYieldCalculator", () => {
  it("shows live results without requiring contact details", () => {
    render(<RentalYieldCalculator />);
    expect(screen.getByText("Gross annual rent")).toBeTruthy();
    expect(screen.getByText(/Gross yield 4.50%/)).toBeTruthy();
    expect(screen.getByText(/Net yield 2.96%/)).toBeTruthy();
    expect(
      screen.queryByRole("button", {
        name: "Request my personalised estimate",
      }),
    ).toBeNull();
  });

  it("loads a corridor benchmark into the rent field", () => {
    render(<RentalYieldCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /Anna Nagar 2BHK median/ }));
    expect(
      (screen.getByLabelText("Expected monthly rent (INR)") as HTMLInputElement)
        .value,
    ).toBe("27000");
  });

  it("opens the optional lead form from the consultation CTA", () => {
    render(<RentalYieldCalculator />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Get a personalised breakdown & free consultation",
      }),
    );
    expect(screen.getByLabelText("Name")).toBeTruthy();
    expect(screen.getByLabelText("Email")).toBeTruthy();
    expect(screen.getByLabelText("Property location in Chennai")).toBeTruthy();
  });
});
