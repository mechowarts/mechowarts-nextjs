import Link from "next/link";
import Brand from "./brand";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
export default function RootHeader() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 border-b px-5 py-5 sm:px-10">
      <Link href="/" className="min-w-0">
        <Brand />
      </Link>{" "}
      <nav className="flex items-center gap-8 text-sm">
        <Link className="hover:text-primary hidden sm:inline" href="#features">
          Explore the portal
        </Link>
        <Button size="sm" variant="outline" asChild>
          <Link href="/sign-in">
            Sign in <ArrowUpRight />
          </Link>
        </Button>
      </nav>
    </header>
  );
}
