import RollLogout from "@/components/roll-logout";
import { getStudentSession } from "@/lib/student-session";
import { UserButton } from "@clerk/nextjs";
import { Bot } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "../ui/button";

async function RootHeader() {
  const session = await getStudentSession();
  if (session && !session.allowed) redirect("/sign-in");

  return (
    <header className="bg-background/80 sticky top-0 z-50 w-full border-b px-3 py-3 backdrop-blur-md sm:px-6">
      <div className="container mx-auto flex items-center justify-between gap-2">
        <Link href="/" className="cursor-pointer">
          <div className="flex items-center gap-2">
            <Bot className="bg-primary text-primary-foreground h-8 w-8 rounded-sm object-contain p-1" />
            <span className="font-semibold tracking-tight">Mechowarts</span>
          </div>
        </Link>

        {session ? (
          session.profile?.roll ? (
            <RollLogout />
          ) : (
            <UserButton />
          )
        ) : (
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        )}
      </div>
    </header>
  );
}

export default RootHeader;
