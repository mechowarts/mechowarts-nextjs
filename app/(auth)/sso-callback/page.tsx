"use client";

import { useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { wayBack, withWayBack } from "@/lib/way-back";

export default function GoogleCallback() {
  const clerk = useClerk();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const back = wayBack(useSearchParams()?.get("redirect_url"));
  const again = withWayBack("/sign-in", back);
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!clerk.loaded || started.current) return;
    started.current = true;

    const go = (url: string) => {
      window.location.href = url;
    };
    const goAfterSignIn = () => go(again);

    async function complete() {
      if (signIn.status === "complete") {
        const { error } = await signIn.finalize({
          navigate: async ({ decorateUrl }) => {
            go(decorateUrl(back));
          },
        });
        if (error) goAfterSignIn();
        return;
      }

      if (signUp.isTransferable) {
        const { error } = await signIn.create({ transfer: true });
        if (error) {
          goAfterSignIn();
          return;
        }
        if ((signIn.status as string) === "complete") {
          const result = await signIn.finalize({
            navigate: async ({ decorateUrl }) => {
              go(decorateUrl(back));
            },
          });
          if (result.error) goAfterSignIn();
          return;
        }
        goAfterSignIn();
        return;
      }

      if (
        signIn.status === "needs_first_factor" &&
        !signIn.supportedFirstFactors?.every(
          (factor) => factor.strategy === "enterprise_sso",
        )
      ) {
        goAfterSignIn();
        return;
      }

      if (signUp.status === "complete") {
        const { error } = await signUp.finalize({
          navigate: async ({ decorateUrl }) => {
            go(decorateUrl(back));
          },
        });
        if (error) goAfterSignIn();
        return;
      }

      if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_new_password"
      ) {
        goAfterSignIn();
        return;
      }

      const existing =
        signIn.existingSession?.sessionId ?? signUp.existingSession?.sessionId;
      if (existing) {
        await clerk.setActive({
          session: existing,
          navigate: async ({ decorateUrl }) => {
            go(decorateUrl(back));
          },
        });
        return;
      }

      goAfterSignIn();
    }

    complete().catch(() => setFailed(true));
  }, [clerk, clerk.loaded, signIn, signUp, back, again]);

  if (failed)
    return (
      <p role="alert" className="text-sm">
        Sign-in didn&apos;t complete.{" "}
        <Link href={again} className="underline">
          Try again
        </Link>
      </p>
    );

  return <p role="status">Completing sign in…</p>;
}
