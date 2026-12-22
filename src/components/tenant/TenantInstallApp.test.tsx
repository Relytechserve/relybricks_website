/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TenantInstallApp from "./TenantInstallApp";

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: matches && query.includes("standalone"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

describe("TenantInstallApp", () => {
  beforeEach(() => {
    mockMatchMedia(false);
    Object.defineProperty(window.navigator, "standalone", {
      configurable: true,
      value: false,
    });
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (Linux; Android 14) Chrome/120.0.0.0 Mobile",
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("shows an installed badge when running standalone", () => {
    mockMatchMedia(true);
    render(<TenantInstallApp />);
    expect(screen.getByText("Installed on this device")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Install App" })).toBeNull();
  });

  it("shows iOS add-to-home-screen steps in Safari", () => {
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    });
    render(<TenantInstallApp />);
    expect(screen.getByText("Share")).toBeTruthy();
    expect(screen.getByText("Add to Home Screen")).toBeTruthy();
  });
});
