// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import YearOne from "./year-one";

const scroll = vi.hoisted(() => ({
  to: (() => {}) as (progress: number) => void,
  stop: vi.fn(),
}));
vi.mock("./scene", async (original) => ({
  ...(await original<typeof import("./scene")>()),
  trackScroll: (_: HTMLElement, report: (progress: number) => void) => {
    scroll.to = report;
    return scroll.stop;
  },
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(900);
  Element.prototype.setPointerCapture = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const lab = { code: "MTE 1102", title: "Mechatronic Systems Sessional" };
const pin = (number: number) =>
  screen.getByRole<HTMLInputElement>("radio", { name: `Pin ${number}` });

function drag(from: number, dx: number, dy = 0) {
  const label = pin(from).closest("label")!;
  fireEvent.pointerDown(label, { button: 0, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(label, { clientX: dx, clientY: dy });
  fireEvent.pointerUp(label);
  // Browsers finish a captured drag with a click on the original label.
  fireEvent.click(label);
}

it("lights the LED on pin 13, then shows tomorrow's lab", () => {
  render(<YearOne lab={lab} arduino={lab} />);
  expect(pin(12).checked).toBe(true);
  fireEvent.click(pin(11));
  expect(screen.getByRole("status").textContent).toContain("Nothing on pin 11");
  fireEvent.click(pin(13));
  expect(screen.getByRole("status").textContent).toContain("it flashes");
  expect(screen.queryByText("Mechatronic Systems Sessional")).toBeNull();
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByText("Mechatronic Systems Sessional")).toBeTruthy();
  fireEvent.click(pin(10));
  expect(screen.queryByText("Mechatronic Systems Sessional")).toBeNull();
});

it("moves the wire by dragging and springs back from empty space", () => {
  render(<YearOne lab={lab} arduino={lab} />);
  drag(12, 76, 0);
  expect(pin(11).checked).toBe(true);
  drag(11, 76, -300);
  expect(pin(11).checked).toBe(true);
  drag(11, -152, 0);
  expect(pin(13).checked).toBe(true);
});

it("solves itself once when the visitor scrolls on", () => {
  const view = render(<YearOne lab={lab} arduino={lab} />);
  act(() => scroll.to(0.4));
  expect(pin(12).checked).toBe(true);
  act(() => scroll.to(0.6));
  expect(pin(13).checked).toBe(true);
  fireEvent.click(pin(9));
  act(() => scroll.to(0.7));
  expect(pin(9).checked).toBe(true);
  view.unmount();
  expect(scroll.stop).toHaveBeenCalled();
});
