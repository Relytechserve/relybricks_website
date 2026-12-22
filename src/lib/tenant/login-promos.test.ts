import { describe, expect, it } from "vitest";
import { TENANT_LOGIN_ADVERT_BANNER, TENANT_LOGIN_PROMO_SLIDES } from "./login-promos";

describe("tenant login promo config", () => {
  it("keeps three named placeholder slides and a featured banner slot", () => {
    expect(TENANT_LOGIN_PROMO_SLIDES.map((slide) => slide.eyebrow)).toEqual([
      "Partner Offers",
      "Move-in Services",
      "Relybricks Updates",
    ]);
    expect(TENANT_LOGIN_ADVERT_BANNER.sizeLabel).toBe("728×90 / Responsive Slot");
  });
});
