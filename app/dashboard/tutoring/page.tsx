import { notFound } from "next/navigation";
import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import ViewLinks from "@/components/shared/view-links";
import { getScheduleAccess } from "@/lib/schedule/access";
import { listCourses } from "@/lib/schedule/curriculum";
import { todayInDhaka } from "@/lib/schedule/dates";
import { pickSemester } from "@/lib/schedule/page-data";
import { getSemesterOptions } from "@/lib/schedule/queries";
import { requireStudent } from "@/lib/student-session";
import { loadWall, loadYours } from "@/lib/tutoring/data";
import { tutoringOn } from "@/lib/tutoring/rules";
import { AskForHelp } from "./request-form";
import Wall from "./wall";
import Yours from "./yours";

export const metadata = { title: "Tutoring" };

const PAGE = "/dashboard/tutoring";

export default async function TutoringPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  if (!tutoringOn()) notFound();
  await requireStudent();
  const [access, { view }] = await Promise.all([
    getScheduleAccess(),
    searchParams,
  ]);
  if (!access) return null;
  const own = view === "yours";
  const [wall, yours, courses, semesters] = await Promise.all([
    own ? null : loadWall(access),
    own ? loadYours(access) : null,
    listCourses(),
    getSemesterOptions(access.ownSeries, false),
  ]);
  const form = {
    courses,
    level: pickSemester(semesters, undefined)?.level,
    today: todayInDhaka(),
  };
  const ask = <AskForHelp {...form} />;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <ViewLinks
        label="Tutoring"
        guide="tutoring-view"
        links={[
          { label: "Wall", href: PAGE, open: !own },
          { label: "Yours", href: PAGE + "?view=yours", open: own },
        ]}
      />
      {wall && (
        <>
          <PageHeader
            title={
              !wall.requests.length
                ? "Nobody is asking for help right now"
                : wall.requests.length === 1
                  ? "1 student wants help"
                  : wall.requests.length + " requests for help"
            }
            detail={bidsText(wall.left)}
            actions={ask}
          />
          {wall.requests.length ? (
            <Wall requests={wall.requests} left={wall.left} />
          ) : (
            <p className="text-muted-foreground max-w-prose text-base">
              Requests from your series and younger ones appear here. You can
              ask for help yourself at any time.
            </p>
          )}
        </>
      )}
      {yours && (
        <>
          <PageHeader title="Your tutoring" actions={ask} />
          {yours.requests.length ||
          yours.bids.length ||
          yours.lessons.length ? (
            <Yours {...yours} form={form} />
          ) : (
            <EmptyNote title="Nothing here yet">
              What you ask for, what you bid on and the lessons you agree on
              appear here.
            </EmptyNote>
          )}
        </>
      )}
    </div>
  );
}

function bidsText(left: number) {
  if (!left) return "You have no bids left.";
  return `You have ${left} ${left === 1 ? "bid" : "bids"} left. Each request you bid on uses one.`;
}
