import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const createEnquiryServiceClient = vi.fn();
const saveWebsiteEnquiry = vi.fn();
const forwardEnquiryToFormspree = vi.fn();

vi.mock("@/lib/enquiry-store", () => ({
  createEnquiryServiceClient: () => createEnquiryServiceClient(),
  saveWebsiteEnquiry: (...args: unknown[]) => saveWebsiteEnquiry(...args),
}));

vi.mock("@/lib/formspree", () => ({
  forwardEnquiryToFormspree: (...args: unknown[]) => forwardEnquiryToFormspree(...args),
}));

const sendPricingBreakdownEmail = vi.fn();

vi.mock("@/lib/pricing-breakdown-email", () => ({
  sendPricingBreakdownEmail: (...args: unknown[]) => sendPricingBreakdownEmail(...args),
}));

import { handleWebsiteEnquiry } from "./handle-enquiry";

function contactForm(extra: Record<string, string> = {}) {
  const data = new FormData();
  data.set("name", "Priya");
  data.set("email", "priya@example.com");
  data.set("message", "Hello");
  for (const [key, value] of Object.entries(extra)) data.set(key, value);
  return data;
}

describe("handleWebsiteEnquiry", () => {
  beforeEach(() => {
    createEnquiryServiceClient.mockReset();
    saveWebsiteEnquiry.mockReset();
    forwardEnquiryToFormspree.mockReset();
    createEnquiryServiceClient.mockReturnValue({ from: vi.fn() });
    saveWebsiteEnquiry.mockResolvedValue({
      customerId: "id",
      created: true,
      existingStatus: "Prospect",
    });
    forwardEnquiryToFormspree.mockResolvedValue(true);
    sendPricingBreakdownEmail.mockReset();
    sendPricingBreakdownEmail.mockResolvedValue(true);
  });

  it("saves the lead and forwards the email notification", async () => {
    const result = await handleWebsiteEnquiry(contactForm());
    expect(result).toEqual({ status: 200, body: { ok: true } });
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
  });

  it("returns success for honeypot spam without saving or emailing", async () => {
    const result = await handleWebsiteEnquiry(contactForm({ _gotcha: "bot" }));
    expect(result.status).toBe(200);
    expect(saveWebsiteEnquiry).not.toHaveBeenCalled();
    expect(forwardEnquiryToFormspree).not.toHaveBeenCalled();
  });

  it("still emails when the database write fails", async () => {
    saveWebsiteEnquiry.mockRejectedValue(new Error("db down"));
    const result = await handleWebsiteEnquiry(contactForm());
    expect(result.status).toBe(200);
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
  });

  it("fails only when both persistence and email fail", async () => {
    saveWebsiteEnquiry.mockRejectedValue(new Error("db down"));
    forwardEnquiryToFormspree.mockResolvedValue(false);
    const result = await handleWebsiteEnquiry(contactForm());
    expect(result.status).toBe(502);
  });

  it("does not send a pricing breakdown for contact enquiries", async () => {
    await handleWebsiteEnquiry(contactForm());
    expect(sendPricingBreakdownEmail).not.toHaveBeenCalled();
  });

  it("sends a pricing breakdown for valid calculator enquiries", async () => {
    const result = await handleWebsiteEnquiry(
      contactForm({
        source: "pricing_calculator",
        monthly_rental_value: "15000",
        message: "",
      }),
    );
    expect(result.status).toBe(200);
    expect(sendPricingBreakdownEmail).toHaveBeenCalledOnce();
  });

  it("sends a pricing breakdown for valid yield calculator enquiries", async () => {
    const result = await handleWebsiteEnquiry(
      contactForm({
        source: "yield_calculator",
        monthly_rental_value: "30000",
        property_location: "Adyar, Chennai",
        message: "Chennai NRI rental yield calculator enquiry",
      }),
    );
    expect(result.status).toBe(200);
    expect(sendPricingBreakdownEmail).toHaveBeenCalledOnce();
  });

  it("still succeeds when the pricing breakdown email throws", async () => {
    sendPricingBreakdownEmail.mockRejectedValue(new Error("resend down"));
    const result = await handleWebsiteEnquiry(
      contactForm({
        source: "pricing_calculator",
        monthly_rental_value: "15000",
      }),
    );
    expect(result).toEqual({ status: 200, body: { ok: true } });
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
  });
});
