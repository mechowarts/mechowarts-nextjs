import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import styles from "@/app/home.module.css";
import Opening from "./opening";
import Roads from "./roads";
import { courses, credits, roads } from "./story";
import YearOne from "./year-one";
import YearTwo from "./year-two";
import YearThree from "./year-three";
import YearFour from "./year-four";

export default function Landing() {
  return (
    <main id="main">
      <Opening
        signIn={
          <Button asChild size="sm" variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        }
        still={
          <Image
            src="/mechanism.webp"
            alt="An exploded view of a precision gear assembly with a teal gear, steel shaft and ball bearing"
            width={1620}
            height={1620}
            sizes="(min-width: 900px) 110vh, 110vw"
            preload
          />
        }
      >
        <div className="mb-10">
          <Brand />
        </div>
        <p className="text-primary flex items-center gap-3 font-mono text-xs tracking-widest uppercase">
          <span className="bg-primary h-px w-9" />
          RUET · Mechatronics Engineering
        </p>
        <h1 className={styles.title}>
          Your semester,
          <br />
          <em>in one place.</em>
        </h1>
        <p className="text-muted-foreground max-w-md text-base leading-relaxed sm:text-lg">
          Check your next class, track attendance and find course materials.
          Study with a timer or catch up with your series.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button asChild size="lg">
            <Link href="/sign-in">
              Sign in to Mechowarts <ArrowRight />
            </Link>
          </Button>
          <Link
            href="#features"
            className="hover:text-primary inline-flex min-h-11 items-center gap-2 text-sm"
          >
            Explore <ArrowDown className="size-4" />
          </Link>
        </div>
        <p className="text-muted-foreground mt-3 text-xs">
          Use your RUET student email or an approved roll account.
        </p>
      </Opening>
      <YearOne lab={courses.lab} arduino={courses.micro} />
      <YearTwo sensors={courses.sensors} motors={courses.motors} />
      <YearThree micro={courses.micro} />
      <YearFour
        vision={courses.vision}
        project={courses.project}
        credits={credits}
      />
      <Roads roads={roads}>
        <Button asChild size="lg">
          <Link href="/sign-in">
            Start your own story <ArrowRight />
          </Link>
        </Button>
        <p className="text-sm">
          Sign in with your RUET student email or an approved roll account.
        </p>
      </Roads>
    </main>
  );
}
