"use client";

import { usePathname, useSearchParams } from "next/navigation";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import type { StudentProfile } from "@/lib/student-session";
import DashboardLoading from "@/app/dashboard/loading";
import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useOptimistic,
  useState,
} from "react";
import { SIDEBAR_COOKIE } from "./sidebar-cookie";
import { HeaderActionsTarget, PrimaryActionsTarget } from "./header-actions";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const DesktopSidebar = memo(DashboardSidebar);

export default function DashboardShell({
  children,
  profile,
  isAdmin,
  canManage,
  editToggle,
  defaultCollapsed = false,
}: Readonly<{
  editToggle?: React.ReactNode;
  defaultCollapsed?: boolean;
  children: React.ReactNode;
  profile: StudentProfile | null;
  isAdmin: boolean;
  canManage: boolean;
}>) {
  const currentPath = usePathname();
  const [pathname, setDestination] = useOptimistic(currentPath);
  const navigating = pathname !== currentPath;
  const params = useSearchParams();
  const course =
    !navigating &&
    (pathname === "/dashboard/theories" || pathname === "/dashboard/sessionals")
      ? params.get("course")
      : null;
  const listParams = new URLSearchParams(params.toString());
  listParams.delete("course");
  const calendar = pathname.startsWith("/dashboard/schedule/class-routine");
  const chat = pathname === "/dashboard/chat";
  const routine = pathname === "/dashboard/schedule/exam-schedule";
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Profile menu links bypass onNavigate, so also close the sheet on arrival.
  const [lastPath, setLastPath] = useState(currentPath);
  if (lastPath !== currentPath) {
    setLastPath(currentPath);
    setIsMobileSidebarOpen(false);
  }
  const [menuReady, setMenuReady] = useState(false);
  useEffect(() => {
    if (!isMobileSidebarOpen || menuReady) return;
    let timer: number | undefined;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(
        () => startTransition(() => setMenuReady(true)),
        0,
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [isMobileSidebarOpen, menuReady]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(defaultCollapsed);

  const [primary, setPrimary] = useState<HTMLDivElement | null>(null);
  const [actions, setActions] = useState<HTMLDivElement | null>(null);
  const sidebar = {
    profile,
    isAdmin,
    canManage,
    pathname,
    onNavigate: useCallback(
      (href: string) => {
        setIsMobileSidebarOpen(false);
        startTransition(() => setDestination(href));
      },
      [setDestination],
    ),
  };
  const toggleCollapse = useCallback(() => {
    const collapsed = !isSidebarCollapsed;
    setIsSidebarCollapsed(collapsed);
    document.cookie =
      SIDEBAR_COOKIE +
      (collapsed ? "=1" : "=0") +
      "; path=/dashboard; max-age=31536000; samesite=lax";
  }, [isSidebarCollapsed]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMobileSidebarOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  return (
    <PrimaryActionsTarget value={primary}>
      <HeaderActionsTarget value={actions}>
        <div className="text-foreground bg-background flex min-h-dvh items-start">
          <a
            href="#main"
            className="focus:bg-card focus:text-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:p-3"
          >
            Skip to content
          </a>
          <DesktopSidebar
            {...sidebar}
            collapsed={isSidebarCollapsed}
            onToggleCollapse={toggleCollapse}
          />
          <Sheet
            open={isMobileSidebarOpen}
            onOpenChange={setIsMobileSidebarOpen}
          >
            <SheetContent
              side="left"
              className="h-dvh max-w-[min(20rem,90vw)] gap-0 p-0 data-open:animate-none"
              aria-describedby={undefined}
              showCloseButton={false}
            >
              <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
              <DashboardSidebar
                {...sidebar}
                mobileOpen
                loading={!menuReady}
                onMobileClose={() => setIsMobileSidebarOpen(false)}
              />
            </SheetContent>
            <div
              className={"flex h-dvh min-w-0 flex-1 flex-col overflow-hidden"}
            >
              <DashboardHeader
                course={
                  course
                    ? {
                        code: course,
                        href:
                          pathname + (listParams.size ? "?" + listParams : ""),
                      }
                    : null
                }
                editToggle={editToggle}
                actionsRef={setActions}
                primaryRef={setPrimary}
                pathname={pathname}
                navigating={navigating}
              />
              {navigating && <DashboardLoading />}
              {/* `relative` contains absolutely positioned descendants, such as
                  Radix's hidden form selects, so they can't scroll the page. */}
              <main
                id="main"
                tabIndex={-1}
                hidden={navigating}
                className={
                  calendar || chat
                    ? "relative m-0 min-h-0 min-w-0 flex-1 overflow-hidden p-0"
                    : routine
                      ? "relative min-h-0 min-w-0 flex-1 overflow-auto pb-[env(safe-area-inset-bottom)]"
                      : "safe-bottom relative min-h-0 max-w-full min-w-0 flex-1 overflow-x-clip overflow-y-auto px-4 py-5 md:px-6 lg:px-8"
                }
              >
                {children}
              </main>
            </div>
          </Sheet>
        </div>
      </HeaderActionsTarget>
    </PrimaryActionsTarget>
  );
}
