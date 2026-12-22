/** @vitest-environment jsdom */

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
const refresh = vi.fn();
const verifyOtp = vi.fn();
const signInWithPassword = vi.fn();
const signInWithOtp = vi.fn();

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh, push: vi.fn() }),
}));

vi.mock("@/lib/supabase", () => ({
  createClient: () => ({
    auth: {
      verifyOtp,
      signInWithPassword,
      signInWithOtp,
    },
  }),
}));

import TenantLoginPage from "./page";

describe("tenant login magic link", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    replace.mockReset();
    refresh.mockReset();
    verifyOtp.mockReset();
    signInWithPassword.mockReset();
    signInWithOtp.mockReset();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        message:
          "If your email is linked to a Relybricks tenancy, we've sent a sign-in link to your inbox.",
      }),
    });
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
  });

  it("requests a branded magic link from the tenant API instead of Supabase OTP mail", async () => {
    render(<TenantLoginPage />);

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "priya@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Email me a sign-in link" }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        "/api/tenant/auth/magic-link",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ email: "priya@example.com" }),
        }),
      );
    });

    expect(signInWithOtp).not.toHaveBeenCalled();
    expect(
      await screen.findByText(
        "If your email is linked to a Relybricks tenancy, we've sent a sign-in link to your inbox.",
      ),
    ).toBeTruthy();
  });
});
