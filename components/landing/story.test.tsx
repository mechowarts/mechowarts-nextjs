// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import curriculum from "@/data/curriculum.json";
import { elbowFor, withinReach } from "./arm";
import Roads from "./roads";
import { courses, credits, roads } from "./story";
import YearThree, { poseAt, reach } from "./year-three";
import YearTwo, { lightAt } from "./year-two";

const scroll = vi.hoisted(() => ({
  to: (() => {}) as (progress: number) => void,
}));
vi.mock("./scene", async (original) => ({
  ...(await original<typeof import("./scene")>()),
  trackScroll: (_: HTMLElement, report: (progress: number) => void) => {
    scroll.to = report;
    return () => {};
  },
}));
beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: true })));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("names courses from the syllabus, in the year each scene is set", () => {
  const year = (code: string) =>
    curriculum.find((item) => item.code === code)?.level[0];
  expect(courses.lab.title).toBe("Mechatronic Systems Sessional");
  expect(year(courses.lab.code)).toBe("1");
  expect(year(courses.sensors.code)).toBe("2");
  expect(year(courses.micro.code)).toBe("3");
  expect(year(courses.vision.code)).toBe("4");
  expect(year(courses.project.code)).toBe("4");
  expect(credits).toBe(160);
});

it("follows the scroll until the visitor takes hold of the sun", () => {
  render(<YearTwo sensors={courses.sensors} />);
  const status = () => screen.getByRole("status").textContent;
  expect(lightAt(0)).toBe(980);
  act(() => scroll.to(0.7));
  expect(status()).toContain("by itself");
  act(() => scroll.to(0));
  expect(status()).toContain("Drag the sun");
  const time = screen.getByRole<HTMLInputElement>("slider");
  fireEvent.change(time, { target: { value: "80" } });
  expect(status()).toContain("by itself");
  act(() => scroll.to(0.3));
  expect(time.value).toBe("80");
});

it("picks up the block and releases it only on the pad", () => {
  const start = poseAt(0);
  expect(reach(start, 520, 402).holding).toBe(false);
  const held = reach(start, 450, 402);
  expect(held.holding).toBe(true);
  const carried = reach(held, 560, 402);
  expect(carried).toMatchObject({ holding: true, done: false });
  expect(carried.blockX).toBeCloseTo(560);
  expect(reach(carried, 650, 402)).toMatchObject({
    holding: false,
    done: true,
    blockX: 650,
  });
  expect(poseAt(0.6).holding).toBe(true);
  expect(poseAt(1).done).toBe(true);
});

it("keeps both links attached anywhere the claw can go", () => {
  for (const [x, y] of [
    [0, 0],
    [900, 0],
    [690, 404],
    [450, 402],
    [650, 402],
  ]) {
    const tip = withinReach(x, y);
    const elbow = elbowFor(tip.x, tip.y);
    expect(Math.hypot(elbow.x - 240, elbow.y - 350)).toBeCloseTo(230);
    expect(Math.hypot(tip.x - elbow.x, tip.y - 66 - elbow.y)).toBeCloseTo(230);
  }
});

it("steers the arm with the keyboard sliders", () => {
  render(<YearThree micro={courses.micro} />);
  const slide = (name: string, value: number) =>
    fireEvent.change(screen.getByRole("slider", { name }), {
      target: { value: String(value) },
    });
  slide("Reach", 450);
  slide("Height above the table", 0);
  expect(screen.getByText("The gripper’s holding!")).toBeTruthy();
  slide("Height above the table", 140);
  slide("Reach", 650);
  slide("Height above the table", 0);
  expect(screen.getByText("Same time tomorrow?")).toBeTruthy();
});

it("changes the road", () => {
  render(<Roads roads={roads}>Sign in</Roads>);
  fireEvent.click(screen.getByRole("button", { name: "Industry" }));
  expect(screen.getByText(/Industrial Training/)).toBeTruthy();
});
