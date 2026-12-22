export const TENANT_PWA_CACHE_VERSION = "relybricks-tenant-v1";

export const TENANT_PWA_SW_SOURCE = `/* Relybricks Tenant Portal service worker. Scope is limited to /tenant. */
const CACHE_VERSION = ${JSON.stringify(TENANT_PWA_CACHE_VERSION)};
const STATIC_CACHE = CACHE_VERSION + "-static";
const PRECACHE_URLS = [
  "/tenant-icons/icon-192.png",
  "/tenant-icons/icon-512.png",
  "/tenant-icons/icon-maskable-512.png",
  "/tenant-icons/apple-touch-icon-180.png",
  "/images/logo.png",
];

const OFFLINE_HTML = \`<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0f172a">
  <title>Tenant portal offline | Relybricks</title>
  <style>
    :root { color-scheme: light; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: ui-sans-serif, system-ui, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: calc(24px + env(safe-area-inset-top, 0px)) 20px calc(24px + env(safe-area-inset-bottom, 0px));
    }
    main {
      width: min(100%, 26rem);
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 24px;
      padding: 28px 24px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #fff;
      border-radius: 16px;
      padding: 10px 12px;
      box-shadow: 0 0 0 1px #e2e8f0;
    }
    img { height: 56px; width: auto; display: block; }
    h1 { font-size: 1.35rem; margin: 18px 0 8px; }
    p { margin: 0; color: #475569; line-height: 1.5; }
    a {
      display: inline-flex;
      margin-top: 20px;
      background: #e18f0a;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
      border-radius: 12px;
      padding: 10px 16px;
    }
  </style>
</head>
<body>
  <main>
    <div class="badge">
      <img src="/images/logo.png" alt="RPM Relybricks Property Management">
    </div>
    <h1>You are offline</h1>
    <p>The Relybricks Tenant Portal needs a connection to load your lease, rent, and documents. Reconnect and try again.</p>
    <a href="/tenant">Retry</a>
  </main>
</body>
</html>\`;

function isSupabaseUrl(url) {
  return /(^|\\.)supabase\\.co$/i.test(url.hostname) || /(^|\\.)supabase\\.in$/i.test(url.hostname);
}

function isSignedStorageUrl(url) {
  const path = url.pathname.toLowerCase();
  if (path.includes("/storage/v1/object/sign") || path.includes("/storage/v1/object/authenticated")) {
    return true;
  }
  return url.searchParams.has("token") && path.includes("/storage/");
}

function isStaticAsset(url) {
  return url.pathname.startsWith("/tenant-icons/") || url.pathname === "/images/logo.png";
}

function shouldBypass(request, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return true;
  if (url.pathname.startsWith("/api/")) return true;
  if (url.pathname.startsWith("/tenant/auth/")) return true;
  if (isSupabaseUrl(url) || isSignedStorageUrl(url)) return true;
  return false;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  const fetched = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);
  return cached || fetched;
}

async function networkFirstNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    return new Response(OFFLINE_HTML, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !key.startsWith(CACHE_VERSION)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (shouldBypass(request, url)) {
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
  }
});
`;
