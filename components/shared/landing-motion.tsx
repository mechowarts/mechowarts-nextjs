"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/app/home.module.css";
import { Button } from "@/components/ui/button";
import { Pause, Rotate3D } from "lucide-react";

// Keep the static asset in place until the student requests the interactive model.
export default function MechanismControl() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const target = canvas.current;
    const figure = target?.parentElement;
    if (!target || !figure || !playing) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("./mechanism")
      .then(({ mountMechanism }) => {
        if (disposed) return;
        cleanup = mountMechanism(target, { progress: 0 });
        if (!cleanup) throw new Error("WebGL unavailable");
        figure.setAttribute("data-live", "");
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      cleanup?.();
      figure.removeAttribute("data-live");
    };
  }, [playing]);
  return (
    <>
      <canvas ref={canvas} className={styles.mechanism} aria-hidden="true" />
      {failed ? (
        <span role="status" className="absolute bottom-2 left-0 text-xs">
          3D unavailable
        </span>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="absolute bottom-0 left-0 z-10"
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <>
              <Pause data-icon="inline-start" />
              Stop 3D
            </>
          ) : (
            <>
              <Rotate3D data-icon="inline-start" />
              View in 3D
            </>
          )}
        </Button>
      )}
    </>
  );
}
