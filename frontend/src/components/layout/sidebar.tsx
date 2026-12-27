"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
import { APP_NAME, APP_NAV_SECTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { NavIcon } from "@/components/layout/nav-icon";
import { OrgSwitcher } from "@/components/layout/org-switcher";

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 border-r border-slate-200 bg-white transition-all duration-200",
        collapsed ? "lg:w-[72px]" : "lg:w-64"
      )}
      aria-label="Primary navigation"
    >
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-3">
        <Link
          href="/dashboard"
          className={cn("flex items-center gap-2.5 overflow-hidden", collapsed && "mx-auto")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo.svg" alt="" className="h-8 w-8 shrink-0" />
          {!collapsed ? (
            <span className="truncate text-sm font-bold tracking-tight text-[#0f172a]">
              {APP_NAME}
            </span>
          ) : null}
        </Link>
        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-slate-100 py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="p-3 border-b border-slate-100">
        <OrgSwitcher collapsed={collapsed} />
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {APP_NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed ? (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {section.title}
              </p>
            ) : null}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  item.href === "/inventory"
                    ? pathname === "/inventory"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                        collapsed && "justify-center px-2",
                        isActive
                          ? "bg-[#1e3a5f] text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      )}
                    >
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-white" : "text-slate-400"
                        )}
                      />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-2.5">
        <Link
          href="/admin/dashboard"
          title={collapsed ? "Platform Admin" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            collapsed && "justify-center px-2"
          )}
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />
          {!collapsed ? <span>Platform Admin</span> : null}
        </Link>
      </div>
    </aside>
  );
}
