export const pushPublicKey =
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ?? "";

/** Sent to the page when a push arrives while it is on screen. */
export const NOTIFICATION_EVENT = "mechowarts:notification";

let registrationPromise: Promise<ServiceWorkerRegistration | null> | null =
  null;

export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIos() {
  if (typeof navigator === "undefined") return false;
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return Promise.resolve(null);
  }
  if (!registrationPromise) {
    const suffix = process.env.NODE_ENV === "production" ? "" : "?dev=1";
    registrationPromise = navigator.serviceWorker
      .register(`/sw.js${suffix}`, { scope: "/" })
      .catch((error) => {
        registrationPromise = null;
        throw error;
      });
  }
  return registrationPromise;
}

export async function activeServiceWorker() {
  await registerServiceWorker();
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  return navigator.serviceWorker.ready;
}

export function urlBase64ToUint8Array(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function base64Url(bytes: ArrayBuffer | null) {
  if (!bytes) return null;
  const view = new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function serializePushSubscription(subscription: PushSubscription): {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string;
} | null {
  const data = subscription.toJSON();
  const p256dh =
    data.keys?.p256dh ??
    base64Url(subscription.getKey?.("p256dh") ?? null) ??
    undefined;
  const auth =
    data.keys?.auth ??
    base64Url(subscription.getKey?.("auth") ?? null) ??
    undefined;
  if (!data.endpoint || !p256dh || !auth) return null;
  return {
    endpoint: data.endpoint,
    keys: { p256dh, auth },
    userAgent:
      typeof navigator !== "undefined"
        ? navigator.userAgent.slice(0, 300)
        : undefined,
  };
}

export async function existingPushSubscription() {
  const registration = await activeServiceWorker();
  if (!registration?.pushManager) return null;
  return registration.pushManager.getSubscription();
}

export async function getOrCreatePushSubscription() {
  const registration = await activeServiceWorker();
  if (!registration?.pushManager) {
    throw new Error("Push notifications are not supported in this browser.");
  }
  const existing = await registration.pushManager.getSubscription();
  if (existing) return existing;
  if (!pushPublicKey) {
    throw new Error("Push notifications are not configured yet.");
  }
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(pushPublicKey),
  });
}
