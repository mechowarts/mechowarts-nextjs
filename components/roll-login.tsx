"use client";
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useSignIn } from "@clerk/nextjs";
import Brand from "@/components/shared/brand";
import { ArrowLeft, UserRound } from "lucide-react";
import { rollLogin, getRollGreeting } from "@/lib/roll-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleButton() {
  const { signIn } = useSignIn();
  const [failed, setFailed] = useState(false);
  const [starting, setStarting] = useState(false);
  async function start() {
    setFailed(false);
    setStarting(true);
    try {
      const { error } = await signIn.sso({
        strategy: "oauth_google",
        redirectCallbackUrl: "/sso-callback",
        redirectUrl: "/dashboard",
      });
      if (error) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setStarting(false);
    }
  }
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={start}
        disabled={starting}
      >
        <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A11 11 0 0 0 12 23Z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.1A6.6 6.6 0 0 1 5.84 9.9V7.06H2.16A11 11 0 0 0 2.16 16.94Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.84 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"
          />
        </svg>
        {starting ? "Opening Google…" : "Continue with Google"}
      </Button>
      {failed && (
        <p role="alert" className="text-destructive text-sm">
          Google sign-in couldn’t start.{" "}
          <Link href="/sign-in/google" className="underline">
            Try the Clerk sign-in page
          </Link>
        </p>
      )}
    </>
  );
}
export default function LoginForm({ rejected }: { rejected: boolean }) {
  const [roll, setRoll] = useState("");
  const [step, setStep] = useState<"roll" | "login" | "register">("roll");
  const [error, setError] = useState("");
  const [active, setActive] = useState(-1);
  const [greeting, setGreeting] =
    useState<Awaited<ReturnType<typeof getRollGreeting>>>(null);
  useEffect(() => {
    if (step !== "login" || !roll) return;
    let activeRequest = true;
    getRollGreeting(roll)
      .then((student) => {
        if (activeRequest) setGreeting(student);
      })
      .catch(() => {
        if (activeRequest) setGreeting(null);
      });
    return () => {
      activeRequest = false;
    };
  }, [step, roll]);
  return (
    <section className="w-full max-w-sm text-sm">
      <Link
        href="/"
        className="mx-auto flex w-fit items-center gap-2 text-base font-semibold tracking-tight"
      >
        <Brand />
      </Link>
      {step === "login" && (
        <Avatar className="mx-auto mt-6 size-20">
          {greeting?.image && <AvatarImage src={greeting.image} alt="" />}
          <AvatarFallback className="text-2xl font-medium" aria-hidden="true">
            {greeting ? (
              greeting.name.charAt(0).toUpperCase()
            ) : (
              <UserRound className="size-8" />
            )}
          </AvatarFallback>
        </Avatar>
      )}
      <h1 className="mt-6 text-center text-xl leading-tight font-semibold tracking-tight sm:text-2xl">
        {step === "register"
          ? "Request roll access"
          : step === "login" && greeting
            ? "Welcome back, " + greeting.name
            : "Welcome to Mechowarts"}
      </h1>
      <p className="text-muted-foreground mt-2 text-center text-sm">
        {step === "roll"
          ? "Use your RUET student Google account or an approved Mechatronics roll number."
          : "Roll number " + roll}
      </p>
      {rejected && (
        <p className="text-destructive mt-3 text-sm" role="alert">
          Use a verified RUET Mechatronics Google account.
        </p>
      )}
      {step === "roll" ? (
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[0-9]{2}08[0-9]{3}$/.test(roll)) {
              e.currentTarget.querySelector("input")?.focus();
              setError(
                "Enter a seven-digit Mechatronics roll number, such as 2408001.",
              );
              return;
            }
            setError("");
            setGreeting(null);
            const trigger = (e.nativeEvent as SubmitEvent).submitter;
            setStep(
              trigger instanceof HTMLButtonElement &&
                trigger.value === "request"
                ? "register"
                : "login",
            );
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="roll" className="text-sm font-medium">
              Roll number
            </Label>
            <span
              id="roll-hint"
              className="text-muted-foreground text-xs tabular-nums"
            >
              Example 24-08-001
            </span>
          </div>
          <div className="relative mt-2">
            <input
              className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
              id="roll"
              name="roll"
              inputMode="numeric"
              autoComplete="username"
              value={roll}
              aria-invalid={!!error}
              aria-describedby={error ? "roll-error" : "roll-hint"}
              onChange={(e) => {
                const digits = e.target.value
                  .replace(/[^0-9]/g, "")
                  .slice(0, 7);
                setRoll(digits);
                setActive(Math.min(digits.length, 6));
                setError("");
              }}
              onSelect={(e) =>
                setActive(Math.min(e.currentTarget.selectionStart ?? 0, 6))
              }
              onFocus={() => setActive(Math.min(roll.length, 6))}
              onBlur={() => setActive(-1)}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const pos = Math.min(
                  roll.length,
                  Math.floor(((e.clientX - box.left) / box.width) * 7),
                );
                e.currentTarget.setSelectionRange(pos, pos + 1);
                setActive(Math.min(pos, 6));
              }}
            />
            <div
              aria-hidden="true"
              className="grid grid-cols-[repeat(2,1fr)_0.4fr_repeat(2,1fr)_0.4fr_repeat(3,1fr)] items-center"
            >
              {[0, 1, -1, 2, 3, -1, 4, 5, 6].map((i, n) =>
                i < 0 ? (
                  <span
                    key={n}
                    className="text-muted-foreground text-center text-sm"
                  >
                    –
                  </span>
                ) : (
                  <span
                    key={n}
                    className={
                      "bg-background grid h-12 place-items-center border text-lg font-medium tabular-nums " +
                      ([0, 2, 4].includes(i) ? "rounded-l-md " : "-ml-px ") +
                      ([1, 3, 6].includes(i) ? "rounded-r-md " : "") +
                      (active === i
                        ? "border-primary ring-primary relative ring-1"
                        : "border-input")
                    }
                  >
                    {roll[i]}
                  </span>
                ),
              )}
            </div>
          </div>
          {error && (
            <p
              role="alert"
              id="roll-error"
              className="text-destructive mt-2 text-sm"
            >
              {error}
            </p>
          )}
          <Button className="mt-6 w-full" type="submit">
            Continue
          </Button>
          <Button
            className="mt-1 w-full"
            type="submit"
            value="request"
            variant="link"
          >
            First time? Request roll access
          </Button>
        </form>
      ) : (
        <Credentials
          key={step}
          roll={roll}
          register={step === "register"}
          toggle={() => setStep(step === "login" ? "register" : "login")}
        />
      )}
      <div className="text-muted-foreground before:bg-input after:bg-input my-4 flex items-center gap-3 before:h-px before:flex-1 after:h-px after:flex-1">
        or
      </div>
      <div className="grid gap-2.5">
        <GoogleButton />
        {step === "roll" ? (
          <Button asChild variant="ghost">
            <Link href="/">
              <ArrowLeft className="size-4" />
              Go back
            </Link>
          </Button>
        ) : (
          <Button variant="ghost" onClick={() => setStep("roll")}>
            <ArrowLeft className="size-4" />
            Go back
          </Button>
        )}
      </div>
    </section>
  );
}
function Credentials({
  roll,
  register,
  toggle,
}: {
  roll: string;
  register: boolean;
  toggle: () => void;
}) {
  const [message, submit, pending] = useActionState(rollLogin, "");
  return (
    <form action={submit} className="mt-5 grid gap-2" aria-busy={pending}>
      <input
        type="hidden"
        name="mode"
        value={register ? "register" : "login"}
      />
      <input type="hidden" name="roll" value={roll} autoComplete="username" />
      {register && (
        <>
          <p className="text-muted-foreground text-sm">
            An administrator or your class representative must verify your
            identity before you can use the dashboard. Roll accounts have
            separate marks from Google accounts.
          </p>
          <Label htmlFor="fullName">Full name</Label>
          <Input
            autoFocus
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
          />
        </>
      )}
      <Label htmlFor="password">Password</Label>
      <Input
        type="password"
        autoFocus={!register}
        id="password"
        name="password"
        autoComplete={register ? "new-password" : "current-password"}
        required
        minLength={4}
        maxLength={128}
        placeholder="Password"
      />
      {message && (
        <p role="status" className="bg-muted rounded-md p-3 text-sm">
          {message}
        </p>
      )}
      <Button className="mt-2" disabled={pending}>
        {pending ? "Please wait…" : register ? "Request approval" : "Sign in"}
      </Button>
      <button
        className="text-primary min-h-11 py-1 text-sm hover:underline"
        type="button"
        disabled={pending}
        onClick={toggle}
      >
        {register
          ? "Already approved? Sign in"
          : "First time? Request roll access"}
      </button>
    </form>
  );
}
