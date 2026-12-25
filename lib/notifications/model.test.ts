import { expect, it } from "vitest";
import {
  chatNotification,
  previewText,
  schedulePublishedNotification,
  testNotification,
} from "./model";

it("trims and truncates message previews", () => {
  expect(previewText("  hello\n  world  ")).toBe("hello world");
  const long = "a".repeat(200);
  const preview = previewText(long, 20);
  expect(preview).toHaveLength(20);
  expect(preview.endsWith("…")).toBe(true);
});

it("builds chat notifications for direct messages and groups", () => {
  const direct = chatNotification({
    senderName: "Niloy",
    body: "Class test is tomorrow",
    recipientThread: "2408001",
  });
  expect(direct).toMatchObject({
    title: "New message from Niloy",
    body: "Class test is tomorrow",
    url: "/dashboard/chat?thread=2408001",
    tag: "chat:2408001",
    kind: "chat",
  });

  const group = chatNotification({
    senderName: "Arif",
    body: "Notes uploaded",
    recipientThread: "series",
    groupName: "24 Series",
  });
  expect(group).toMatchObject({
    title: "New message in 24 Series",
    body: "Arif: Notes uploaded",
    url: "/dashboard/chat?thread=series",
    tag: "chat:series",
  });

  const privateGroup = chatNotification({
    senderName: "Samir",
    body: "Study at 9?",
    recipientThread: "c2f7a2f0-57a4-4d5d-9e7e-5f4b0a6c1d2e",
    groupName: "  ",
  });
  expect(privateGroup.title).toBe("New message from Samir");
  expect(privateGroup.url).toBe(
    "/dashboard/chat?thread=c2f7a2f0-57a4-4d5d-9e7e-5f4b0a6c1d2e",
  );
});

it("builds schedule publish notifications with the right destination", () => {
  expect(schedulePublishedNotification("routine", "24")).toMatchObject({
    title: "Class routine published",
    url: "/dashboard/schedule/class-routine",
    tag: "schedule:routine:24",
  });
  expect(schedulePublishedNotification("tests", "24")).toMatchObject({
    title: "Class tests published",
    url: "/dashboard/schedule/exam-schedule?board=test",
    tag: "schedule:tests:24",
  });
  expect(schedulePublishedNotification("finals", "23")).toMatchObject({
    title: "Final exam routine published",
    url: "/dashboard/schedule/exam-schedule?board=final",
    tag: "schedule:finals:23",
  });
  expect(testNotification.url).toBe("/dashboard");
});
