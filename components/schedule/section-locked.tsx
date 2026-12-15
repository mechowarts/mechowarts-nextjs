import { CalendarClock, Lock } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export default function SectionLocked({
  section,
  canEdit,
}: {
  section: "routine" | "class tests" | "finals";
  canEdit: boolean;
}) {
  return (
    <div className="border-border bg-card rounded-xl border border-dashed p-8 text-center">
      <div className="bg-muted mx-auto flex h-11 w-11 items-center justify-center rounded-full">
        {canEdit ? (
          <CalendarClock
            className="text-muted-foreground h-5 w-5"
            aria-hidden="true"
          />
        ) : (
          <Lock className="text-muted-foreground h-5 w-5" aria-hidden="true" />
        )}
      </div>
      <h3 className="text-foreground mt-3 text-base font-semibold">
        Setup not complete
      </h3>
      <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
        {canEdit
          ? `The ${section} for this semester has not been published yet. Students will see this notice until it is published.`
          : `The ${section} for this semester has not been published yet. Check back after your class representative finishes the setup.`}
      </p>
      <Badge className="bg-secondary text-secondary-foreground mt-4 px-2 py-1">
        {section}
      </Badge>
    </div>
  );
}
