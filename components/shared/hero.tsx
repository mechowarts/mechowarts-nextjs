import Journey from "./journey";
import MechanismControl from "./landing-motion";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  Timer,
  MessagesSquare,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import styles from "@/app/home.module.css";
const chapters = [
  {
    icon: CalendarDays,
    time: "Year one",
    title: "One tiny light.",
    description:
      "Arif arrives at RUET with an Arduino and no idea why his LED won’t blink. One pin number later, it flashes. He checks tomorrow’s lab room before heading home.",
    image: "home",
    alt: "Sample dashboard with classes, attendance and a weekly study chart",
  },
  {
    icon: Timer,
    time: "Year two",
    title: "From blinking to sensing.",
    description:
      "Now Arif wants the light to switch on by itself at dusk. He spends a focus session reading about voltage dividers, then turns a sensor reading into a line of code.",
    image: "focus",
    alt: "Sample Pomodoro timer with a course tag and 18 minutes left",
  },
  {
    icon: MessagesSquare,
    time: "Year three",
    title: "A few more hands.",
    description:
      "Niloy can design a gripper. Samir knows motors. Arif brings the sensor. Their group chat fills with sketches as the three friends build a robot arm that can spot and lift a block.",
    image: "chat",
    alt: "Sample private group chat about testing a robot arm after lunch",
  },
  {
    icon: GraduationCap,
    time: "Year four",
    title: "Caps in the air.",
    description:
      "At their final demonstration, the arm picks up the block on the first try. A few weeks later, the three friends graduate. Arif still has that first Arduino.",
    image: null,
    alt: "",
  },
] as const;
export default function Hero() {
  return (
    <main id="main">
      <section className="relative mx-auto grid max-w-7xl items-center px-5 sm:px-10 lg:grid-cols-[1.08fr_1fr]">
        <div className="relative z-10 min-w-0 pt-10 lg:py-16">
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
              className="hover:text-primary inline-flex items-center gap-2 text-sm"
            >
              Explore <ArrowDown className="size-4" />
            </Link>
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Use your RUET student email or an approved roll account.
          </p>
        </div>
        <figure className={styles.figure}>
          <MechanismControl />
          <Image
            src="/mechanism.webp"
            alt="An exploded view of a precision gear assembly with a teal gear, steel shaft and ball bearing"
            width={1620}
            height={1620}
            sizes="(min-width: 1024px) 640px, 100vw"
            preload
          />
          <figcaption className="text-muted-foreground absolute right-1 bottom-3 hidden font-mono text-xs sm:block">
            Fig. 01 / Gear assembly
          </figcaption>
        </figure>
      </section>
      <section id="features" className={styles.features}>
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 lg:py-14">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            Inside Mechowarts
          </p>
          <h2 className="mt-3 mb-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Four years at Mechowarts.
          </h2>
          <Journey>
            {chapters.map(
              ({ icon: Icon, time, title, description, image, alt }, i) => (
                <div key={time} className={styles.copy}>
                  <div>
                    <div className="text-primary flex items-center gap-2 font-mono text-xs font-semibold tracking-wider">
                      <Icon className="size-4" /> {time}
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                      {title}
                    </h3>
                    <p className="text-muted-foreground mt-3 max-w-md text-base leading-relaxed">
                      {description}
                    </p>
                  </div>
                  {image && (
                    <figure className={styles.preview}>
                      <Image
                        src={"/portal-" + image + ".webp"}
                        width={1920}
                        height={1200}
                        sizes="(min-width: 1200px) 580px, (min-width: 900px) 48vw, 96vw"
                        alt={alt}
                      />
                      <figcaption>
                        0{i + 1} /{" "}
                        {image === "home"
                          ? "Dashboard"
                          : image === "focus"
                            ? "Pomodoro"
                            : "Group chat"}{" "}
                        · Sample data
                      </figcaption>
                    </figure>
                  )}
                </div>
              ),
            )}
          </Journey>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-t pt-8">
            <p className="text-muted-foreground text-sm">
              Sign in with your RUET student email or an approved roll account.
            </p>
            <Button asChild>
              <Link href="/sign-in">
                Sign in <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
