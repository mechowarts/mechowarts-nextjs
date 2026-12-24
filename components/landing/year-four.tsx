"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Arm, { Block, VIEW } from "./arm";
import Campus from "./campus";
import { SceneCopy, trackScroll, type Course } from "./scene";
import Student, { Cap } from "./student";
import scene from "./scene.module.css";
import styles from "./year-four.module.css";

const CREW = [1, 0, 2];

export default function YearFour({
  vision,
  project,
  credits,
}: {
  vision: Course;
  project: Course;
  credits: number;
}) {
  const section = useRef<HTMLElement>(null);
  const crew = useRef<HTMLDivElement>(null);
  const [throws, setThrows] = useState(0);

  useEffect(() => {
    let last = 0;
    return trackScroll(section.current!, (progress) => {
      if (last < 0.4 && progress >= 0.4) setThrows((count) => count || 1);
      last = progress;
    });
  }, []);

  useEffect(() => {
    if (!throws) return;
    const caps = crew.current!.querySelectorAll("[data-cap]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(caps, { y: -110, rotation: (i) => [-18, 12, 24][i] });
      return;
    }
    // Keep the caps below the copy on phones and inside the frame on desktops.
    const height = window.innerWidth < 900 ? 100 : 230;
    const flight = gsap.timeline();
    caps.forEach((cap, i) => {
      flight
        .fromTo(
          cap,
          { y: 0, rotation: 0 },
          {
            y: -height - i * 28,
            rotation: [-200, 160, 220][i],
            duration: 0.85,
            ease: "power2.out",
          },
          i * 0.08,
        )
        .to(
          cap,
          {
            y: 0,
            rotation: [-360, 360, 360][i],
            duration: 0.95,
            ease: "power2.in",
          },
          i * 0.08 + 0.85,
        );
    });
    return () => {
      flight.kill();
    };
  }, [throws]);

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.finale)}
      data-day=""
      aria-labelledby="year-four"
    >
      <div className={scene.stage}>
        <div className={styles.sun} />
        <Campus className={styles.campus} />
        <SceneCopy id="year-four" year="Year four" title="Caps in the air.">
          In {vision.code} the arm learns to recognize the block. In{" "}
          {project.code}, {project.title}, it finds and lifts it on the first
          try. {credits} credits later, the three friends graduate.
        </SceneCopy>
        <div className={styles.action}>
          <Button onClick={() => setThrows(throws + 1)}>
            {throws ? "Throw them again" : "Throw the caps"}
          </Button>
        </div>

        <svg
          className={styles.arm}
          viewBox={`120 40 620 ${VIEW.height - 60}`}
          aria-hidden="true"
        >
          <rect
            x="140"
            y="430"
            width="470"
            height="22"
            rx="4"
            fill="#a8703f"
            stroke="#122e3b"
            strokeWidth="3"
          />
          <path
            d="M176 452V500M574 452V500"
            stroke="#122e3b"
            strokeWidth="14"
          />
          <Arm x={520} y={250} closed />
          <Block x={520} y={250} />
          <g fill="none" stroke="#c4632f" strokeWidth="5">
            <path d="M462 214v-22h22M556 192h22v22M578 286v22h-22M484 308h-22v-22" />
          </g>
          <text
            x="596"
            y="256"
            fontFamily="monospace"
            fontSize="26"
            fontWeight="bold"
            fill="#7c3a17"
          >
            block
          </text>
        </svg>

        <div className={styles.crew} ref={crew}>
          {CREW.map((friend) => (
            <svg key={friend} viewBox="-110 -120 220 410" aria-hidden="true">
              <Student friend={friend} graduate cheer={throws > 0} />
              <g data-cap="">
                <Cap />
              </g>
            </svg>
          ))}
        </div>
        {throws > 0 && (
          <div key={throws} className={styles.confetti} aria-hidden="true">
            {Array.from({ length: 42 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 41) % 100}%`,
                  animationDelay: `${(i % 9) * 0.09}s`,
                  rotate: `${i * 47}deg`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
