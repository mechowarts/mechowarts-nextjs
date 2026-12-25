"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  memo,
  startTransition,
  useCallback,
  useOptimistic,
  useState,
  type ReactNode,
} from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { guideName } from "@/components/guide/guides";
import PageGuide from "@/components/guide/page-guide";
import { ToolbarProvider, TopBarProvider } from "@/components/shared/toolbar";
import type { StudentProfile } from "@/lib/student-session";
import { cn } from "@/lib/utils";
import DashboardHeader from "./dashboard-header";
import DashboardSidebar, { TabBar } from "./dashboard-sidebar";
import GuestBar from "./guest-bar";
import { locate, type Tab } from "./places";
import { SIDEBAR_COOKIE } from "./sidebar-cookie";

const Sidebar = memo(DashboardSidebar);
const BottomTabs = memo(TabBar);

// These pages fill the screen and scroll inside themselves.
const FULL_SCREEN = [
  "/dashboard/schedule/class-routine",
  "/dashboard/schedule/exam-schedule",
  "/dashboard/chat",
];

export default function DashboardShell({
  children,
  profile,
  can,
  guest = false,
  defaultCollapsed = false,
}: Readonly<{
  children: ReactNode;
  profile: StudentProfile | null;
  /** Which pages this student may open besides the usual ones. */
  can: Record<NonNullable<Tab["only"]>, boolean>;
  /** The guest copy: made-up people, and only some of the pages. */
  guest?: boolean;
  defaultCollapsed?: boolean;
}>) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const current = pathname + (query && "?" + query);
  // Show the chosen page as open while it loads.
  const [address, setAddress] = useOptimistic(current);
  const navigating = address !== current;
  const { place, tab, params } = locate(address);
  const guide = guideName(current);
  const fullScreen = FULL_SCREEN.includes(pathname);

  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const onNavigate = useCallback(
    (href: string) => startTransition(() => setAddress(href)),
    [setAddress],
  );
  const toggleCollapse = useCallback(() => {
    setCollapsed(!collapsed);
    document.cookie =
      SIDEBAR_COOKIE +
      (collapsed ? "=0" : "=1") +
      "; path=/dashboard; max-age=31536000; samesite=lax";
  }, [collapsed]);

  return (
    <div className="bg-page text-ink flex h-dvh">
      <a
        href="#main"
        className="focus:bg-sheet focus:text-action sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:p-3"
      >
        Skip to content
      </a>
      <Sidebar
        current={place?.label}
        onNavigate={onNavigate}
        profile={profile}
        guest={guest}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />
      <TopBarProvider>
        <div className="flex min-w-0 flex-1 flex-col">
          {guest && <GuestBar />}
          <DashboardHeader
            place={place}
            tab={tab}
            params={params}
            can={can}
            guest={guest}
            profile={profile}
            navigating={navigating}
            onNavigate={onNavigate}
          />
          {navigating && (
            <div className="min-h-0 flex-1 overflow-hidden px-4.5 py-6 lg:px-7.5">
              <DashboardLoading address={address} />
            </div>
          )}
          {/* `relative` contains absolutely positioned descendants, such as
            Radix's hidden form selects, so they can't scroll the page. */}
          <main
            id="main"
            tabIndex={-1}
            hidden={navigating}
            className={cn(
              "relative min-h-0 min-w-0 flex-1 outline-none",
              fullScreen
                ? "overflow-hidden"
                : "overflow-x-clip overflow-y-auto px-4.5 py-6 lg:px-7.5",
            )}
          >
            {fullScreen && (
              <h1 className="sr-only">{tab?.label ?? place?.label}</h1>
            )}
            <ToolbarProvider>{children}</ToolbarProvider>
          </main>
          <BottomTabs
            current={place?.label}
            onNavigate={onNavigate}
            guest={guest}
          />
        </div>
      </TopBarProvider>
      <PageGuide key={guide} name={guide} ready={!navigating} />
    </div>
  );
}
