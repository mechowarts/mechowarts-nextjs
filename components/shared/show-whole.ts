/** Scrolls a row sideways until this item can be seen whole. For a `ref`. */
export function showWhole(item: HTMLElement | null) {
  const row = item?.closest<HTMLElement>(".overflow-x-auto");
  if (!item || !row) return;
  const { left, right } = item.getBoundingClientRect();
  const view = row.getBoundingClientRect();
  // The same space as beside the page.
  const past = right + 18 - view.right;
  const before = left - 18 - view.left;
  if (past > 0) row.scrollLeft += past;
  else if (before < 0) row.scrollLeft += before;
}
