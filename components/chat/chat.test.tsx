// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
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
it("searches by roll, keeps drafts separate and retries a DM without duplicating it", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  const me = "2308001",
    roll = "2408002";
  const initial = { groups: [], me, messages: [], previews: [], more: false };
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
