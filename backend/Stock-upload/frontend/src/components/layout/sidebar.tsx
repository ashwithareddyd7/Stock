"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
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
        "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 border-r border-[#E2E8F0] bg-white transition-all duration-200",
        collapsed ? "lg:w-[72px]" : "lg:w-64"
      )}
      aria-label="Primary navigation"
    >
      <div className="flex h-[60px] items-center justify-between border-b border-[#E2E8F0] px-4">
        <Link
          href="/dashboard"
          className={cn("flex items-center gap-2.5 overflow-hidden min-w-0", collapsed && "mx-auto")}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#4F46E5] text-white">
            <Boxes className="h-4 w-4" aria-hidden="true" />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <span className="block truncate text-[15px] font-semibold leading-tight tracking-tight text-[#0F172A]">
                {APP_NAME}
              </span>
              <span className="block truncate text-[11px] font-medium text-[#64748B]">
                Meridian Supply Co.
              </span>
            </div>
          ) : null}
        </Link>
        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-[#E2E8F0] py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="p-3 border-b border-[#E2E8F0]">
        <OrgSwitcher collapsed={collapsed} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {APP_NAV_SECTIONS.map((section, idx) => (
          <div key={section.title}>
            {idx > 0 ? <div className="mb-3 border-t border-[#E2E8F0]" /> : null}
            {!collapsed ? (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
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
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                        collapsed && "justify-center px-2",
                        isActive
                          ? "bg-[#EEF2FF] text-[#3730A3]"
                          : "text-[#0F172A] hover:bg-[#F1F5F9]"
                      )}
                    >
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-[#3730A3]" : "text-[#64748B]"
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

      <div className="border-t border-[#E2E8F0] p-3">
        <Link
          href="/admin/dashboard"
          title={collapsed ? "Platform Admin" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors",
            collapsed && "justify-center px-2"
          )}
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#64748B]" />
          {!collapsed ? <span>Platform Admin</span> : null}
        </Link>
      </div>
    </aside>
  );
}
