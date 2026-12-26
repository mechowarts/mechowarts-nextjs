import type { Metadata } from "next";
import Link from "next/link";
import CoverMaker from "@/app/dashboard/report-cover/cover-maker";
import Brand from "@/components/shared/brand";
import PageHeader from "@/components/shared/page-header";
import RootFooter from "@/components/shared/root-footer";
import { Button } from "@/components/ui/button";
import { coverPeople } from "@/lib/cover-people";

const title = "RUET cover page generator for lab reports | Mechowarts";
const description =
  "Make a cover page for your RUET lab report or assignment. Every department, up to 20 covers in one PDF, free and without an account.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cover" },
  openGraph: {
    type: "website",
    url: "/cover",
    siteName: "Mechowarts",
    title,
    description,
    images: [
      { url: "/share.png", width: 1200, height: 630, alt: "Mechowarts" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/share.png"],
  },
};

/** The cover maker for everyone at RUET. It asks for no account and saves nothing here. */
export default function OpenCoverPage() {
  return (
    <div className="bg-page min-h-dvh">
      <div className="mx-auto flex max-w-[70rem] flex-col gap-8 px-[18px] py-6 sm:px-[30px]">
        <nav
          aria-label="Mechowarts"
          className="flex items-center justify-between gap-4"
        >
          <Link href="/" className="flex min-h-11 items-center">
            <Brand />
          </Link>
          <Button asChild size="sm" variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </nav>
        <main id="main" className="flex flex-col gap-8">
          <PageHeader
            title="Make a RUET report cover"
            detail="For every department, free and without an account. Type a course once and it is filled in next time."
          />
          <CoverMaker people={coverPeople} />
          <p className="text-muted-foreground max-w-prose text-base">
            In Mechatronics?{" "}
            <Link
              href="/sign-in"
              className="text-primary inline-block underline max-lg:-my-2.5 max-lg:py-2.5"
            >
              Sign in
            </Link>{" "}
            and your courses, teachers and lab dates are already there. Made by
            students. This is not an official RUET site.
          </p>
        </main>
      </div>
      <RootFooter />
    </div>
  );
}
