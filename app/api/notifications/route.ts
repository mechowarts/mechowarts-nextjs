import { loadNotifications } from "@/lib/notifications/load";
import { getScheduleAccess } from "@/lib/schedule/access";

export type NotificationFeed = Awaited<ReturnType<typeof loadNotifications>>;

const headers = { "Cache-Control": "private, no-store" };

// A route instead of a server action: actions run one at a time, so asking for
// news every minute would hold up whatever the student is saving.
export async function GET() {
  try {
    const access = await getScheduleAccess();
    if (!access)
      return Response.json(
        { error: "Sign in again." },
        { status: 401, headers },
      );
    return Response.json(await loadNotifications(access), { headers });
  } catch (error) {
    console.error(
      "Loading notifications failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return Response.json(
      { error: "Notifications could not be loaded." },
      { status: 500, headers },
    );
  }
}
