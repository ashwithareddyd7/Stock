"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, X } from "lucide-react";
import { APP_NAME, APP_NAV_SECTIONS, MOBILE_BOTTOM_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { NavIcon } from "@/components/layout/nav-icon";
import { OrgSwitcher } from "@/components/layout/org-switcher";

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <Link href="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo/logo.svg" alt="" className="h-7 w-7" />
                <span className="text-sm font-bold text-slate-900">{APP_NAME}</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-100 p-3">
              <OrgSwitcher />
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
              {APP_NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {section.title}
                  </p>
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
                            onClick={onClose}
                            className={cn(
                              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium",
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
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="border-t border-slate-200 p-3">
              <Link
                href="/admin/dashboard"
                onClick={onClose}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                Platform Admin
              </Link>
            </div>
          </aside>
        </div>
      ) : null}

      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t border-slate-200 bg-white lg:hidden"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const isActive =
            item.href === "/inventory"
              ? pathname === "/inventory"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-2 py-1 text-[11px] font-medium",
                isActive ? "text-[#1e3a5f]" : "text-slate-500"
              )}
            >
              <NavIcon
                name={item.icon}
                className={cn("h-5 w-5", isActive ? "text-[#1e3a5f]" : "text-slate-400")}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
