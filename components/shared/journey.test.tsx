// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Journey, { positionOnRoute } from "./journey";

const trigger = vi.hoisted(() => ({ update: () => {}, kill: vi.fn() }));
vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    matchMedia: () => {
      let dispose: () => void;
      return {
        add: (_: string, fn: () => () => void) => {
          dispose = fn();
        },
        revert: () => dispose(),
      };
    },
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: ({ onUpdate }: { onUpdate: () => void }) => {
      trigger.update = onUpdate;
      return trigger;
    },
  },
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each([true, false])(
  "follows the measured route without jumping at a year boundary (mobile %s)",
  (narrow) => {
    const first = { x: 200, y: 410, width: 110 },
      next = { x: 680, y: 1190, width: 120 };
    expect(positionOnRoute(first, next, 0, narrow)).toMatchObject({
      x: 200,
      y: 410,
      size: 110,
    });
    const middle = positionOnRoute(first, next, 0.5, narrow);
    expect(middle.x).toBe(narrow ? 0 : 440);
    expect(middle.y).toBe(800);
    expect(positionOnRoute(first, next, 1, narrow).y).toBe(next.y);
  },
);
it("reverses the same character and preserves the selected road", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("innerHeight", 1000);
  vi.stubGlobal("innerWidth", 1200);
  let offset = 0;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      if (this.parentElement?.hasAttribute("data-stop")) {
        const year = Number(
          this.closest("article")?.textContent?.match(/Year (\d)/)?.[1] ?? 5,
        );
        return new DOMRect(
          year * 100,
          430 + (year - 1) * 900 - offset,
          100,
          200,
        );
      }
      return new DOMRect(0, -offset, 1200, 4500);
    },
  );
  const view = render(
    <Journey>
      {[1, 2, 3, 4].map((year) => (
        <div key={year}>Year {year}</div>
      ))}
    </Journey>,
  );
  const student = view.container.querySelector<SVGElement>("[data-walker]")!;
  const hat = student.querySelector<SVGElement>("[data-hat]")!;
  const start = student.style.transform;
  function scroll(n: number) {
    offset = n;
    act(() => trigger.update());
  }
  scroll(450);
  const halfway = student.style.transform;
  expect(halfway).not.toBe(start);
  scroll(3600);
  expect(hat.style.opacity).toBe("1");
  fireEvent.click(screen.getByRole("button", { name: "Research" }));
  expect(screen.getByText(/graduate research/)).toBeTruthy();
  scroll(450);
  expect(student.style.transform).toBe(halfway);
  scroll(0);
  expect(student.style.transform).toBe(start);
  expect(hat.style.opacity).toBe("0");
  expect(view.container.querySelector("[data-walker]")).toBe(student);
  expect(
    screen.getByRole("button", { name: "Research", pressed: true }),
  ).toBeTruthy();
  view.unmount();
  expect(trigger.kill).toHaveBeenCalled();
});
