// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { chooseBid, saveBid } from "@/lib/tutoring/actions";
import Wall from "./wall";
import Yours from "./yours";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("@/lib/tutoring/actions", () => ({
  saveBid: vi.fn(async () => ({ ok: true })),
  withdrawBid: vi.fn(async () => ({ ok: true })),
  chooseBid: vi.fn(async () => ({ ok: true })),
  closeRequest: vi.fn(async () => ({ ok: true })),
  saveRequest: vi.fn(async () => ({ ok: true })),
  courseTopics: vi.fn(async () => ({ ok: true, data: [] })),
}));
beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const request = {
  id: "r1",
  version: 2,
  roll: "2408010",
  course: { code: "EEE 2297", title: "Signals" },
  topics: ["Convolution"],
  body: "I need help.",
  requirements: null,
  budget: 500,
  place: "either" as const,
  until: "2026-12-31",
  state: "open" as const,
  bids: 1,
};
const tutor = { roll: "2308007", name: "Nadia Islam", image: null };

it("sends a bid, or says there are none left", async () => {
  const user = userEvent.setup();
  const wall = (left: number) => (
    <Wall
      left={left}
      requests={[{ ...request, student: tutor, mayBid: true, own: undefined }]}
    />
  );
  const { rerender } = render(wall(0));
  await user.click(button(/Signals/));
  expect(screen.getByText(/no bids left/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Send bid" })).toBeNull();

  rerender(wall(3));
  await user.type(screen.getByLabelText("Your price, in taka"), "400");
  await user.type(
    screen.getByLabelText("How you would teach it"),
    "We solve past papers.",
  );
  await user.click(button("Send bid"));
  expect(saveBid).toHaveBeenCalledWith({
    id: "r1",
    version: 2,
    bid: { price: 400, minutes: 60, message: "We solve past papers." },
  });
});

it("asks before choosing, and agrees on what was shown", async () => {
  const user = userEvent.setup();
  render(
    <Yours
      requests={[
        {
          ...request,
          offers: [{ tutor, price: 450, minutes: 90, message: "Two parts." }],
        },
      ]}
      bids={[]}
      lessons={[]}
      form={{ courses: [], today: "2026-12-25" }}
    />,
  );
  await user.click(button(/Signals/));
  // It can't change once somebody has bid.
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  await user.click(button("Choose Nadia Islam"));
  expect(screen.getByText(/450 taka for 1 hour 30 minutes\. The/)).toBeTruthy();
  expect(chooseBid).not.toHaveBeenCalled();
  await user.click(button("Choose"));
  expect(chooseBid).toHaveBeenCalledWith({
    id: "r1",
    tutor: "2308007",
    price: 450,
    minutes: 90,
  });
});
