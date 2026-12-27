"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Bell, ChevronRight, ShieldCheck } from "lucide-react";
import { ADMIN_NAV_ITEMS, APP_NAME } from "@/lib/constants";
import { NavIcon } from "@/components/layout/nav-icon";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentItem = ADMIN_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Distinct Dark Slate Super Admin Sidebar */}
      <aside className="w-full border-b border-[#1E293B] bg-[#0F172A] text-[#F8FAFC] lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r flex flex-col justify-between z-30">
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex h-[60px] items-center gap-2.5 border-b border-[#1E293B] px-4 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#4F46E5] text-white shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[15px] font-semibold leading-tight text-[#F8FAFC]">{APP_NAME}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Platform Admin
              </p>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isTickets = item.href === "/admin/tickets";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150",
                    isActive
                      ? "bg-[#4F46E5] text-white"
                      : "text-[#E2E8F0] hover:bg-[#1E293B] hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <NavIcon
                      name={item.icon}
                      className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-[#94A3B8]")}
                    />
                    <span>{item.label}</span>
                  </span>
                  {isTickets ? (
                    <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                      14
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-[#1E293B] p-4 space-y-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-md border border-[#334155] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] hover:bg-[#1E293B] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tenant App View</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-semibold text-white">
              MC
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#F8FAFC]">Marcus Chen</p>
              <p className="truncate text-xs text-[#94A3B8]">Platform Owner</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-[#E2E8F0] bg-white px-4 lg:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px]">
            <span className="text-[#64748B]">Platform Admin</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#64748B]" />
            <span className="font-medium text-[#0F172A]">{currentItem?.label ?? "Dashboard"}</span>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-sm bg-[#F0FDF4] px-2.5 py-1 text-xs font-semibold text-[#15803D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              All Systems Operational
            </span>
            <button
              type="button"
              aria-label="Admin notifications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              <Bell className="h-4 w-4" />
            </button>
            <Link
              href="/dashboard"
              className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Workspace
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
