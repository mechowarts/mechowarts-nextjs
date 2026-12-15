"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  Calendar,
  Calculator,
  ChevronRight,
  FileOutput,
  FileText,
  FlaskConical,
  Home,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Timer,
  Users,
} from "lucide-react";
import type { StudentProfile } from "@/lib/student-session";

type SidebarItem = {
  label: string;
  href: string;
  icon: typeof Home;
  subitems?: Array<{
    label: string;
    href: string;
    page: "class-routine" | "exam-schedule";
  }>;
};

const groupItems: SidebarItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  {
    label: "Schedule",
    href: "/dashboard/schedule",
    icon: Calendar,
    subitems: [
      {
        label: "Class Routine",
        href: "/dashboard/schedule/class-routine",
        page: "class-routine",
      },
      {
        label: "Exam Schedule",
        href: "/dashboard/schedule/exam-schedule",
        page: "exam-schedule",
      },
    ],
  },
  { label: "MTE Family", href: "/dashboard/family", icon: Users },
  { label: "Chat", href: "/dashboard/chat", icon: MessageSquare },
];

const resourceItems: SidebarItem[] = [
  { label: "Notes", href: "/dashboard/notes", icon: FileText },
  { label: "Theories", href: "/dashboard/theories", icon: BookOpen },
  { label: "Sessionals", href: "/dashboard/sessionals", icon: FlaskConical },
];

const toolItems: SidebarItem[] = [
  {
    label: "Grade Calculator",
    href: "/dashboard/grade-calculator",
    icon: Calculator,
  },
  {
    label: "Report Cover Generator",
    href: "/dashboard/report-cover",
    icon: FileOutput,
  },
  { label: "Pomodoro Timer", href: "/dashboard/pomodoro", icon: Timer },
];

function rememberSchedulePage(page: "class-routine" | "exam-schedule") {
  document.cookie = `schedule_last_page=${page}; path=/; max-age=31536000; samesite=lax`;
}

function isItemActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/dashboard/schedule") {
    return (
      pathname === "/dashboard/schedule" ||
      pathname.startsWith("/dashboard/schedule/")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarLink({
  label,
  href,
  icon: Icon,
  active,
  collapsed,
  onNavigate,
}: {
  label: string;
  href: string;
  icon: typeof Home;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-foreground/75 hover:bg-accent hover:text-accent-foreground"
      } ${collapsed ? "justify-center px-2" : ""}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="flex-1 text-left">{label}</span>}
    </Link>
  );
}

function SidebarSection({
  title,
  items,
  collapsed,
  pathname,
  onNavigate,
}: {
  title?: string;
  collapsed: boolean;
  pathname: string;
  items: SidebarItem[];
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-1">
      {title && !collapsed ? (
        <p className="text-muted-foreground px-3 pt-3 pb-2 text-[10px] font-semibold tracking-[0.2em] uppercase">
          {title}
        </p>
      ) : null}

      {items.map(({ label, href, icon, subitems }) => {
        const active = isItemActive(pathname, href);
        const hasActiveChild =
          subitems?.some((sub) => pathname.startsWith(sub.href)) ?? false;
        return (
          <div key={label}>
            <SidebarLink
              label={label}
              href={href}
              icon={icon}
              active={active && !hasActiveChild}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
            {subitems && !collapsed ? (
              <div className="border-border mt-1 ml-5 space-y-0.5 border-l pl-2">
                {subitems.map((subitem) => {
                  const subActive = pathname.startsWith(subitem.href);
                  return (
                    <Link
                      key={subitem.href}
                      href={subitem.href}
                      onClick={() => {
                        rememberSchedulePage(subitem.page);
                        onNavigate?.();
                      }}
                      aria-current={subActive ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                        subActive
                          ? "bg-secondary text-secondary-foreground font-semibold"
                          : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      <span className="flex-1">{subitem.label}</span>
                      {subActive ? (
                        <ChevronRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

type DashboardSidebarProps = {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  profile: StudentProfile | null;
  isAdmin: boolean;
};

export default function DashboardSidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onMobileClose,
  profile,
  isAdmin,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const isCompact = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onMobileClose}
          className="fixed inset-0 z-30 bg-slate-950/20 md:hidden"
        />
      ) : null}

      <aside
        className={[
          "border-border bg-card h-screen overflow-hidden border-r transition-all duration-200 md:flex md:flex-col",
          mobileOpen
            ? "fixed inset-y-0 left-0 z-40 flex w-[260px]"
            : "hidden md:flex",
          isCompact ? "md:w-[72px]" : "md:w-[260px]",
        ].join(" ")}
      >
        <div className="border-border flex h-14 shrink-0 items-center justify-between border-b px-3">
          {!isCompact || mobileOpen ? (
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-md">
                <Bot
                  className="text-primary-foreground h-4 w-4"
                  aria-hidden="true"
                />
              </div>
              <span className="text-foreground truncate text-base font-bold tracking-tight">
                Mechowarts
              </span>
            </div>
          ) : (
            <div className="flex w-full items-center justify-center">
              <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-md">
                <Bot
                  className="text-primary-foreground h-4 w-4"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => {
              if (mobileOpen && onMobileClose) {
                onMobileClose();
                return;
              }
              onToggleCollapse?.();
            }}
            className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
          >
            {isCompact && !mobileOpen ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          aria-label="Dashboard navigation"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3"
        >
          <SidebarSection
            items={groupItems}
            collapsed={isCompact}
            pathname={pathname}
            onNavigate={onMobileClose}
          />

          {isAdmin ? (
            <div className="mt-4">
              <SidebarLink
                label="Administration"
                href="/dashboard/admin"
                icon={ShieldCheck}
                active={isItemActive(pathname, "/dashboard/admin")}
                collapsed={isCompact}
                onNavigate={onMobileClose}
              />
            </div>
          ) : null}

          <div className="mt-4">
            <SidebarSection
              title="Resources"
              items={resourceItems}
              collapsed={isCompact}
              pathname={pathname}
              onNavigate={onMobileClose}
            />
          </div>

          <div className="mt-4">
            <SidebarSection
              title="Tools"
              items={toolItems}
              collapsed={isCompact}
              pathname={pathname}
              onNavigate={onMobileClose}
            />
          </div>
        </nav>

        <div className="border-border shrink-0 border-t px-3 py-3">
          <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
            <UserButton
              appearance={{
                elements: {
                  userButtonAvatarBox: "h-8 w-8",
                  userButtonTrigger: "focus:outline-none",
                },
              }}
            />
            {!isCompact || mobileOpen ? (
              <div className="min-w-0 flex-1">
                <p className="text-foreground truncate text-sm font-semibold">
                  {profile?.fullName ?? "Student"}
                </p>
                <p className="text-muted-foreground truncate text-[11px]">
                  {profile?.email ?? ""}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  );
}
