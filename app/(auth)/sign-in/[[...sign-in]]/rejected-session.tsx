"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";

export default function RejectedSession({ sessionId }: { sessionId: string }) {
  const { isLoaded, signOut } = useAuth();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLoaded || started.current) return;
    started.current = true;
    signOut({ sessionId, redirectUrl: "/sign-in?error=student-email" }).catch(
      () => setFailed(true),
    );
  }, [isLoaded, sessionId, signOut]);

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
