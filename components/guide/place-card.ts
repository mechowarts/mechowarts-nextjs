export type Box = { top: number; left: number; width: number; height: number };
type Size = { width: number; height: number };

const GAP = 14;
const EDGE = 16;

const clamp = (value: number, size: number, room: number) =>
  Math.max(EDGE, Math.min(value, room - size - EDGE));

/**
 * Where the card goes: under the lit box, above it, or beside it, whichever
 * fits first. When the box fills the screen, the card sits on its lower edge.
 */
export function placeCard(box: Box, card: Size, view: Size) {
  const left = clamp(
    box.left + box.width / 2 - card.width / 2,
    card.width,
    view.width,
  );
  const top = clamp(
    box.top + box.height / 2 - card.height / 2,
    card.height,
    view.height,
  );
  const below = box.top + box.height + GAP;
  if (below + card.height + EDGE <= view.height) return { top: below, left };
  const above = box.top - GAP - card.height;
  if (above >= EDGE) return { top: above, left };
  const right = box.left + box.width + GAP;
  if (right + card.width + EDGE <= view.width) return { top, left: right };
  const before = box.left - GAP - card.width;
  if (before >= EDGE) return { top, left: before };
  return { top: view.height - card.height - EDGE, left };
}
