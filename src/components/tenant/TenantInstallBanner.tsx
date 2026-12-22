"use client";

import { useEffect, useState } from "react";
import {
  TENANT_INSTALL_PROMPT_EVENT,
  clearTenantInstallPrompt,
  getTenantInstallPrompt,
} from "@/components/tenant/TenantPwaRegister";
import { isIosInstallTarget, isTenantStandaloneDisplay } from "@/components/tenant/tenantPwaInstall";
import { TENANT_PWA_INSTALL_DISMISS_KEY } from "@/lib/tenant/pwa";

export default function TenantInstallBanner() {
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    function sync() {
      const dismissed = window.localStorage.getItem(TENANT_PWA_INSTALL_DISMISS_KEY) === "1";
      const installed = isTenantStandaloneDisplay();
      const iosTarget = isIosInstallTarget();
      setIos(iosTarget);
      setCanPrompt(Boolean(getTenantInstallPrompt()));
      setVisible(!dismissed && !installed);
    }

    sync();
    window.addEventListener(TENANT_INSTALL_PROMPT_EVENT, sync);
    window.addEventListener("appinstalled", sync);
    return () => {
      window.removeEventListener(TENANT_INSTALL_PROMPT_EVENT, sync);
      window.removeEventListener("appinstalled", sync);
    };
  }, []);

  function dismiss() {
    window.localStorage.setItem(TENANT_PWA_INSTALL_DISMISS_KEY, "1");
    setVisible(false);
  }

  async function install() {
    const promptEvent = getTenantInstallPrompt();
    if (!promptEvent) {
      if (ios) setShowIosHelp(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    clearTenantInstallPrompt();
    setCanPrompt(false);
    if (choice.outcome === "accepted") {
      setVisible(false);
    }
  }

  if (!visible) return null;

  return (
    <div className="sm:hidden">
      <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-stone-900">Install Tenant App</p>
            <p className="mt-0.5 text-xs text-stone-600">
              {ios
                ? "Add Relybricks to your home screen for quicker access."
                : "Keep rent, lease, and documents one tap away."}
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100"
          >
            Dismiss
          </button>
        </div>
        {showIosHelp || (ios && !canPrompt) ? (
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs text-stone-700">
            <li>
              Tap <span className="font-semibold text-stone-900">Share</span> in Safari.
            </li>
            <li>
              Tap <span className="font-semibold text-stone-900">Add to Home Screen</span>.
            </li>
          </ol>
        ) : (
          <button
            type="button"
            onClick={() => void install()}
            className="mt-3 inline-flex rounded-xl bg-accent-600 px-3 py-2 text-xs font-semibold text-white hover:bg-accent-500"
          >
            {canPrompt ? "Install App" : "How to install"}
          </button>
        )}
      </div>
    </div>
  );
}
