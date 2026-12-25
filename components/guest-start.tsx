"use client";
import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import { startGuest } from "@/lib/guest-actions";

export default function GuestStart() {
  const [message, start, pending] = useActionState(startGuest, "");
  return (
    <section className="w-full max-w-sm">
      <Link
        href="/"
        className="flex min-h-11 w-fit items-center gap-2 text-base font-semibold"
      >
        <Brand />
      </Link>
      <h1 className="text-title mt-8">Look around as a guest</h1>
      <p className="text-muted-foreground mt-2">
        See Mechowarts the way a second year Mechatronics student does. You
        don’t need an account.
      </p>
      <p className="text-muted-foreground mt-3">
        Every student, teacher and mark here is made up. What you change is only
        yours, and it is deleted after a day.
      </p>
      <form action={start} className="mt-6" aria-busy={pending}>
        {message && (
          <p role="alert" className="text-destructive mb-3 text-sm">
            {message}
          </p>
        )}
        <Button className="w-full" disabled={pending}>
          {pending ? "Opening…" : "Start looking around"}
          {!pending && <ArrowRight aria-hidden />}
        </Button>
      </form>
      <p className="text-muted-foreground mt-6 text-sm">
        In RUET Mechatronics?{" "}
        <a
          href="https://mechowarts.vercel.app/sign-in"
          className="text-action underline"
        >
          Sign in to the real one
        </a>
      </p>
    </section>
  );
}
