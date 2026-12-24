"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useClerk } from "@clerk/nextjs";
import {
  LogOut,
  Moon,
  ShieldCheck,
  SquarePen,
  UserRound,
  UserRoundCog,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { rollLogout } from "@/lib/roll-actions";
import type { StudentProfile } from "@/lib/student-session";
import { useHydrated } from "@/lib/use-hydrated";

const row =
  "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-base hover:bg-page [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";

function initials(name: string) {
  const words = name.replace(/^(md|mst|dr)\.?\s+/i, "").split(/\s+/);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

/** Everything about you: profile, administration, dark mode and signing out. */
export default function AccountMenu({
  profile,
  canManage,
  editing,
  toggleEditing,
}: {
  profile: StudentProfile | null;
  canManage: boolean;
  /** Whether an administrator is editing. Undefined for everyone else. */
  editing?: boolean;
  toggleEditing?: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const clerk = useClerk();
  const dark = hydrated && resolvedTheme === "dark";
  const name = profile?.fullName ?? "Student";
  const close = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Your account"
          title="Your account"
          className="grid size-11 shrink-0 place-items-center rounded-full"
        >
          <Avatar className="size-9">
            {profile?.imageUrl && <AvatarImage src={profile.imageUrl} alt="" />}
            <AvatarFallback className="bg-ink text-page text-sm font-semibold">
              {initials(name)}
            </AvatarFallback>
          </Avatar>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-0 p-2">
        <div className="border-line mb-2 border-b px-3 pt-1 pb-3">
          <p className="text-ink text-base font-semibold">{name}</p>
          <p className="text-muted-foreground text-sm tabular-nums">
            {profile?.roll ?? profile?.email}
          </p>
        </div>
        <Link href="/dashboard/profile" className={row} onClick={close}>
          <UserRound aria-hidden /> My profile
        </Link>
        {canManage && (
          <Link
            href="/dashboard/admin/semesters"
            className={row}
            onClick={close}
          >
            <ShieldCheck aria-hidden /> Administration
          </Link>
        )}
        {toggleEditing && (
          <form action={toggleEditing}>
            <button className={row} aria-pressed={editing}>
              <SquarePen aria-hidden />
              <span className="flex-1">Admin editing</span>
              <span className="text-muted-foreground text-sm">
                {editing ? "On" : "Off"}
              </span>
            </button>
          </form>
        )}
        <button
          type="button"
          className={row}
          aria-pressed={dark}
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          <Moon aria-hidden />
          <span className="flex-1">Dark mode</span>
          <span className="text-muted-foreground text-sm">
            {dark ? "On" : "Off"}
          </span>
        </button>
        {profile?.roll ? (
          <form action={rollLogout}>
            <button className={row}>
              <LogOut aria-hidden /> Sign out
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              className={row}
              onClick={() => {
                close();
                clerk.openUserProfile();
              }}
            >
              <UserRoundCog aria-hidden /> Google account
            </button>
            <button
              type="button"
              className={row}
              onClick={() => void clerk.signOut({ redirectUrl: "/sign-in" })}
            >
              <LogOut aria-hidden /> Sign out
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
