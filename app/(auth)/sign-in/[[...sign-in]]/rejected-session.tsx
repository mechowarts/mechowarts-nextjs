"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { withWayBack } from "@/lib/way-back";

export default function RejectedSession({
  sessionId,
  back,
}: {
  sessionId: string;
  /** The page to open after they sign in with the right account. */
  back: string;
}) {
  const { isLoaded, signOut } = useAuth();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLoaded || started.current) return;
    started.current = true;
    signOut({
      sessionId,
      redirectUrl: withWayBack("/sign-in?error=student-email", back),
    }).catch(() => setFailed(true));
  }, [isLoaded, sessionId, signOut, back]);

  if (failed) {
    return (
      <p role="alert">
        Sign-out failed.{" "}
        <button className="underline" onClick={() => window.location.reload()}>
          Try again
        </button>
      </p>
    );
  }

  return <p role="status">Signing out…</p>;
}
