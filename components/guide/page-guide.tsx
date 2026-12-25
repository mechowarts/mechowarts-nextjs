"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { guides, type GuideStep } from "./guides";
import { placeCard, type Box } from "./place-card";
import { guideSeen, useGuides } from "./store";

const CHECK_MS = 400;
// Parts of a page can arrive late. After this many looks, use what is there.
const PATIENCE = 5;
const PADDING = 6;

function find(selector: string) {
  return [...document.querySelectorAll<HTMLElement>(selector)].find(
    (element) =>
      element.getClientRects().length > 0 &&
      (element.checkVisibility?.({ visibilityProperty: true }) ?? true),
  );
}

/** Something else has the student's attention, so the guide waits. */
function busy() {
  return (
    document.hidden ||
    !!document.activeElement?.matches("input, textarea") ||
    !!document.querySelector(
      '[role="dialog"], [role="alertdialog"], [role="listbox"], [aria-label="Loading page"]',
    )
  );
}

/** Shows a page's guide once, the first time that page is opened. */
export default function PageGuide({
  name,
  ready,
}: {
  name: string;
  /** False while another page is loading. */
  ready: boolean;
}) {
  const { off, seen } = useGuides();
  const [steps, setSteps] = useState<GuideStep[]>([]);
  const due = ready && !off && !seen.includes(name) && !!guides[name];
  useEffect(() => {
    if (!due) return;
    let looks = 0;
    const timer = setInterval(() => {
      if (busy()) return;
      const all = guides[name];
      const found = all.filter((step) => find(step.target));
      looks++;
      if (found.length < all.length && looks < PATIENCE) return;
      clearInterval(timer);
      if (!found.length) return;
      guideSeen(name);
      setSteps(found);
    }, CHECK_MS);
    return () => clearInterval(timer);
  }, [due, name]);
  if (!steps.length || !ready) return null;
  return <Spotlight steps={steps} onClose={() => setSteps([])} />;
}

function Spotlight({
  steps,
  onClose,
}: {
  steps: GuideStep[];
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  // The light starts as wide as the screen and closes in on the first thing.
  const [light, setLight] = useState<Box>(() => ({
    top: 0,
    left: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [place, setPlace] = useState<{ top: number; left: number }>();
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = steps[index];
  const last = index === steps.length - 1;

  useEffect(() => {
    let frame = 0;
    let shown = "";
    const target = find(step.target);
    const { top = 0, bottom = 0 } = target?.getBoundingClientRect() ?? {};
    if (top < 0 || bottom > window.innerHeight)
      target?.scrollIntoView({
        // Something taller than the screen reads from its top.
        block: bottom - top > window.innerHeight * 0.7 ? "start" : "center",
      });
    // Follows the target, because the page may still move or change size.
    function follow() {
      frame = requestAnimationFrame(follow);
      const rect = find(step.target)?.getBoundingClientRect();
      if (!rect || !card.current) return;
      const view = { width: window.innerWidth, height: window.innerHeight };
      const top = Math.max(4, rect.top - PADDING);
      const left = Math.max(4, rect.left - PADDING);
      const box = {
        top,
        left,
        width: Math.min(view.width - 4, rect.right + PADDING) - left,
        height: Math.min(view.height - 4, rect.bottom + PADDING) - top,
      };
      const size = {
        width: card.current.offsetWidth,
        height: card.current.offsetHeight,
      };
      const key = JSON.stringify([box, size, view]);
      if (key === shown) return;
      shown = key;
      setLight(box);
      setPlace(placeCard(box, size, view));
    }
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <div
          aria-hidden
          style={light}
          className="guide-light pointer-events-none fixed z-60 rounded-xl"
        >
          <span key={index} className="guide-ring" />
        </div>
        <Dialog.Content
          ref={card}
          style={place ?? { top: 0, left: 0 }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            next.current?.focus({ preventScroll: true });
          }}
          className={cn(
            "bg-popover text-popover-foreground fixed z-60 grid w-80 max-w-[calc(100vw-2rem)] gap-4 rounded-xl p-4 shadow-md outline-none",
            place ? "guide-card" : "opacity-0",
          )}
        >
          <div aria-live="polite">
            <div key={index} className="animate-in fade-in-0 grid gap-1">
              <Dialog.Title className="text-section">{step.title}</Dialog.Title>
              <Dialog.Description className="text-muted-foreground text-base">
                {step.text}
              </Dialog.Description>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {steps.length > 1 && (
              <span className="text-muted-foreground mr-auto text-sm tabular-nums">
                {index + 1} of {steps.length}
              </span>
            )}
            {!last && (
              <Button variant="ghost" onClick={onClose}>
                Skip
              </Button>
            )}
            <Button
              ref={next}
              className={cn(steps.length === 1 && "ml-auto")}
              onClick={() => (last ? onClose() : setIndex(index + 1))}
            >
              {last ? "Got it" : "Next"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
