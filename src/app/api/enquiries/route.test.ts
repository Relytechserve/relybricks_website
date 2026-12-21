import { beforeEach, describe, expect, it, vi } from "vitest";

const handleWebsiteEnquiry = vi.fn();

vi.mock("@/lib/handle-enquiry", () => ({
  handleWebsiteEnquiry: (...args: unknown[]) => handleWebsiteEnquiry(...args),
}));

import { POST } from "./route";
import { resetEnquiryRateLimitForTests } from "@/lib/enquiry-rate-limit";

describe("POST /api/enquiries", () => {
  beforeEach(() => {
    handleWebsiteEnquiry.mockReset();
    resetEnquiryRateLimitForTests();
    handleWebsiteEnquiry.mockResolvedValue({ status: 200, body: { ok: true } });
  });

  it("rejects unexpected origins", async () => {
    const formData = new FormData();
    formData.set("name", "Priya");
    const response = await POST(
      new Request("https://relybricks.com/api/enquiries", {
        method: "POST",
        headers: { origin: "https://evil.example" },
        body: formData,
      }),
    );
    expect(response.status).toBe(403);
    expect(handleWebsiteEnquiry).not.toHaveBeenCalled();
  });

  it("accepts a same-origin form post", async () => {
    const formData = new FormData();
    formData.set("name", "Priya");
    formData.set("email", "priya@example.com");
    formData.set("message", "Hello");
    const response = await POST(
      new Request("http://localhost:3001/api/enquiries", {
        method: "POST",
        headers: { origin: "http://localhost:3001" },
        body: formData,
      }),
    );
    expect(response.status).toBe(200);
    expect(handleWebsiteEnquiry).toHaveBeenCalledOnce();
  });
});
