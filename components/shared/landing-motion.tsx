"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const main = root.current;
    if (!main) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const hero = main.querySelector("section")!;
        const figure = hero.querySelector("figure")!;
        const canvas = figure.querySelector("canvas")!;
        const still = figure.querySelector("img")!;
        const motion = { progress: 0 };
        let disposed = false;
        let cleanup: (() => void) | undefined;
        // Keep the preloaded illustration until the first WebGL frame is ready.
        void import("./mechanism")
          .then(({ mountMechanism }) => {
            if (disposed) return;
            cleanup = mountMechanism(canvas, motion);
            if (cleanup) figure.setAttribute("data-live", "");
          })
          .catch(() => {
            figure.removeAttribute("data-live");
          });
        const scroll = gsap.timeline({
          scrollTrigger: {
            trigger: figure,
            start: "clamp(top 60%)",
            end: "bottom 5%",
            scrub: 0.5,
          },
          defaults: { ease: "none" },
        });
        scroll
          .to(motion, { progress: 1 }, 0)
          .to(figure.querySelector("svg"), { rotation: 160, scale: 1.42 }, 0)
          .to(still, { rotation: -65, scale: 0.68, yPercent: 12 }, 0);
        gsap.from(hero.querySelectorAll("h1, h1 + p, h1 + p + div"), {
          y: 48,
          opacity: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
        });
        const heading = main.querySelector("#features h2");
        if (heading)
          gsap.from(heading, {
            xPercent: -12,
            opacity: 0,
            scrollTrigger: {
              trigger: heading,
              start: "top 96%",
              end: "top 67%",
              scrub: 0.4,
            },
          });
        main.querySelectorAll("article").forEach((chapter, i) => {
          const direction = i % 2 ? -1 : 1;
          const copy = chapter.lastElementChild!;
          const preview = chapter.querySelector("figure");
          gsap.from(
            preview ? copy.firstElementChild!.children : copy.children,
            {
              x: direction * 30,
              y: 32,
              opacity: 0,
              stagger: 0.16,
              ease: "power2.out",
              scrollTrigger: {
                trigger: copy,
                start: "clamp(top 96%)",
                end: "clamp(top 64%)",
                scrub: 0.38,
              },
            },
          );
          if (!preview) return;
          // Measure the stationary frame so its own transform never shifts the trigger.
          gsap.fromTo(
            preview.querySelector("img"),
            {
              transformPerspective: 1050,
              xPercent: direction * 32,
              yPercent: 20,
              rotationY: -direction * 30,
              rotationX: 14,
              rotationZ: direction * 9,
              scale: 0.64,
              opacity: 0.15,
            },
            {
              xPercent: 0,
              yPercent: 0,
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              scale: 1,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: preview,
                start: "clamp(top 95%)",
                end: "clamp(top 54%)",
                scrub: 0.52,
              },
            },
          );
        });
        const refresh = () => {
          if (!disposed) ScrollTrigger.refresh();
        };
        void document.fonts?.ready.then(refresh);
        return () => {
          disposed = true;
          cleanup?.();
          figure.removeAttribute("data-live");
        };
      },
      main,
    );
    return () => media.revert();
  }, []);
  return <main ref={root}>{children}</main>;
}
