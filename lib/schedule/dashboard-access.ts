import "server-only";
import { cookies } from "next/headers";
import { getScheduleAccess } from "./access";

export async function getDashboardAccess() {
  const access = await getScheduleAccess();
  if (
    !access?.isAdmin ||
    (await cookies()).get("dashboard-edit")?.value === "1"
  )
    return access;
  return {
    ...access,
    isAdmin: false,
    editableSeries: [],
    contentSeries: [],
    series: access.ownSeriesConfigured
      ? access.series.filter((option) => option.code === access.ownSeries)
      : access.series,
  };
}

export async function toggleDashboardEdit() {
  "use server";
  const access = await getScheduleAccess();
  if (!access?.isAdmin) return;
  const jar = await cookies();
  const editing = jar.get("dashboard-edit")?.value === "1";
  jar.set("dashboard-edit", editing ? "0" : "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}
