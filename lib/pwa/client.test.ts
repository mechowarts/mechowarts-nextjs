import { expect, it } from "vitest";
import { serializePushSubscription, urlBase64ToUint8Array } from "./client";

it("converts a URL-safe base64 VAPID key to bytes", () => {
  const bytes = urlBase64ToUint8Array("AQID-_8");
  expect(Array.from(bytes)).toEqual([1, 2, 3, 251, 255]);
});

it("serializes browser push subscriptions for the server", () => {
  const payload = serializePushSubscription({
    endpoint: "https://push.example.test/abc",
    expirationTime: null,
    toJSON: () => ({
      endpoint: "https://push.example.test/abc",
      keys: { p256dh: "p256", auth: "auth" },
    }),
    getKey: () => null,
  } as unknown as PushSubscription);
  expect(payload).toEqual({
    endpoint: "https://push.example.test/abc",
    keys: { p256dh: "p256", auth: "auth" },
    userAgent: expect.any(String),
  });
});

it("rejects incomplete subscriptions", () => {
  expect(
    serializePushSubscription({
      endpoint: "https://push.example.test/abc",
      expirationTime: null,
      toJSON: () => ({ endpoint: "https://push.example.test/abc", keys: {} }),
      getKey: () => null,
    } as unknown as PushSubscription),
  ).toBeNull();
});
