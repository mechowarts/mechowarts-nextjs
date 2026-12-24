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
import { ToolbarProvider } from "@/components/shared/toolbar";
import type { StudentProfile } from "@/lib/student-session";
import { cn } from "@/lib/utils";
import AccountMenu from "./account-menu";
import DashboardHeader from "./dashboard-header";
import DashboardSidebar, { TabBar } from "./dashboard-sidebar";
import { locate } from "./places";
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
  canManage,
  editing,
  toggleEditing,
  defaultCollapsed = false,
}: Readonly<{
  children: ReactNode;
  profile: StudentProfile | null;
  canManage: boolean;
  editing?: boolean;
  toggleEditing?: () => Promise<void>;
  defaultCollapsed?: boolean;
}>) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const current = pathname + (query && "?" + query);
  // Show the chosen page as open while it loads.
  const [address, setAddress] = useOptimistic(current);
  const navigating = address !== current;
  const { place, tab, params } = locate(address);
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
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          place={place}
          tab={tab}
          params={params}
          onNavigate={onNavigate}
          account={
            <AccountMenu
              profile={profile}
              canManage={canManage}
              editing={editing}
              toggleEditing={toggleEditing}
            />
          }
        />
        {navigating && (
          <div className="min-h-0 flex-1 overflow-hidden px-4.5 py-6 lg:px-7.5">
            <DashboardLoading />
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
        <BottomTabs current={place?.label} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
