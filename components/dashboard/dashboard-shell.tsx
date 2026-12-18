"use client";

import { usePathname } from "next/navigation";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import type { StudentProfile } from "@/lib/student-session";
import { useEffect, useState } from "react";
import { HeaderActionsTarget } from "./header-actions";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

export default function DashboardShell({
  children,
  profile,
  isAdmin,
  canManage,
}: Readonly<{
  children: React.ReactNode;
  profile: StudentProfile | null;
  isAdmin: boolean;
  canManage: boolean;
}>) {
  const pathname = usePathname();
  const calendar = pathname.startsWith("/dashboard/schedule/class-routine");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [actions, setActions] = useState<HTMLDivElement | null>(null);
  const sidebar = { profile, isAdmin, canManage };
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMobileSidebarOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  return (
    <HeaderActionsTarget value={actions}>
      <div className="text-foreground bg-background flex min-h-dvh items-start">
        <DashboardSidebar
          {...sidebar}
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((v) => !v)}
        />
        <Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
          <SheetContent
            side="left"
            className="h-dvh max-w-[min(20rem,90vw)] gap-0 p-0"
            aria-describedby={undefined}
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
            <DashboardSidebar
              {...sidebar}
              mobileOpen
              onMobileClose={() => setIsMobileSidebarOpen(false)}
            />
          </SheetContent>
          <div
            className={
              calendar
                ? "flex h-dvh min-w-0 flex-1 flex-col overflow-hidden"
                : "min-w-0 flex-1"
            }
          >
            <DashboardHeader actionsRef={setActions} />
            <main
              className={
                calendar
                  ? "m-0 min-h-0 min-w-0 flex-1 overflow-hidden p-0"
                  : pathname === "/dashboard/courses"
                    ? "min-w-0 p-2 sm:p-3"
                    : "min-w-0 px-4 py-5 md:px-6 lg:px-8"
              }
            >
              {children}
            </main>
          </div>
        </Sheet>
      </div>
    </HeaderActionsTarget>
  );
}
