"use client";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import type { StudentProfile } from "@/lib/student-session";
import { useState } from "react";

export default function DashboardShell({
  children,
  profile,
  isAdmin,
}: Readonly<{
  children: React.ReactNode;
  profile: StudentProfile | null;
  isAdmin: boolean;
}>) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="text-foreground dark:bg-background flex min-h-screen bg-[#f2f5f5]">
      <DashboardSidebar
        collapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
        mobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
        profile={profile}
        isAdmin={isAdmin}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          onMenuToggle={() => setIsMobileSidebarOpen((current) => !current)}
        />

        <main className="flex-1 px-4 py-5 md:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
