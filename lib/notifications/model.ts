export type PushNotificationKind = "chat" | "schedule" | "test";

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
  kind?: PushNotificationKind;
}

export interface PushSubscriptionInput {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userAgent?: string;
}

export interface PushActionResult {
  ok: boolean;
  error?: string;
}

export function previewText(body: string, max = 140) {
  const text = body.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}

export function chatNotification(input: {
  senderName: string;
  body: string;
  recipientThread: string;
  groupName?: string | null;
}): PushNotificationPayload {
  const preview = previewText(input.body);
  const groupName = input.groupName?.trim() || null;
  return {
    title: groupName
      ? `New message in ${groupName}`
      : `New message from ${input.senderName}`,
    body: groupName ? `${input.senderName}: ${preview}` : preview,
    url: `/dashboard/chat?thread=${encodeURIComponent(input.recipientThread)}`,
    tag: `chat:${input.recipientThread}`,
    kind: "chat",
  };
}

export function schedulePublishedNotification(
  section: "routine" | "tests" | "finals",
  seriesCode: string,
): PushNotificationPayload {
  if (section === "routine") {
    return {
      title: "Class routine published",
      body: `${seriesCode} Series timetable is ready to view.`,
      url: "/dashboard/schedule/class-routine",
      tag: `schedule:routine:${seriesCode}`,
      kind: "schedule",
    };
  }
  if (section === "tests") {
    return {
      title: "Class tests published",
      body: `${seriesCode} Series class tests are ready to view.`,
      url: "/dashboard/schedule/exam-schedule?board=test",
      tag: `schedule:tests:${seriesCode}`,
      kind: "schedule",
    };
  }
  return {
    title: "Final exam routine published",
    body: `${seriesCode} Series final exam schedule is ready to view.`,
    url: "/dashboard/schedule/exam-schedule?board=final",
    tag: `schedule:finals:${seriesCode}`,
    kind: "schedule",
  };
}

export const testNotification: PushNotificationPayload = {
  title: "Mechowarts test notification",
  body: "Push notifications are working on this device.",
  url: "/dashboard",
  tag: "test",
  kind: "test",
};
