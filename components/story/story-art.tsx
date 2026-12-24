"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Caps, Hands, Light, Roads, Torch } from "./scenes";
import styles from "./story-art.module.css";

const SECONDS = 8;

/** The landing page's story, one scene for each year. */
const chapters = [
  {
    when: "Year one",
    title: "One tiny light.",
    line: "Arif’s first LED will not blink. One pin number later, it does.",
    scene: styles.room,
  },
  {
    when: "Year two",
    title: "Follow the light.",
    line: "The power is out and three parts are lost. His robot chases the torch and finds them.",
    scene: styles.floor,
  },
  {
    when: "Year three",
    title: "A few more hands.",
    line: "Niloy designs a gripper, Samir tunes the motors and Arif writes the code.",
    scene: styles.lab,
    day: true,
  },
  {
    when: "Year four",
    title: "Caps in the air.",
    line: "Now the arm sees for itself, and three friends graduate.",
    scene: styles.sky,
    day: true,
  },
  {
    when: "Beyond RUET",
    title: "Which road would you take?",
    line: "It all started with one blinking light.",
    scene: styles.sky,
    day: true,
  },
];

export default function StoryArt() {
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(false);
  const still = useReducedMotion();
  const playing = !stopped && !still;
  const chapter = chapters[at];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setAt((at + 1) % chapters.length),
      SECONDS * 1000,
    );
    return () => clearTimeout(timer);
  }, [playing, at]);

  return (
    <section
      aria-label="Arif’s four years at RUET"
      className={styles.art}
      data-day={chapter.day}
    >
      {chapters.map(({ when, scene }, i) => (
        <div
          key={when}
          className={styles.scene + " " + scene}
          data-on={i === at || undefined}
        >
          {i === 0 && <Light />}
          {i === 1 && <Torch />}
          {i === 2 && <Hands moving={at === 2 && !still} />}
          {i === 3 && <Caps />}
          {i === 4 && <Roads />}
        </div>
      ))}
      <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-2 p-8 xl:p-12">
        <p className="text-base font-semibold">{chapter.when}</p>
        <h2 className="text-4xl leading-tight font-semibold tracking-tight">
          {chapter.title}
        </h2>
        <p className="max-w-md text-lg leading-snug">{chapter.line}</p>
        <div className="mt-2 -ml-2 flex items-center">
          {chapters.map(({ when }, i) => (
            <button
              key={when}
              type="button"
              aria-label={"Show " + when.toLowerCase()}
              aria-pressed={i === at}
              onClick={() => {
                setAt(i);
                setStopped(true);
              }}
              className="group grid size-10 place-items-center"
            >
              <span
                className={
                  "size-3 rounded-full border-2 border-current transition-colors " +
                  (i <= at ? "bg-[#ffd66e]" : "group-hover:bg-current")
                }
              />
            </button>
          ))}
          {!still && (
            <button
              type="button"
              aria-label={playing ? "Pause the story" : "Play the story"}
              onClick={() => setStopped(playing)}
              className="grid size-10 place-items-center"
            >
              {playing ? (
                <Pause className="size-5" aria-hidden />
              ) : (
                <Play className="size-5" aria-hidden />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
