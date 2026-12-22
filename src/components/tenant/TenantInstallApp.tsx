"use client";

import { useEffect, useState } from "react";
import {
  TENANT_INSTALL_PROMPT_EVENT,
  clearTenantInstallPrompt,
  getTenantInstallPrompt,
} from "@/components/tenant/TenantPwaRegister";
import { isIosInstallTarget, isTenantStandaloneDisplay } from "@/components/tenant/tenantPwaInstall";

export default function TenantInstallApp() {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    function sync() {
      setInstalled(isTenantStandaloneDisplay());
      setIos(isIosInstallTarget());
      setCanPrompt(Boolean(getTenantInstallPrompt()));
      setReady(true);
    }

    sync();
    window.addEventListener(TENANT_INSTALL_PROMPT_EVENT, sync);
    window.addEventListener("appinstalled", sync);
    const media = window.matchMedia("(display-mode: standalone)");
    media.addEventListener("change", sync);
    return () => {
      window.removeEventListener(TENANT_INSTALL_PROMPT_EVENT, sync);
      window.removeEventListener("appinstalled", sync);
      media.removeEventListener("change", sync);
    };
  }, []);

  async function install() {
    const promptEvent = getTenantInstallPrompt();
    if (!promptEvent) return;
    setBusy(true);
    setNotice(null);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      clearTenantInstallPrompt();
      setCanPrompt(false);
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setNotice("The Tenant Portal is installed on this device.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
      <h2 className="font-display text-lg font-semibold text-stone-900">Install Tenant App</h2>
      <p className="mt-1 text-sm text-stone-600">
        Add the Relybricks Tenant Portal to your home screen for quicker access to rent, lease, and documents.
      </p>

      {!ready ? (
        <p className="mt-4 text-sm text-stone-500">Checking install options…</p>
      ) : installed ? (
        <p className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
          Installed on this device
        </p>
      ) : canPrompt ? (
        <button
          type="button"
          onClick={() => void install()}
          disabled={busy}
          className="mt-4 inline-flex rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-500 disabled:opacity-70"
        >
          {busy ? "Installing…" : "Install App"}
        </button>
      ) : ios ? (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-stone-700">
          <li>
            Tap <span className="font-semibold text-stone-900">Share</span> in Safari.
          </li>
          <li>
            Tap <span className="font-semibold text-stone-900">Add to Home Screen</span>.
          </li>
        </ol>
      ) : (
        <p className="mt-4 text-sm text-stone-600">
          On Android, open this portal in Chrome or Edge and use Install App when it appears. On iPhone, open it in
          Safari, tap Share, then Add to Home Screen.
        </p>
      )}

      {notice ? (
        <p className="mt-3 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      ) : null}
    </section>
  );
}
