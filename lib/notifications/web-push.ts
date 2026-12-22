import "server-only";

import { sendNotification } from "web-push";
import type { PushSubscription } from "web-push";
import type { PushNotificationPayload } from "./model";

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushDeliveryResult {
  configured: boolean;
  sent: number;
  failed: number;
  staleIds: string[];
}

interface VapidConfig {
  subject: string;
  publicKey: string;
  privateKey: string;
}

function vapidConfig(): VapidConfig | null {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return null;
  const configuredSubject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:mechowarts@ruet.ac.bd";
  const subject = /^(mailto:|https:\/\/)/i.test(configuredSubject)
    ? configuredSubject
    : `mailto:${configuredSubject}`;
  return { subject, publicKey, privateKey };
}

export function isPushConfigured() {
  return vapidConfig() !== null;
}

function statusCode(error: unknown) {
  if (!error || typeof error !== "object") return 0;
  const code = (error as { statusCode?: unknown }).statusCode;
  return typeof code === "number" ? code : 0;
}

function chunks<T>(items: T[], size: number) {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export async function sendPushNotifications(
  subscriptions: PushSubscriptionRecord[],
  payload: PushNotificationPayload,
): Promise<PushDeliveryResult> {
  const config = vapidConfig();
  const empty = {
    configured: Boolean(config),
    sent: 0,
    failed: 0,
    staleIds: [] as string[],
  };
  if (!config || !subscriptions.length) return empty;

  const body = JSON.stringify(payload);
  const result = empty;
  for (const batch of chunks(subscriptions, 20)) {
    await Promise.all(
      batch.map(async (subscription) => {
        const target: PushSubscription = {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh,
            auth: subscription.auth,
          },
        };
        try {
          await sendNotification(target, body, {
            vapidDetails: config,
            TTL: payload.kind === "chat" ? 86_400 : 604_800,
            urgency: payload.kind === "chat" ? "high" : "normal",
            timeout: 10_000,
          });
          result.sent += 1;
        } catch (error) {
          result.failed += 1;
          const code = statusCode(error);
          if (code === 404 || code === 410) {
            result.staleIds.push(subscription.id);
          } else {
            console.error(
              "Web push delivery failed:",
              code ||
                (error instanceof Error ? error.message : "unknown error"),
            );
          }
        }
      }),
    );
  }
  return result;
}
