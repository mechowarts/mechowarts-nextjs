// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useScheduleAction } from "./use-schedule-action";

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

// Next finishes an action a moment after its answer. Until then it puts a
// refresh off, and the next page would be drawn from its old copy.
it("refreshes after Next is done with the action, and before the next page", async () => {
  const order: string[] = [];
  router.refresh.mockImplementation(() => order.push("refresh"));
  const { result } = renderHook(() => useScheduleAction());
  await act(async () => {
    await result.current.run(
      () => {
        const answer = Promise.resolve({ ok: true as const });
        void answer
          .then(() => {})
          .then(() => {})
          .then(() => order.push("next is done"));
        return answer;
      },
      () => order.push("next page"),
    );
  });
  expect(order).toEqual(["next is done", "refresh", "next page"]);
});

it("keeps an error only as long as the same thing is tried", async () => {
  const { result, rerender } = renderHook(
    ({ room }) => useScheduleAction(room),
    { initialProps: { room: "" } },
  );
  const fail = (stale?: boolean) =>
    act(async () => {
      await result.current.run(() =>
        Promise.resolve({ ok: false as const, error: "No.", stale }),
      );
    });
  await fail();
  expect(result.current.error?.message).toBe("No.");
  rerender({ room: "302" });
  expect(result.current.error).toBeNull();

  // Somebody else's change is still there, whatever is typed.
  await fail(true);
  rerender({ room: "303" });
  expect(result.current.error?.stale).toBe(true);
});
