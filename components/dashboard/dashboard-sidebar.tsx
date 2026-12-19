"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import RollLogout from "@/components/roll-logout";
import { cn } from "@/lib/utils";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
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
    page?: "class-routine" | "exam-schedule";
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
        label: "Calendar",
        href: "/dashboard/schedule/class-routine",
        page: "class-routine",
      },
      {
        label: "Routine",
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
  onNavigate: (href: string) => void;
}) {
  return (
    <Link
      href={href}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      onNavigate={() => onNavigate(href)}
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
  onNavigate: (href: string) => void;
}) {
  return (
    <Collapsible defaultOpen className="space-y-1">
      {title && !collapsed && (
        <CollapsibleTrigger className="group text-muted-foreground hover:text-foreground flex w-full items-center justify-between px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase">
          {title}
          <ChevronRight className="size-3 transition-transform group-data-[state=open]:rotate-90" />
        </CollapsibleTrigger>
      )}
      <CollapsibleContent
        forceMount={collapsed || undefined}
        className={collapsed ? "!block space-y-1" : "space-y-1"}
      >
        {items.map(({ label, href, icon: Icon, subitems }) => {
          const active = isItemActive(pathname, href);
          if (!subitems)
            return (
              <SidebarLink
                key={href}
                label={label}
                href={href}
                icon={Icon}
                active={active}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            );
          const links = (
            <>
              {subitems.map((subitem) => {
                const subActive = pathname.startsWith(subitem.href);
                return (
                  <Link
                    key={subitem.href}
                    href={subitem.href}
                    onNavigate={() => {
                      if (subitem.page) rememberSchedulePage(subitem.page);
                      onNavigate(subitem.href);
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
            </>
          );
          if (collapsed)
            return (
              <Popover key={href + pathname}>
                <PopoverTrigger
                  title={label}
                  aria-label={label}
                  className={cn(
                    "hover:bg-accent flex w-full justify-center rounded-lg py-2.5",
                    active && "bg-secondary text-secondary-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </PopoverTrigger>
                <PopoverContent
                  side="right"
                  align="start"
                  className="w-52 gap-1 p-2"
                >
                  {links}
                </PopoverContent>
              </Popover>
            );
          return (
            <Collapsible
              key={href}
              defaultOpen={active || href === "/dashboard/schedule"}
            >
              <CollapsibleTrigger
                className={cn(
                  "group hover:bg-accent flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  active
                    ? "text-primary data-[state=closed]:bg-secondary"
                    : "text-foreground/75",
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1 text-left">{label}</span>
                <ChevronRight className="size-3.5 transition-transform group-data-[state=open]:rotate-90" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-1 ml-5 space-y-0.5 border-l pl-2">
                {links}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </CollapsibleContent>
    </Collapsible>
  );
}

type DashboardSidebarProps = {
  pathname: string;
  onNavigate: (href: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  loading?: boolean;
  onMobileClose?: () => void;
  profile: StudentProfile | null;
  isAdmin: boolean;
  canManage: boolean;
};

export default function DashboardSidebar({
  pathname,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  loading = false,
  onMobileClose,
  profile,
  isAdmin,
  canManage,
}: DashboardSidebarProps) {
  const isCompact = collapsed && !mobileOpen;

  return (
    <aside
      className={cn(
        "bg-card flex-col overflow-hidden",
        mobileOpen
          ? "flex min-h-0 flex-1"
          : "sticky top-0 hidden h-dvh shrink-0 border-r md:flex",
        !mobileOpen && (isCompact ? "w-[72px]" : "w-[260px]"),
      )}
    >
      <div className="border-border flex h-12 shrink-0 items-center justify-between border-b px-3">
        {!isCompact ? (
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
        ) : null}

        <button
          type="button"
          aria-label={
            mobileOpen
              ? "Close menu"
              : isCompact
                ? "Expand sidebar"
                : "Collapse sidebar"
          }
          onClick={() => {
            if (mobileOpen && onMobileClose) {
              onMobileClose();
              return;
            }
            onToggleCollapse?.();
          }}
          className="text-muted-foreground hover:bg-accent hover:text-foreground flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors"
        >
          {isCompact ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading menu"
          className="space-y-2 p-3 motion-safe:animate-pulse"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-muted h-9 rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          <nav
            aria-label="Dashboard navigation"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3"
          >
            <SidebarSection
              items={groupItems}
              collapsed={isCompact}
              pathname={pathname}
              onNavigate={onNavigate}
            />

            {(canManage || isAdmin) && (
              <SidebarSection
                items={[
                  {
                    label: "Administration",
                    href: "/dashboard/admin",
                    icon: ShieldCheck,
                    subitems: [
                      ...(canManage
                        ? [
                            {
                              label: "Semester setup",
                              href: "/dashboard/admin/semesters",
                            },
                            {
                              label: "Users",
                              href: "/dashboard/admin/roll-access",
                            },
                          ]
                        : []),
                      {
                        label: "Teacher directory",
                        href: "/dashboard/admin/teachers",
                      },
                      ...(isAdmin
                        ? [
                            {
                              label: "Series & roles",
                              href: "/dashboard/admin/series",
                            },
                          ]
                        : []),
                    ],
                  },
                ]}
                collapsed={isCompact}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            )}
            <div className="mt-4">
              <SidebarSection
                title="Resources"
                items={resourceItems}
                collapsed={isCompact}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            </div>

            <div className="mt-4">
              <SidebarSection
                title="Tools"
                items={toolItems}
                collapsed={isCompact}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            </div>
          </nav>

          <div className="border-border shrink-0 border-t px-3 py-3">
            <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
              {profile?.roll ? (
                <RollLogout />
              ) : (
                <UserButton
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "h-8 w-8",
                      userButtonTrigger: "focus:outline-none",
                    },
                  }}
                />
              )}
              {!isCompact ? (
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-semibold">
                    {profile?.fullName ?? "Student"}
                  </p>
                  <p className="text-muted-foreground truncate text-[11px]">
                    {profile?.roll ?? profile?.email ?? ""}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
