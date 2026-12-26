// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  courseExtras,
  decidePayment,
  finishPages,
  publishNote,
  saveNote,
  sendPayment,
} from "@/lib/notes/actions";
import type { NoteView } from "@/lib/notes/data";
import { SIGNED_OUT } from "@/lib/signed-out";
import { sendPages } from "./make-pages";
import NoteForm, { AddNote } from "./note-form";
import NotePage from "./note-page";
import { OwnerTools, PaymentRow } from "./note-tools";
import Reader from "./reader";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/lib/notes/actions", () => ({
  courseExtras: vi.fn(async () => ({
    ok: true,
    data: {
      topics: ["Fourier series"],
      slides: [{ id: "s1", title: "Lecture 1" }],
      books: [],
    },
  })),
  saveNote: vi.fn(async () => ({ ok: true, data: { id: "n1" } })),
  finishPages: vi.fn(async () => ({ ok: true })),
  publishNote: vi.fn(async () => ({ ok: true })),
  removeNote: vi.fn(async () => ({ ok: true, data: { kept: false } })),
  sendPayment: vi.fn(async () => ({ ok: true })),
  decidePayment: vi.fn(async () => ({ ok: true })),
}));
vi.mock("./make-pages", () => ({ sendPages: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const course = { code: "EEE 2297", title: "Signals", level: "2-2" };
const form = { courses: [course], level: "2-2", paid: true };
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const page = (page: number) => ({ page, width: 700, height: 990 });
const note = (part: Partial<NoteView> = {}): NoteView => ({
  id: "n1",
  title: "Solved examples",
  topics: [],
  about: null,
  state: "published",
  driveUrl: null,
  price: 50,
  payTo: "01712345678",
  ownerAway: false,
  buyers: { paid: 0, waiting: 0 },
  course,
  owner: { roll: "2308007", name: "Nadia Islam", image: null },
  links: [],
  pages: [page(1), page(2), page(3)],
  mine: false,
  full: false,
  admin: false,
  purchase: null,
  ...part,
});

it("shares a Drive link with slides and a video", async () => {
  const user = userEvent.setup();
  const done = vi.fn();
  render(<NoteForm {...form} course="EEE 2297" onDone={done} />);
  await user.type(screen.getByLabelText("Title"), "Solved examples");
  await user.click(await screen.findByLabelText("Lecture 1"));
  expect(courseExtras).toHaveBeenCalledWith("EEE 2297");
  await user.type(
    screen.getByLabelText("Google Drive link"),
    "https://drive.google.com/drive/folders/1AbC",
  );
  await user.click(button("Add a link"));
  await user.type(screen.getByLabelText("Title of link 1"), "Lecture");
  await user.type(
    screen.getByLabelText("Address of link 1"),
    "https://youtu.be/x",
  );
  await user.click(button("Share notes"));
  await waitFor(() => expect(done).toHaveBeenCalledWith("n1"));
  expect(saveNote).toHaveBeenCalledWith({
    id: undefined,
    note: {
      kind: "free",
      title: "Solved examples",
      course: "EEE 2297",
      topics: [],
      about: "",
      links: [
        { kind: "slide", id: "s1" },
        { kind: "link", title: "Lecture", url: "https://youtu.be/x" },
      ],
      driveUrl: "https://drive.google.com/drive/folders/1AbC",
    },
  });
});

it("asks before the form closes over what was typed", async () => {
  const user = userEvent.setup();
  render(
    <>
      <AddNote {...form} />
      <OwnerTools note={note({ mine: true })} form={form} />
    </>,
  );
  for (const opener of ["Add notes", "Edit"]) {
    await user.click(button(opener));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(button(opener));
    await user.type(screen.getByLabelText("Title"), " two");
    await user.keyboard("{Escape}");
    await user.click(button("Keep writing"));
    expect(screen.getByLabelText<HTMLInputElement>("Title").value).toMatch(
      / two$/,
    );
    await user.keyboard("{Escape}");
    await user.click(button("Close it"));
    expect(screen.queryByRole("dialog")).toBeNull();
  }
});

it("doesn't offer to sell when paid notes are not set up", () => {
  render(<NoteForm {...form} paid={false} onDone={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Paid" })).toBeNull();
});

it("shows a buyer one page, and how to pay", async () => {
  const user = userEvent.setup();
  render(<NotePage note={note()} form={form} />);
  expect(screen.getAllByRole("img", { name: /^Page/ })).toHaveLength(1);
  expect(screen.getByText("01712345678")).toBeTruthy();
  await user.type(screen.getByLabelText("Transaction ID"), "BLP4X7K2QM");
  await user.click(button("I have paid"));
  expect(sendPayment).toHaveBeenCalledWith({
    id: "n1",
    reference: "BLP4X7K2QM",
  });
});

it("asks nobody for money while the owner can't sign in", () => {
  const away = { ownerAway: true, payTo: null };
  const { rerender } = render(<NotePage note={note(away)} form={form} />);
  expect(screen.getByText(/pages, can’t be bought now/)).toBeTruthy();
  expect(screen.getByText(/Please don’t send money/)).toBeTruthy();
  expect(screen.queryByLabelText("Transaction ID")).toBeNull();

  const show = (state: "waiting" | "refused" | "paid") =>
    rerender(
      <NotePage
        note={note({
          ...away,
          full: state === "paid",
          purchase: { state, reference: "BLP4X7K2QM" },
        })}
        form={form}
      />,
    );
  show("waiting");
  expect(screen.getByText("Your payment can’t be checked now")).toBeTruthy();
  expect(
    screen.getByText(/BLP4X7K2QM.*class representative of 23 Series/),
  ).toBeTruthy();
  show("refused");
  expect(screen.getByText(/did not find transaction ID BLP4/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "I have paid" })).toBeNull();
  // Whoever bought it reads on, and hears nothing about it.
  show("paid");
  expect(screen.getAllByRole("img", { name: /^Page/ })).toHaveLength(3);
  expect(screen.queryByText(/can’t sign in/)).toBeNull();
});

it("lets a buyer correct their payment after the note went off sale", async () => {
  const user = userEvent.setup();
  const purchase = { state: "refused" as const, reference: "BLP4X7K2QM" };
  render(<NotePage note={note({ state: "archived", purchase })} form={form} />);
  expect(screen.getByText("These notes are not on sale any more")).toBeTruthy();
  expect(screen.queryByText("01712345678")).toBeNull();
  await user.click(button("I have paid"));
  expect(sendPayment).toHaveBeenCalled();
});

it.each([
  [404, "These notes are no longer here.", null],
  [401, SIGNED_OUT, "Try again"],
  [500, "Page 1 could not be opened.", "Try again"],
])("says why a page did not open (%i)", async (status, text, again) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ error: text }, { status })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private see: (seen: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.see([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  render(<Reader id="n1" title="Notes" pages={[page(1)]} total={1} />);
  expect((await screen.findByRole("alert")).textContent).toBe(text);
  expect(!!screen.queryByRole("button", { name: "Try again" })).toBe(!!again);
  expect(!!screen.queryByRole("link", { name: "Sign in" })).toBe(
    status === 401,
  );
});

it("opens every page after the payment, without asking for money", () => {
  const purchase = { state: "paid" as const, reference: "BLP4X7K2QM" };
  render(<NotePage note={note({ full: true, purchase })} form={form} />);
  expect(screen.getAllByRole("img", { name: /^Page/ })).toHaveLength(3);
  expect(screen.queryByLabelText("Transaction ID")).toBeNull();
  expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
});

it("sends the owner's file, then publishes it", async () => {
  const user = userEvent.setup();
  vi.mocked(sendPages).mockResolvedValue({ pages: 2 });
  const draft = note({ mine: true, full: true, state: "draft", pages: [] });
  const { container, rerender } = render(<NotePage note={draft} form={form} />);
  const file = new File(["%PDF"], "notes.pdf", { type: "application/pdf" });
  await user.upload(
    container.querySelector<HTMLInputElement>('input[type="file"]')!,
    file,
  );
  await waitFor(() =>
    expect(finishPages).toHaveBeenCalledWith({ id: "n1", pages: 2 }),
  );
  rerender(
    <NotePage note={{ ...draft, pages: [page(1), page(2)] }} form={form} />,
  );
  // The button comes after the pages, and says how many there are.
  expect(screen.getByText("Look through your 2 pages")).toBeTruthy();
  expect(
    screen
      .getByRole("img", { name: "Page 2 of 2" })
      .compareDocumentPosition(button("Publish for 50 taka")),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  await user.click(button("Publish for 50 taka"));
  expect(publishNote).not.toHaveBeenCalled();
  expect(screen.getByText("Publish 2 pages for 50 taka?")).toBeTruthy();
  await user.click(button("Publish"));
  expect(publishNote).toHaveBeenCalledWith({ id: "n1", pages: 2 });
  rerender(
    <NotePage
      note={{ ...draft, state: "published", pages: [page(1), page(2)] }}
      form={form}
    />,
  );
  expect(screen.getByText("Your notes are on sale for 50 taka")).toBeTruthy();
  expect(screen.getByText(/On sale for 50 taka, 2 pages/)).toBeTruthy();
});

it("tells the administrator whose files they are, and who hears of it", async () => {
  const user = userEvent.setup();
  const free = { price: null, payTo: null, driveUrl: "https://x", admin: true };
  render(<NotePage note={note(free)} form={form} />);
  await user.click(button("Delete"));
  const question = screen.getByRole("alertdialog").textContent;
  expect(question).toContain("The files on Google Drive stay as they are.");
  expect(question).toContain("The bell tells Nadia Islam about it.");
  await user.keyboard("{Escape}");
  cleanup();
  render(<NotePage note={note({ ...free, mine: true })} form={form} />);
  await user.click(button("Delete"));
  expect(screen.getByRole("alertdialog").textContent).toMatch(
    /Your files on Google Drive stay as they are\.(?!.*bell)/,
  );
});

it("tells the administrator who paid before they delete a note", async () => {
  const user = userEvent.setup();
  const ask = async (paid: number, waiting: number) => {
    render(
      <NotePage
        note={note({ full: true, admin: true, buyers: { paid, waiting } })}
        form={form}
      />,
    );
    await user.click(button("Delete"));
    const text = screen.getByRole("alertdialog").textContent;
    cleanup();
    return text;
  };
  expect(await ask(0, 0)).toMatch(
    /Nobody has paid for them\. The bell tells Nadia Islam about it/,
  );
  expect(await ask(2, 1)).toMatch(
    /2 students bought them and will lose them\. 1 student paid and still waits for an answer\. The bell tells them and Nadia Islam/,
  );
});

it("never offers a draft whose first page did not arrive", () => {
  render(
    <NotePage
      note={note({
        mine: true,
        full: true,
        state: "draft",
        pages: [page(2), page(3)],
      })}
      form={form}
    />,
  );
  expect(screen.queryByRole("button", { name: /Publish/ })).toBeNull();
  expect(screen.getByText(/Not all the pages arrived/)).toBeTruthy();
});

it("says what went wrong with a file, and saves nothing", async () => {
  const user = userEvent.setup();
  vi.mocked(sendPages).mockResolvedValue({ error: "This PDF has a password." });
  const { container } = render(
    <NotePage
      note={note({ mine: true, full: true, state: "draft", pages: [] })}
      form={form}
    />,
  );
  await user.upload(
    container.querySelector<HTMLInputElement>('input[type="file"]')!,
    new File(["x"], "notes.pdf", { type: "application/pdf" }),
  );
  expect(await screen.findByText("This PDF has a password.")).toBeTruthy();
  expect(finishPages).not.toHaveBeenCalled();
});

it("asks the owner to look before confirming a payment", async () => {
  const user = userEvent.setup();
  render(
    <ul>
      <PaymentRow
        payment={{
          noteId: "n1",
          title: "Solved examples",
          price: 50,
          reference: "BLP4X7K2QM",
          buyer: { roll: "2408001", name: "Rafi", image: null },
        }}
      />
    </ul>,
  );
  await user.click(button("Confirm the payment from Rafi"));
  expect(decidePayment).not.toHaveBeenCalled();
  await user.click(button("Yes, it arrived"));
  expect(decidePayment).toHaveBeenCalledWith({
    id: "n1",
    buyer: "2408001",
    reference: "BLP4X7K2QM",
    received: true,
  });
});
