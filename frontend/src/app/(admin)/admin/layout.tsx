"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ADMIN_NAV_ITEMS, APP_NAME } from "@/lib/constants";
import { NavIcon } from "@/components/layout/nav-icon";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col lg:flex-row">
      <aside className="w-full border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r flex flex-col">
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-200 px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f] text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900">{APP_NAME}</p>
            <p className="text-[11px] font-medium text-slate-500">Platform Admin</p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-2.5 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-[#1e3a5f] text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <NavIcon
                  name={item.icon}
                  className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-slate-400")}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block border-t border-slate-200 p-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 text-slate-400" />
            Back to Workspace
          </Link>
        </div>
      </aside>

      <div className="flex-1 lg:pl-64">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
          <p className="text-xs font-medium text-slate-500">
            SaaS Platform Console · Frontend Preview
          </p>
          <Link
            href="/dashboard"
            className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[#1e3a5f]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Workspace
          </Link>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
