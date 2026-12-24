// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Presence from "./presence";
import { markOnline } from "@/lib/presence/actions";

vi.mock("@/lib/presence/actions", () => ({ markOnline: vi.fn() }));

let hidden = false;
beforeEach(() => {
  hidden = false;
  vi.useFakeTimers();
  vi.mocked(markOnline).mockReset().mockResolvedValue(undefined);
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("reports once a minute, only while the tab is visible", () => {
  const view = render(<Presence />);
  expect(markOnline).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60_000);
  expect(markOnline).toHaveBeenCalledTimes(2);

  hidden = true;
  vi.advanceTimersByTime(180_000);
  expect(markOnline).toHaveBeenCalledTimes(2);

  hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  document.dispatchEvent(new Event("visibilitychange"));
  expect(markOnline).toHaveBeenCalledTimes(3);

  view.unmount();
  vi.advanceTimersByTime(120_000);
  expect(markOnline).toHaveBeenCalledTimes(3);
});

it("keeps reporting after a failed request", async () => {
  vi.mocked(markOnline).mockRejectedValueOnce(new Error("offline"));
  render(<Presence />);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(markOnline).toHaveBeenCalledTimes(2);
});
