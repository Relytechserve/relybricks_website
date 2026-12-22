import { describe, expect, it } from "vitest";
import {
  buildEnquiryNote,
  enquiryToFormspreeFormData,
  parseWebsiteEnquiry,
} from "./enquiries";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }
  return data;
}

describe("parseWebsiteEnquiry", () => {
  it("parses a contact form enquiry", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "  Priya Shah  ",
        email: "Priya@Example.com",
        phone: "+91 90000 00000",
        property_location: "Adyar, Chennai",
        message: "Need help with a vacant flat.",
        source: "contact",
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.enquiry).toMatchObject({
      formKind: "contact",
      source: "Website contact form",
      name: "Priya Shah",
      email: "priya@example.com",
      phone: "+91 90000 00000",
      propertyLocation: "Adyar, Chennai",
      message: "Need help with a vacant flat.",
    });
  });

  it("parses a pricing calculator enquiry without a message", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "Arun",
        email: "arun@example.com",
        source: "pricing_calculator",
        monthly_rental_value: "25000",
        annual_rental_value: "300000",
        estimated_annual_management_fee: "36000",
        minimum_applied: "no",
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.enquiry.formKind).toBe("pricing_calculator");
    expect(result.enquiry.source).toBe("Website pricing calculator");
    expect(result.enquiry.monthlyRentalValue).toBe("25000");
  });

  it("parses a yield calculator enquiry without requiring a contact-form message", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "Meera",
        email: "meera@example.com",
        source: "yield_calculator",
        property_location: "Anna Nagar, Chennai",
        monthly_rental_value: "30000",
        message: "Chennai NRI rental yield calculator enquiry",
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.enquiry.formKind).toBe("yield_calculator");
    expect(result.enquiry.source).toBe("Website rental yield calculator");
    expect(result.enquiry.propertyLocation).toBe("Anna Nagar, Chennai");
  });

  it("rejects a yield calculator enquiry without a property location", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "Meera",
        email: "meera@example.com",
        source: "yield_calculator",
        monthly_rental_value: "30000",
      }),
    );
    expect(result.ok).toBe(false);
    if (result.ok || result.spam) return;
    expect(result.error).toMatch(/location/i);
  });

  it("treats a filled honeypot as spam", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "Bot",
        email: "bot@example.com",
        message: "spam",
        _gotcha: "https://spam.example",
      }),
    );
    expect(result).toEqual({ ok: false, spam: true });
  });

  it("rejects a contact enquiry without a message", () => {
    const result = parseWebsiteEnquiry(
      form({
        name: "Priya",
        email: "priya@example.com",
      }),
    );
    expect(result.ok).toBe(false);
    if (result.ok || result.spam) return;
    expect(result.error).toMatch(/message/i);
  });
});

describe("buildEnquiryNote", () => {
  it("records duplicate handling without creating a second customer", () => {
    const parsed = parseWebsiteEnquiry(
      form({
        name: "Priya",
        email: "priya@example.com",
        message: "Following up",
      }),
    );
    if (!parsed.ok) throw new Error("expected enquiry");
    const note = buildEnquiryNote(parsed.enquiry, {
      duplicate: true,
      existingStatus: "Active",
    });
    expect(note).toContain("Existing Active record matched by email");
    expect(note).toContain("No duplicate customer row was created.");
  });
});

describe("enquiryToFormspreeFormData", () => {
  it("keeps notification fields and omits the honeypot", () => {
    const parsed = parseWebsiteEnquiry(
      form({
        name: "Priya",
        email: "priya@example.com",
        message: "Hello",
        _subject: "Priya - Relybricks",
      }),
    );
    if (!parsed.ok) throw new Error("expected enquiry");
    const payload = enquiryToFormspreeFormData(parsed.enquiry);
    expect(payload.get("email")).toBe("priya@example.com");
    expect(payload.get("_subject")).toBe("Priya - Relybricks");
    expect(payload.get("_gotcha")).toBeNull();
  });
});
