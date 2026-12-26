// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { act } from "react";
import Choice from "@/components/shared/choice";
import ConfirmAction from "@/components/shared/confirm-action";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./sheet";

let watchers: FakeWatcher[] = [];
class FakeWatcher {
  onclose: (() => void) | null = null;
  constructor() {
    watchers.push(this);
  }
  destroy() {
    watchers = watchers.filter((watcher) => watcher !== this);
  }
}
/** The browser closes the newest watcher, and it is spent. */
const back = () =>
  act(async () => {
    const watcher = watchers.pop();
    watcher?.onclose?.();
  });

beforeAll(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  HTMLElement.prototype.hasPointerCapture = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  watchers = [];
});

const beside = () => document.querySelector("[data-slot$=overlay]")!;

for (const [name, panel] of [
  [
    "sheet",
    <Sheet key="sheet">
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle>Edit</SheetTitle>
        <input aria-label="Name" />
        <Choice label="Room" options={[["a", "Room A"]]} />
        <ConfirmAction
          title="Sure?"
          description=""
          confirm="Yes"
          onConfirm={vi.fn()}
        >
          <button>Delete</button>
        </ConfirmAction>
      </SheetContent>
    </Sheet>,
  ],
  [
    "dialog",
    <Dialog key="dialog">
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Edit</DialogTitle>
        <input aria-label="Name" />
        <Choice label="Room" options={[["a", "Room A"]]} />
        <ConfirmAction
          title="Sure?"
          description=""
          confirm="Yes"
          onConfirm={vi.fn()}
        >
          <button>Delete</button>
        </ConfirmAction>
      </DialogContent>
    </Dialog>,
  ],
] as const) {
  it(`keeps a ${name} open beside something typed or chosen`, async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(panel);
    const open = () => user.click(screen.getByText("Open"));
    await open();
    await user.click(beside());
    expect(screen.queryByRole("dialog")).toBeNull();

    await open();
    await user.type(screen.getByLabelText("Name"), "a");
    await user.click(beside());
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();

    await open();
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Room A" }));
    await user.click(beside());
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close" }));

    // The next time it opens, nothing was typed yet.
    await open();
    await user.click(beside());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it(`closes a ${name} with Back, one thing at a time`, async () => {
    vi.stubGlobal("CloseWatcher", FakeWatcher);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(panel);
    expect(watchers).toHaveLength(0);
    await user.click(screen.getByText("Open"));
    await user.click(screen.getByText("Delete"));
    expect(watchers).toHaveLength(2);
    await back();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();

    await user.click(screen.getByRole("combobox"));
    await back();
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(watchers).toHaveLength(1);

    await back();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(watchers).toHaveLength(0);
  });
}
