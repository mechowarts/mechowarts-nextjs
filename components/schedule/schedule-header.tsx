import { Badge } from "@/components/ui/badge";
import type { SemesterOption, SeriesOption } from "@/lib/schedule/types";

import SchedulePickers from "./schedule-pickers";
import ScheduleTabs from "./schedule-tabs";

export default function ScheduleHeader({
  page,
  title,
  subtitle,
  seriesOptions,
  selectedSeries,
  selectedSeriesLabel,
  semesterOptions,
  selectedSemesterId,
  canEdit,
  isAdmin,
}: {
  page: "class-routine" | "exam-schedule";
  title: string;
  subtitle?: string;
  seriesOptions: SeriesOption[];
  selectedSeries: string;
  selectedSeriesLabel: string;
  semesterOptions: SemesterOption[];
  selectedSemesterId: string | null;
  canEdit: boolean;
  isAdmin: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-foreground text-2xl font-semibold tracking-tight">
              {title}
            </h2>
            <Badge className="bg-secondary text-secondary-foreground px-2 py-1">
              {selectedSeriesLabel}
            </Badge>
            {isAdmin ? (
              <Badge className="bg-accent text-accent-foreground px-2 py-1">
                Administrator
              </Badge>
            ) : canEdit ? (
              <Badge className="bg-accent text-accent-foreground px-2 py-1">
                Representative
              </Badge>
            ) : null}
          </div>
          {subtitle ? (
            <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
          ) : null}
        </div>
        <ScheduleTabs
          page={page}
          seriesCode={selectedSeries}
          semesterId={selectedSemesterId ?? undefined}
        />
      </div>

      <SchedulePickers
        seriesOptions={seriesOptions}
        selectedSeries={selectedSeries}
        semesterOptions={semesterOptions}
        selectedSemesterId={selectedSemesterId}
      />
    </div>
  );
}
