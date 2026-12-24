"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Student from "./student";
import scene from "./scene.module.css";
import styles from "./roads.module.css";

const column = (i: number) => 12.5 + i * 25;

export default function Roads({
  roads,
  children,
}: {
  roads: { name: string; story: string }[];
  children: ReactNode;
}) {
  const [road, setRoad] = useState(0);
  return (
    <section
      className={cn(scene.scene, styles.roads)}
      aria-labelledby="beyond-ruet"
    >
      <div className={styles.inner}>
        <p className="font-mono text-xs font-semibold">Beyond RUET</p>
        <h2 id="beyond-ruet" className={scene.title}>
          Which road would you take?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed">
          Arif starts out in robotics. Send him down another road to see where
          that first blinking light could lead.
        </p>
        <div className={styles.fork}>
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {roads.map(({ name }, i) => {
              const x = column(i);
              const path = `M50 0C50 18 ${x} 12 ${x} 40`;
              return (
                <g key={name} className={styles.road}>
                  <path d={path} data-on={i === road || undefined} />
                  <path d={path} />
                </g>
              );
            })}
          </svg>
          <svg
            className={styles.arif}
            style={{ left: `${column(road)}%` }}
            viewBox="-110 -120 220 410"
            aria-hidden="true"
          >
            <Student />
          </svg>
        </div>
        <div className={styles.signs}>
          {roads.map(({ name }, i) => (
            <Button
              key={name}
              variant={i === road ? "default" : "outline"}
              aria-pressed={i === road}
              onClick={() => setRoad(i)}
            >
              {name}
            </Button>
          ))}
        </div>
        <p className={styles.story} aria-live="polite">
          {roads[road].story}
        </p>
        <div className={styles.end}>{children}</div>
      </div>
    </section>
  );
}
