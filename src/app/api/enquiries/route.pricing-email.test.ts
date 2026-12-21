import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const createEnquiryServiceClient = vi.fn();
const saveWebsiteEnquiry = vi.fn();
const forwardEnquiryToFormspree = vi.fn();

vi.mock("@/lib/enquiry-store", () => ({
  createEnquiryServiceClient: () => createEnquiryServiceClient(),
  saveWebsiteEnquiry: (...args: unknown[]) => saveWebsiteEnquiry(...args),
}));

vi.mock("@/lib/formspree", () => ({
  forwardEnquiryToFormspree: (...args: unknown[]) =>
    forwardEnquiryToFormspree(...args),
}));

import { POST } from "./route";
import { resetEnquiryRateLimitForTests } from "@/lib/enquiry-rate-limit";
import { RESEND_EMAILS_ENDPOINT } from "@/lib/pricing-breakdown-email";

function pricingForm(extra: Record<string, string> = {}) {
  const data = new FormData();
  data.set("name", "Ananya Krishnan");
  data.set("email", "ananya@example.com");
  data.set("source", "pricing_calculator");
  data.set("monthly_rental_value", "15000");
  data.set("annual_rental_value", "180000");
  data.set("estimated_annual_management_fee", "21600");
  data.set("minimum_applied", "no");
  data.set("property_location", "Adyar, Chennai");
  for (const [key, value] of Object.entries(extra)) data.set(key, value);
  return data;
}

function contactForm(extra: Record<string, string> = {}) {
  const data = new FormData();
  data.set("name", "Priya");
  data.set("email", "priya@example.com");
  data.set("message", "Hello");
  data.set("source", "contact");
  for (const [key, value] of Object.entries(extra)) data.set(key, value);
  return data;
}

async function postEnquiry(formData: FormData, origin = "https://relybricks.com") {
  return POST(
    new Request("https://relybricks.com/api/enquiries", {
      method: "POST",
      headers: { origin },
      body: formData,
    }),
  );
}

function resendCalls() {
  return vi
    .mocked(globalThis.fetch)
    .mock.calls.filter(([url]) => url === RESEND_EMAILS_ENDPOINT);
}

describe("POST /api/enquiries pricing breakdown email", () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;

  beforeEach(() => {
    resetEnquiryRateLimitForTests();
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
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.RESEND_FROM_EMAIL;
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "",
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalApiKey;
    if (originalFrom === undefined) delete process.env.RESEND_FROM_EMAIL;
    else process.env.RESEND_FROM_EMAIL = originalFrom;
    vi.restoreAllMocks();
  });

  it("sends the visitor email for a valid pricing_calculator submission", async () => {
    const response = await postEnquiry(pricingForm());
    expect(response.status).toBe(200);
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
    expect(resendCalls()).toHaveLength(1);

    const payload = JSON.parse(String(resendCalls()[0]?.[1]?.body));
    expect(payload.to).toEqual(["ananya@example.com"]);
    expect(payload.subject).toBe(
      "Your personalised Relybricks property management fee breakdown",
    );
    expect(payload.reply_to).toBe("info@relybricks.com");
    expect(payload.html).toContain("Hi Ananya Krishnan,");
    expect(payload.html).toContain(" for your property in Adyar, Chennai");
    expect(payload.html).toContain("₹15,000");
    expect(payload.html).toContain("₹1,80,000");
    expect(payload.html).toContain("₹21,600");
  });

  it("does not send the visitor email for contact submissions", async () => {
    const response = await postEnquiry(contactForm());
    expect(response.status).toBe(200);
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
    expect(resendCalls()).toHaveLength(0);
  });

  it("does not send the visitor email for honeypot spam", async () => {
    const response = await postEnquiry(pricingForm({ _gotcha: "https://spam.example" }));
    expect(response.status).toBe(200);
    expect(saveWebsiteEnquiry).not.toHaveBeenCalled();
    expect(forwardEnquiryToFormspree).not.toHaveBeenCalled();
    expect(resendCalls()).toHaveLength(0);
  });

  it("does not send the visitor email for invalid submissions", async () => {
    const response = await postEnquiry(pricingForm({ email: "not-an-email" }));
    expect(response.status).toBe(400);
    expect(saveWebsiteEnquiry).not.toHaveBeenCalled();
    expect(resendCalls()).toHaveLength(0);
  });

  it("does not send the visitor email when the origin is rejected", async () => {
    const response = await postEnquiry(pricingForm(), "https://evil.example");
    expect(response.status).toBe(403);
    expect(saveWebsiteEnquiry).not.toHaveBeenCalled();
    expect(resendCalls()).toHaveLength(0);
  });

  it("does not send the visitor email when the request is rate limited", async () => {
    for (let i = 0; i < 8; i += 1) {
      const allowed = await postEnquiry(contactForm({ email: `user${i}@example.com` }));
      expect(allowed.status).toBe(200);
    }
    const limited = await postEnquiry(pricingForm());
    expect(limited.status).toBe(429);
    expect(resendCalls()).toHaveLength(0);
  });

  it("skips the visitor email when RESEND_API_KEY is missing", async () => {
    delete process.env.RESEND_API_KEY;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const response = await postEnquiry(pricingForm());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
    expect(resendCalls()).toHaveLength(0);
    expect(warn).toHaveBeenCalled();
  });

  it("still saves the enquiry when Resend fails", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("resend down"));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await postEnquiry(pricingForm());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(saveWebsiteEnquiry).toHaveBeenCalledOnce();
    expect(forwardEnquiryToFormspree).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalled();
  });
});
