import { describe, expect, it } from "vitest";
import { isAllowedEnquiryOrigin } from "./enquiry-origin";

function requestWith(headers: Record<string, string>) {
  return new Request("https://relybricks.com/api/enquiries", {
    method: "POST",
    headers,
  });
}

describe("isAllowedEnquiryOrigin", () => {
  it("allows the production website origin", () => {
    expect(
      isAllowedEnquiryOrigin(requestWith({ origin: "https://relybricks.com" })),
    ).toBe(true);
  });

  it("rejects an unexpected third-party origin", () => {
    expect(
      isAllowedEnquiryOrigin(requestWith({ origin: "https://evil.example" })),
    ).toBe(false);
  });
});
