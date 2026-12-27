"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  LogOut,
  Menu,
  PackageCheck,
  ScanBarcode,
  Search,
  Settings,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import { authService } from "@/services/auth.service";
import { operationsService } from "@/services/operations.service";
import { getInitials } from "@/lib/utils";
import type { NotificationItem } from "@/types/operations";

export interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const userName = "Aarav Sharma";

  React.useEffect(() => {
    let cancelled = false;
    void operationsService
      .listNotifications()
      .then((res) => {
        if (!cancelled) setNotifications(res.data);
      })
      .catch(() => {
        if (!cancelled) setNotifications([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/setup/products");
      return;
    }
    router.push(`/setup/products?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs lg:px-6">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          className="lg:hidden shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <form onSubmit={handleSearchSubmit} className="relative hidden sm:block w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SKU, product, barcode..."
            className="pl-9 bg-slate-50 border-slate-200"
            aria-label="Search inventory products"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/sales/barcode-scanner">
            <ScanBarcode className="h-4 w-4" />
            Quick Scan
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            >
              <Bell className="h-4 w-4 text-slate-600" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <span className="text-[11px] font-normal text-slate-400">
                {notifications.length} unread
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-500">
                No notifications available.
              </div>
            ) : (
              notifications.map((notif) => (
                <DropdownMenuItem key={notif.id} asChild className="items-start py-2.5">
                  <Link href={notif.href}>
                    {notif.type === "alert" ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900">{notif.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{notif.description}</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1 pr-2.5 text-left transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
              aria-label="Account menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#1e3a5f] text-xs font-semibold text-white">
                {getInitials(userName)}
              </span>
              <span className="hidden md:block leading-tight">
                <span className="block text-xs font-semibold text-slate-900">
                  {userName}
                </span>
                <span className="block text-[11px] text-slate-500">Owner</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <p className="text-xs font-semibold text-slate-900">{userName}</p>
              <p className="text-[11px] font-normal text-slate-500">
                aarav@meridiansupply.in
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <User className="h-4 w-4 text-slate-400" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4 text-slate-400" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                try {
                  await authService.logout();
                  toast({
                    title: "Signed out",
                    description: "Session ended.",
                    variant: "info",
                  });
                } catch (err) {
                  toast({
                    title: "Sign out failed",
                    description:
                      err instanceof Error ? err.message : "Could not reach backend logout endpoint.",
                    variant: "error",
                  });
                } finally {
                  router.push("/login");
                }
              }}
              className="text-red-600 focus:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
