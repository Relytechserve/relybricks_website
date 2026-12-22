import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /tenant/manifest.webmanifest", () => {
  it("returns a scoped tenant manifest", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/manifest+json");

    const payload = (await response.json()) as {
      name: string;
      start_url: string;
      scope: string;
      display: string;
      icons: Array<{ sizes: string; purpose: string }>;
    };

    expect(payload.name).toBe("Relybricks Tenant Portal");
    expect(payload.start_url).toBe("/tenant");
    expect(payload.scope).toBe("/tenant");
    expect(payload.display).toBe("standalone");
    expect(payload.icons.map((icon) => `${icon.sizes}:${icon.purpose}`)).toEqual([
      "192x192:any",
      "512x512:any",
      "512x512:maskable",
    ]);
  });
});
