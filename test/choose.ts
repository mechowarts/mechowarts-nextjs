import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { vi } from "vitest";

/** Open one of our Select menus and pick an option, as a person would. */
export async function choose(trigger: HTMLElement, option: string) {
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  const user = userEvent.setup();
  try {
    trigger.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("option", { name: option }));
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
}
