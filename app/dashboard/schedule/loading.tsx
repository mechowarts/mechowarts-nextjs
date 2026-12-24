import DashboardLoading from "../loading";

/** These pages fill the screen, so they add the page padding themselves. */
export default function FullPageLoading() {
  return (
    <div className="px-4.5 py-6 lg:px-7.5">
      <DashboardLoading />
    </div>
  );
}
