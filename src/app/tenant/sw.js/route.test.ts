import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /tenant/sw.js", () => {
  it("returns a tenant-scoped service worker", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/javascript; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-cache");
    expect(response.headers.get("Service-Worker-Allowed")).toBe("/tenant");

    const source = await response.text();
    expect(source).toContain("relybricks-tenant-v1");
    expect(source).toContain("/api/");
    expect(source).toContain("/tenant/auth/");
    expect(source).toContain("You are offline");
  });
});
