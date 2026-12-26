// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { toast } from "sonner";
import type { ComponentProps } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useChatRead } from "@/lib/chat/read";
import type { Note } from "@/lib/notifications/feed";
import { NOTIFICATION_EVENT } from "@/lib/pwa/client";
import NotificationMenu from "./notification-menu";
import { noteTime } from "./notification-item";

const server = vi.hoisted(() => ({
  update: vi.fn(),
  attendance: vi.fn(),
  marks: vi.fn(),
  refresh: vi.fn(),
  path: "/dashboard",
}));
vi.mock("@/lib/notifications/actions", () => ({
  updateNotifications: server.update,
  savePushSubscription: vi.fn(),
  removePushSubscription: vi.fn(),
  sendTestNotification: vi.fn(),
}));
vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: server.attendance,
}));
vi.mock("@/lib/schedule/actions", () => ({
  savePrivateResultAction: server.marks,
}));
vi.mock("next/navigation", () => ({
  usePathname: () => server.path,
  useRouter: () => ({ refresh: server.refresh }),
}));
vi.mock("next/link", () => ({
  default: ({
    onNavigate,
    ...props
  }: ComponentProps<"a"> & { onNavigate?: () => void }) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onNavigate?.();
      }}
    />
  ),
}));

const now = Date.parse("2026-12-26T04:00:00Z");
const lesson: Note = {
  key: "class:one",
  kind: "class",
  title: "Signals class is over",
  body: "You are marked present.",
  href: "/dashboard/schedule/class-routine",
  at: now - 5 * 60_000,
  read: false,
  action: {
    type: "attendance",
    semesterId: "s",
    courseId: "c",
    occurrence: "one",
    absent: false,
  },
};
const exam: Note = {
  key: "test-done:ct",
  kind: "test",
  title: "EEE 2297 class test is over",
  body: "Add your marks when you get them.",
  href: "/dashboard/schedule/exam-schedule?board=test",
  at: now - 86_400_000,
  read: true,
  action: { type: "marks", testId: "ct", result: null },
};
const message: Note = {
  key: "chat:2408007:12",
  kind: "chat",
  title: "New message from Farhana",
  body: "Are you coming?",
  href: "/dashboard/chat?thread=2408007",
  at: now,
  read: false,
  action: { type: "open", label: "Reply" },
  chat: { thread: "2408007", message: 12 },
};

let notes: Note[];
let answer: () => Response;
const navigate = vi.fn();
function open() {
  render(
    <>
      <NotificationMenu onNavigate={navigate} />
      <Toaster />
    </>,
  );
  return userEvent.setup();
}
const bell = (name: string) => screen.findByRole("button", { name });
// Toasts are list items as well, so only look inside the menu.
const rows = () =>
  within(screen.getByRole("dialog", { name: "Notifications" })).queryAllByRole(
    "listitem",
  );
const arrive = (...items: Note[]) => {
  notes = [...items, ...notes];
  act(() => void window.dispatchEvent(new Event(NOTIFICATION_EVENT)));
};

beforeEach(() => {
  vi.clearAllMocks();
  notes = [lesson, exam];
  answer = () => Response.json({ now, notes });
  server.path = "/dashboard";
  server.update.mockResolvedValue({ ok: true });
  server.attendance.mockResolvedValue({ ok: true });
  server.marks.mockResolvedValue({ ok: true, data: { version: 1 } });
  useChatRead.setState({ read: null });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => answer()),
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  Element.prototype.setPointerCapture ??= vi.fn();
});
afterEach(() => {
  toast.dismiss();
  cleanup();
  vi.unstubAllGlobals();
});

it("counts unread notifications and filters the list to them", async () => {
  const user = open();
  await user.click(await bell("Notifications, 1 unread"));
  expect(rows()).toHaveLength(2);
  await user.click(screen.getByRole("button", { name: "Unread (1)" }));
  expect(rows()).toHaveLength(1);

  await user.click(screen.getByRole("button", { name: "Mark all as read" }));
  expect(server.update).toHaveBeenCalledWith({
    keys: ["class:one"],
    state: "read",
  });
  expect(screen.getByText("You have read everything")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "All" }));
  expect(rows()).toHaveLength(2);
});

it("clears everything, and can bring it back as it was", async () => {
  const user = open();
  await user.click(await bell("Notifications, 1 unread"));
  await user.click(screen.getByRole("button", { name: "Clear all" }));
  expect(server.update).toHaveBeenLastCalledWith({
    keys: ["class:one", "test-done:ct"],
    state: "cleared",
  });
  expect(screen.getByText("Nothing new")).toBeTruthy();
  expect(await screen.findByText("2 notifications cleared")).toBeTruthy();

  // It is in the menu, which stays open.
  await user.click(
    within(screen.getByRole("dialog", { name: "Notifications" })).getByRole(
      "button",
      { name: "Undo" },
    ),
  );
  expect(rows()).toHaveLength(2);
  await waitFor(() =>
    expect(server.update.mock.calls.slice(1)).toEqual([
      [{ keys: ["test-done:ct"], state: "read" }],
      [{ keys: ["class:one"], state: "unread" }],
    ]),
  );
  expect(await bell("Notifications, 1 unread")).toBeTruthy();
});

it("puts a notification back when clearing it fails", async () => {
  server.update.mockResolvedValue({ ok: false, error: "No connection." });
  const user = open();
  await user.click(await bell("Notifications, 1 unread"));
  await user.click(
    screen.getByRole("button", { name: "Clear: Signals class is over" }),
  );
  expect(await screen.findByText("No connection.")).toBeTruthy();
  await waitFor(() => expect(rows()).toHaveLength(2));
});

it("marks a class absent from the list and says so there", async () => {
  const user = open();
  await user.click(await bell("Notifications, 1 unread"));
  server.attendance.mockImplementation(async () => {
    notes = [
      {
        ...lesson,
        read: true,
        body: "You are marked absent.",
        action: { ...lesson.action, absent: true } as Note["action"],
      },
      exam,
    ];
    return { ok: true };
  });
  await user.click(screen.getByRole("button", { name: /^Mark absent/ }));
  expect(server.attendance).toHaveBeenCalledWith({
    semesterId: "s",
    courseId: "c",
    occurrence: "one",
    present: false,
  });
  expect(await screen.findByText("You are marked absent.")).toBeTruthy();
  expect(server.refresh).toHaveBeenCalled();

  server.attendance.mockResolvedValue({ ok: false, error: "Not open." });
  await user.click(screen.getByRole("button", { name: /^Mark present/ }));
  expect(server.attendance).toHaveBeenLastCalledWith(
    expect.objectContaining({ present: null }),
  );
  expect((await screen.findByRole("alert")).textContent).toBe("Not open.");
});

it("adds class test marks without leaving the page", async () => {
  const user = open();
  await user.click(await bell("Notifications, 1 unread"));
  await user.click(screen.getByRole("button", { name: /^Add marks/ }));
  const dialog = await screen.findByRole("dialog", { name: "Add marks" });
  await user.type(within(dialog).getByLabelText("Score out of 20"), "15.5");
  await user.click(within(dialog).getByRole("button", { name: "Save marks" }));
  expect(server.marks).toHaveBeenCalledWith(
    expect.objectContaining({
      assessmentId: "ct",
      kind: "test",
      score: "15.5",
    }),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("slides in only what arrives after the page opened", async () => {
  const user = open();
  await bell("Notifications, 1 unread");
  expect(screen.queryByText("Signals class is over")).toBeNull();

  arrive(message);
  expect(await screen.findByText("New message from Farhana")).toBeTruthy();
  await user.click(screen.getByRole("link", { name: /^Reply/ }));
  expect(navigate).toHaveBeenCalledWith(message.href);
  expect(server.update).toHaveBeenCalledWith({
    keys: [message.key],
    state: "read",
  });
});

it("shows the tabs of a new role at once", async () => {
  open();
  await bell("Notifications, 1 unread");
  arrive(message);
  await screen.findByText("New message from Farhana");
  expect(server.refresh).not.toHaveBeenCalled();
  arrive({
    ...message,
    key: "role:cr:24:1",
    kind: "work",
    title: "You are now class representative of 24 Series",
    chat: undefined,
  });
  await screen.findByText("You are now class representative of 24 Series");
  expect(server.refresh).toHaveBeenCalledTimes(1);
});

it("shows what arrives while another toast is leaving", async () => {
  open();
  await bell("Notifications, 1 unread");
  arrive(message);
  await screen.findByText("New message from Farhana");
  // Both changes land in one update, and the Toaster is deaf during its own.
  await act(async () => {
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 0));
    notes = [{ ...message, key: "exam:new", title: "New", chat: undefined }];
    window.dispatchEvent(new Event(NOTIFICATION_EVENT));
    toast.dismiss("chat:" + message.chat!.thread);
    await new Promise((done) => setTimeout(done, 50));
  });
  expect(await screen.findByText("New")).toBeTruthy();
});

it("shows one toast when several arrive together", async () => {
  const user = open();
  await bell("Notifications, 1 unread");
  arrive(...[1, 2, 3].map((n) => ({ ...lesson, key: "class:new" + n })));
  expect(await screen.findByText("3 new notifications")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Show them" }));
  await waitFor(() => expect(rows()).toHaveLength(5));
});

it("stays quiet in Chat, and follows what was read there", async () => {
  server.path = "/dashboard/chat";
  open();
  await bell("Notifications, 1 unread");
  arrive(message);
  await bell("Notifications, 2 unread");
  expect(screen.queryByText("New message from Farhana")).toBeNull();
  act(() => useChatRead.setState({ read: { "2408007": 12 } }));
  await bell("Notifications, 1 unread");
  expect(server.update).toHaveBeenCalledTimes(1);
});

it("offers another try when the list cannot be loaded", async () => {
  answer = () => new Response(null, { status: 500 });
  const user = open();
  await user.click(await bell("Notifications"));
  const again = await screen.findByRole(
    "button",
    { name: "Try again" },
    { timeout: 4000 },
  );
  answer = () => Response.json({ now, notes });
  await user.click(again);
  await waitFor(() => expect(rows()).toHaveLength(2));
});

it("writes times the way people say them", () => {
  const ago = (minutes: number) => noteTime(now - minutes * 60_000, now);
  expect(ago(0)).toBe("Just now");
  expect(ago(12)).toBe("12 min ago");
  expect(ago(90)).toBe("8:30 AM");
  expect(ago(24 * 60)).toBe("Yesterday");
  expect(ago(5 * 24 * 60)).toBe("21 Dec");
});
