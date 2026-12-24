// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import curriculum from "@/data/curriculum.json";
import { elbowFor, withinReach } from "./arm";
import Roads from "./roads";
import { courses, credits, roads } from "./story";
import YearThree, { poseAt, reach } from "./year-three";
import { OPENING, restAt, step } from "./year-four";
import { drive, sense } from "./year-two";

vi.mock("./scene", async (original) => ({
  ...(await original<typeof import("./scene")>()),
  trackScroll: () => () => {},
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
  expect(year(courses.motors.code)).toBe("2");
  expect(year(courses.micro.code)).toBe("3");
  expect(year(courses.vision.code)).toBe("4");
  expect(year(courses.project.code)).toBe("4");
  expect(credits).toBe(160);
});

it("drives the robot to the light and reads the nearer side brighter", () => {
  let robot = { x: 0, y: 0, heading: 0 };
  const light = { x: 200, y: -300 };
  const { left, right } = sense(robot, light);
  expect(left).toBeGreaterThan(right);
  for (let i = 0; i < 240; i++) robot = drive(robot, light, 1 / 60, 400);
  expect(Math.hypot(robot.x - light.x, robot.y - light.y)).toBeLessThan(16);
});

it.each([350, 480, 600, 680])(
  "finds and lifts a block dropped at %i",
  (blockX) => {
    let demo = { ...OPENING, blockX, blockY: 160, started: true };
    for (let i = 0; i < 40; i++) demo = step(demo, 1 / 60);
    expect(demo.blockY).toBe(restAt(blockX));
    expect(demo.held).toBe(false);
    for (let i = 0; i < 240; i++) demo = step(demo, 1 / 60);
    expect(demo.held).toBe(true);
    expect(demo.blockY).toBeLessThan(220);
  },
);

it("only watches while the visitor holds the block", () => {
  let demo = { ...OPENING, dragged: true, started: true, blockX: 640 };
  for (let i = 0; i < 300; i++) demo = step(demo, 1 / 60);
  expect(demo.held).toBe(false);
  expect(demo.x).toBeCloseTo(640, 0);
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
