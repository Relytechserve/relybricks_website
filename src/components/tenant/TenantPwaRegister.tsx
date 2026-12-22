"use client";

import { useEffect } from "react";
import { TENANT_PWA_SW_PATH, TENANT_PWA_SW_SCOPE } from "@/lib/tenant/pwa";

export const TENANT_INSTALL_PROMPT_EVENT = "relybricks-tenant-install-available";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __relybricksTenantInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function getTenantInstallPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === "undefined") return null;
  return window.__relybricksTenantInstallPrompt ?? null;
}

export function clearTenantInstallPrompt() {
  if (typeof window === "undefined") return;
  window.__relybricksTenantInstallPrompt = null;
}

export default function TenantPwaRegister() {
  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      window.__relybricksTenantInstallPrompt = event as BeforeInstallPromptEvent;
      window.dispatchEvent(new Event(TENANT_INSTALL_PROMPT_EVENT));
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register(TENANT_PWA_SW_PATH, { scope: TENANT_PWA_SW_SCOPE })
        .catch(() => {
          // Registration can fail in unsupported or insecure contexts.
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  return null;
}
