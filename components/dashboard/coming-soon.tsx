import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ComingSoon({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: string;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-6rem)] place-items-center">
      <section className="bg-card flex w-full max-w-sm flex-col items-center rounded-xl border p-6 text-center shadow-sm sm:p-8">
        <div className="bg-secondary text-secondary-foreground grid size-12 place-items-center rounded-xl">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          Coming soon
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {children}
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/dashboard">
            <ArrowLeft aria-hidden="true" />
            Back to dashboard
          </Link>
        </Button>
      </section>
    </div>
  );
}
