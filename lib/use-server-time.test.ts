import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { serverClock, serverTime } from "./use-server-time";

beforeEach(() => {
  vi.useFakeTimers();
  serverClock.ahead = -Infinity;
});
afterEach(() => vi.useRealTimers());

it("goes on by itself, and is never put back by an old page", () => {
  expect(serverTime(1000)).toBe(1000);
  vi.advanceTimersByTime(5000);
  expect(serverTime(1000)).toBe(6000);
  // An answer that took a second to arrive, and then a faster one.
  expect(serverTime(5000)).toBe(6000);
  expect(serverTime(6400)).toBe(6400);
  vi.advanceTimersByTime(600);
  expect(serverTime(1000)).toBe(7000);
});
