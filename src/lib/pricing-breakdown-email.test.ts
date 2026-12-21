import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { WebsiteEnquiry } from "@/lib/enquiries";
import {
  DEFAULT_RESEND_FROM_EMAIL,
  PRICING_BREAKDOWN_EMAIL_SUBJECT,
  PRICING_BREAKDOWN_LOGO_URL,
  PRICING_BREAKDOWN_REPLY_TO,
  RESEND_EMAILS_ENDPOINT,
  buildPricingBreakdownEmail,
  sendPricingBreakdownEmail,
} from "./pricing-breakdown-email";

function enquiry(overrides: Partial<WebsiteEnquiry> = {}): WebsiteEnquiry {
  return {
    formKind: "pricing_calculator",
    source: "Website pricing calculator",
    name: "Ananya Krishnan",
    email: "ananya@example.com",
    phone: null,
    propertyLocation: "Adyar, Chennai",
    message: null,
    monthlyRentalValue: "15000",
    annualRentalValue: "180000",
    estimatedAnnualManagementFee: "21600",
    minimumApplied: "no",
    subject: "Ananya Krishnan - Relybricks pricing estimate",
    ...overrides,
  };
}

describe("buildPricingBreakdownEmail", () => {
  it("escapes HTML in the visitor name and property location", () => {
    const content = buildPricingBreakdownEmail({
      name: `Priya <script>alert("x")</script>`,
      propertyLocation: `Adyar & "Besant" <Nagar>`,
      monthlyRentalValue: 15_000,
    });

    expect(content).not.toBeNull();
    expect(content?.html).toContain(
      "Hi Priya &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;,",
    );
    expect(content?.html).toContain(
      " for your property in Adyar &amp; &quot;Besant&quot; &lt;Nagar&gt;",
    );
    expect(content?.html).not.toContain("<script>alert");
    expect(content?.html).not.toContain(`Adyar & "Besant"`);
    expect(content?.text).toContain(`Hi Priya <script>alert("x")</script>,`);
    expect(content?.text).toContain(` for your property in Adyar & "Besant" <Nagar>`);
  });

  it("includes the location clause when a property location is provided", () => {
    const content = buildPricingBreakdownEmail({
      name: "Ananya Krishnan",
      propertyLocation: "Adyar, Chennai",
      monthlyRentalValue: 25_000,
    });

    expect(content?.html).toContain(" for your property in Adyar, Chennai");
    expect(content?.text).toContain(" for your property in Adyar, Chennai");
    expect(content?.html).not.toContain("{{");
    expect(content?.text).not.toContain("{{");
  });

  it("uses the generic property clause when location is absent", () => {
    const content = buildPricingBreakdownEmail({
      name: "Ananya Krishnan",
      propertyLocation: null,
      monthlyRentalValue: 25_000,
    });

    expect(content?.html).toContain(
      "Here is your personalised fee breakdown for your property, so you can see exactly how the estimate is worked out.",
    );
    expect(content?.html).not.toMatch(/fee breakdown for your property in /);
    expect(content?.text).toContain(
      "Here is your personalised fee breakdown for your property, so you can see exactly how the estimate is worked out.",
    );
  });

  it("formats INR values and omits the minimum-fee note above the floor", () => {
    const content = buildPricingBreakdownEmail({
      name: "Ananya Krishnan",
      propertyLocation: "Adyar, Chennai",
      monthlyRentalValue: 15_000,
    });

    expect(content?.subject).toBe(PRICING_BREAKDOWN_EMAIL_SUBJECT);
    expect(content?.html).toContain("₹15,000");
    expect(content?.html).toContain("₹1,80,000");
    expect(content?.html).toContain("12%");
    expect(content?.html).toContain("₹21,600");
    expect(content?.html).toContain(PRICING_BREAKDOWN_LOGO_URL);
    expect(content?.html).not.toContain(
      "Minimum annual management fee of ₹21,000 applies, as 12% of the annual rental value is lower.",
    );
    expect(content?.text).toContain("₹15,000/month");
    expect(content?.text).toContain("₹1,80,000/year");
    expect(content?.text).toContain("₹21,600 + GST");
    expect(content?.text).not.toContain("Minimum annual management fee of ₹21,000 applies");
  });

  it("includes the minimum-fee note when the ₹21,000 floor applies", () => {
    const content = buildPricingBreakdownEmail({
      name: "Ananya Krishnan",
      propertyLocation: null,
      monthlyRentalValue: 10_000,
    });

    const note =
      "Minimum annual management fee of ₹21,000 applies, as 12% of the annual rental value is lower.";
    expect(content?.html).toContain("₹10,000");
    expect(content?.html).toContain("₹1,20,000");
    expect(content?.html).toContain("₹21,000");
    expect(content?.html).toContain(note);
    expect(content?.text).toContain(note);
    expect(content?.text).toContain("₹21,000 + GST");
  });
});

describe("sendPricingBreakdownEmail", () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;

  beforeEach(() => {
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

  it("posts the personalised breakdown to Resend", async () => {
    const sent = await sendPricingBreakdownEmail(enquiry());
    expect(sent).toBe(true);
    expect(globalThis.fetch).toHaveBeenCalledOnce();

    const [url, init] = vi.mocked(globalThis.fetch).mock.calls[0] ?? [];
    expect(url).toBe(RESEND_EMAILS_ENDPOINT);
    expect(init?.method).toBe("POST");
    expect(init?.headers).toMatchObject({
      Authorization: "Bearer re_test_key",
      "Content-Type": "application/json",
    });

    const payload = JSON.parse(String(init?.body));
    expect(payload).toMatchObject({
      from: DEFAULT_RESEND_FROM_EMAIL,
      to: ["ananya@example.com"],
      reply_to: PRICING_BREAKDOWN_REPLY_TO,
      subject: PRICING_BREAKDOWN_EMAIL_SUBJECT,
    });
    expect(payload.html).toContain("Hi Ananya Krishnan,");
    expect(payload.html).toContain("₹21,600");
    expect(payload.text).toContain("The Relybricks Team");
  });

  it("skips contact enquiries", async () => {
    const sent = await sendPricingBreakdownEmail(
      enquiry({
        formKind: "contact",
        source: "Website contact form",
        monthlyRentalValue: null,
      }),
    );
    expect(sent).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("skips sending when RESEND_API_KEY is missing", async () => {
    delete process.env.RESEND_API_KEY;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const sent = await sendPricingBreakdownEmail(enquiry());
    expect(sent).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
  });

  it("returns false when Resend errors", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("network down"));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const sent = await sendPricingBreakdownEmail(enquiry());
    expect(sent).toBe(false);
    expect(error).toHaveBeenCalled();
  });
});
