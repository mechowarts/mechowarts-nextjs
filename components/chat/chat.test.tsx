// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Chat from "./chat";
import { refreshChat, sendMessage, olderMessages } from "@/lib/chat/actions";

vi.mock("@/lib/chat/actions", () => ({
  refreshChat: vi.fn(),
  sendMessage: vi.fn(),
  olderMessages: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
});
it("shows who is online and drops the status when refreshing fails", async () => {
  const initial = {
    groups: [],
    me: "2408001",
    messages: [],
    previews: [],
    more: false,
    online: ["2408001", "2408002", "2308003"],
  };
  vi.mocked(refreshChat).mockResolvedValue(initial);
  render(
    <Chat
      people={[
        { roll: "2408002", name: "Anika", image: null },
        { roll: "2408004", name: "Rafi", image: null },
      ]}
      initial={initial}
      incomplete={false}
    />,
  );
  expect(screen.getByText("Class group · 1 classmate online")).toBeTruthy();
  expect(screen.getByRole("button", { name: /Rafi/ }).textContent).not.toMatch(
    /Online/,
  );
  fireEvent.click(screen.getByRole("button", { name: /Anika.*Online/ }));
  expect(screen.getByText("2408002 · Online")).toBeTruthy();

  vi.mocked(refreshChat).mockRejectedValue(new Error("offline"));
  // Refreshes are skipped while one is running, so keep asking.
  await waitFor(() => {
    fireEvent.focus(window);
    expect(screen.getByText("2408002 · Offline")).toBeTruthy();
  });
});
it("searches by roll, keeps drafts separate and retries a DM without duplicating it", async () => {
  const me = "2308001",
    roll = "2408002";
  const initial = {
    groups: [],
    me,
    messages: [],
    previews: [],
    more: false,
    online: [],
  };
  const message = {
    id: 3,
    sender: me,
    recipient: roll,
    createdAt: new Date().toISOString(),
    body: "Lab notes",
  };
  vi.mocked(refreshChat).mockImplementation(async (thread) =>
    thread === roll
      ? {
          ...initial,
          messages: [{ ...message, id: 2, body: "Previous" }],
          more: true,
        }
      : initial,
  );
  vi.mocked(olderMessages).mockResolvedValue({
    me,
    more: false,
    messages: [{ ...message, id: 1, body: "First message" }],
  });
  vi.mocked(sendMessage)
    .mockRejectedValueOnce(Error())
    .mockResolvedValue({ message });
  render(
    <Chat
      people={[{ roll, name: "Anika", image: null }]}
      initial={initial}
      incomplete={false}
    />,
  );
  const field = () => screen.getByRole("textbox", { name: /Message / });
  const send = () => screen.getByRole("button", { name: "Send message" });
  expect(send().hasAttribute("disabled")).toBe(true);
  fireEvent.change(field(), { target: { value: "Group draft" } });
  fireEvent.change(screen.getByLabelText("Search by name or roll"), {
    target: { value: "2408" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Anika/ }));
  await screen.findByText("Previous");
  fireEvent.click(screen.getByText("Load earlier messages"));
  await screen.findByText("First message");
  expect(olderMessages).toHaveBeenCalledWith(roll, 2);
  expect((field() as HTMLTextAreaElement).value).toBe("");
  fireEvent.change(field(), { target: { value: message.body } });
  fireEvent.click(send());
  await screen.findByText(/Message not sent/);
  fireEvent.click(send());
  await waitFor(() => expect((field() as HTMLTextAreaElement).value).toBe(""));
  const calls = vi.mocked(sendMessage).mock.calls;
  expect(calls[0][0]).toMatchObject({
    thread: roll,
    body: message.body,
    expectedRoll: me,
  });
  expect(calls[1]).toEqual(calls[0]);
  fireEvent.click(screen.getByLabelText("Clear search"));
  fireEvent.click(screen.getByRole("button", { name: /23 Series/ }));
  expect((field() as HTMLTextAreaElement).value).toBe("Group draft");
});

it("shows a message at once and marks other conversations as unread", async () => {
  localStorage.clear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  const me = "2408001",
    roll = "2408002";
  const createdAt = new Date().toISOString();
  const dm = { id: 5, sender: roll, recipient: me, createdAt, body: "Hello" };
  const initial = {
    groups: [],
    me,
    messages: [],
    previews: [dm],
    more: false,
    online: [],
  };
  vi.mocked(refreshChat).mockResolvedValue({
    ...initial,
    previews: [{ ...dm, id: 6, body: "Are you there?" }],
  });
  let deliver: (sent: Awaited<ReturnType<typeof sendMessage>>) => void;
  vi.mocked(sendMessage).mockReset();
  vi.mocked(sendMessage).mockReturnValue(
    new Promise((resolve) => (deliver = resolve)),
  );
  render(
    <Chat
      people={[{ roll, name: "Anika", image: null }]}
      initial={initial}
      incomplete={false}
    />,
  );
  // Read on a new device, then unread once something newer arrives.
  expect(screen.queryByText("Unread")).toBeNull();
  await screen.findByText("Are you there?");
  expect(screen.getByText("Unread")).toBeTruthy();

  const field = screen.getByRole("textbox", {
    name: /Message /,
  }) as HTMLTextAreaElement;
  fireEvent.change(field, { target: { value: "See https://ruet.ac.bd." } });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(field.value).toBe("");
  expect(screen.getByText("Sending…")).toBeTruthy();
  expect(screen.getByRole("link", { name: "https://ruet.ac.bd" })).toBeTruthy();
  deliver!({
    message: {
      id: 7,
      sender: me,
      recipient: null,
      createdAt,
      body: "See https://ruet.ac.bd.",
    },
  });
  await waitFor(() => expect(screen.queryByText("Sending…")).toBeNull());
  expect(screen.getAllByText(/^See/).length).toBeGreaterThan(0);
});
