/* global self, caches, clients, fetch, Response, URL */
const IS_DEV = new URL(self.location.href).searchParams.has("dev");
const IS_SAFARI =
  /safari/i.test(self.navigator.userAgent) &&
  !/chrome|chromium|android/i.test(self.navigator.userAgent);
const VERSION = "v1";
const STATIC_CACHE = `mechowarts-static-${VERSION}`;
const OFFLINE_URL = "/offline";
const OFFLINE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/badge-72.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      if (!IS_DEV) {
        try {
          const cache = await caches.open(STATIC_CACHE);
          await cache.addAll(OFFLINE_ASSETS);
        } catch {
          // Offline caching is best effort; push notifications still work.
        }
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) => key.startsWith("mechowarts-") && key !== STATIC_CACHE,
          )
          .map((key) => caches.delete(key)),
      );
      await clients.claim();
    })(),
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:css|js|woff2?|png|jpe?g|webp|svg|ico)$/i.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (IS_DEV) return;
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return (
          cached ||
          new Response(
            "<!doctype html><title>Offline</title><h1>You are offline</h1><p>Reconnect and try again.</p>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            },
          )
        );
      }),
    );
    return;
  }

  if (!IS_DEV && isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          const cache = await caches.open(STATIC_CACHE);
          await cache.put(request, copy);
        }
        return response;
      })(),
    );
  }
});

self.addEventListener("push", (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = { body: event.data.text() };
    }
  }
  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title
      : "Mechowarts";
  const body = typeof data.body === "string" ? data.body : "";
  const url =
    typeof data.url === "string" && data.url.startsWith("/")
      ? data.url
      : "/dashboard";
  const tag = typeof data.tag === "string" ? data.tag : undefined;
  const options = {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    lang: "en",
    tag,
    renotify: Boolean(tag),
    data: { url, kind: data.kind || "update" },
  };
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const onScreen = windows.filter(
        (client) =>
          client.visibilityState === "visible" &&
          new URL(client.url).pathname.startsWith("/dashboard"),
      );
      for (const client of onScreen)
        client.postMessage({ type: "NOTIFICATION" });
      // The open page shows its own message, so a second one from the device
      // would only repeat it. Safari stops alerts from sites that skip one.
      if (onScreen.length && data.kind !== "test" && !IS_SAFARI) return;
      await self.registration.showNotification(title, options);
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw =
    event.notification.data && typeof event.notification.data.url === "string"
      ? event.notification.data.url
      : "/dashboard";
  let target;
  try {
    target = new URL(raw, self.location.origin);
  } catch {
    target = new URL("/dashboard", self.location.origin);
  }
  if (target.origin !== self.location.origin) {
    target = new URL("/dashboard", self.location.origin);
  }
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of windows) {
        if (new URL(client.url).origin !== target.origin) continue;
        if ("focus" in client) await client.focus();
        if ("navigate" in client && client.url !== target.href) {
          try {
            await client.navigate(target.href);
          } catch {
            // Focused client is still a useful fallback.
          }
        }
        return;
      }
      await clients.openWindow(target.href);
    })(),
  );
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of windows) {
        client.postMessage({ type: "PUSH_SUBSCRIPTION_CHANGE" });
      }
    })(),
  );
});
