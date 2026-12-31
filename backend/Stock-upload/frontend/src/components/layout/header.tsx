"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  PackageCheck,
  Plus,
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
  const userName = "Elena Vance";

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
    <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-xs lg:px-6">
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

        <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SKU, product, PO, or customer..."
            className="pl-9 pr-12 h-9 rounded-md bg-[#F8FAFC] border-[#E2E8F0] text-[13px] focus:bg-white focus:border-[#4F46E5]"
            aria-label="Search inventory products"
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#475569]">
            ⌘K
          </span>
        </form>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button size="sm" asChild className="hidden sm:inline-flex h-9 px-3">
          <Link href="/setup/products">
            <Plus className="h-4 w-4" />
            Quick Create
          </Link>
        </Button>

        <Button variant="outline" size="icon" asChild className="hidden sm:inline-flex h-9 w-9 border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]">
          <Link href="/sales/barcode-scanner" aria-label="Quick barcode scan">
            <ScanBarcode className="h-4 w-4" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Notifications"
              className="relative h-9 w-9 border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#DC2626]" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <span className="text-[11px] font-normal text-[#64748B]">
                {notifications.length} unread
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-[#64748B]">
                No notifications available.
              </div>
            ) : (
              notifications.map((notif) => (
                <DropdownMenuItem key={notif.id} asChild className="items-start py-2.5">
                  <Link href={notif.href}>
                    {notif.type === "alert" ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                    ) : (
                      <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#0F172A]">{notif.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">{notif.description}</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="icon"
          asChild
          className="hidden sm:inline-flex h-9 w-9 border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
        >
          <Link href="/reports" aria-label="Help and reports">
            <HelpCircle className="h-4 w-4" />
          </Link>
        </Button>

        <div className="hidden sm:block pl-1 ml-0.5 border-l border-[#E2E8F0]">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white p-1 pr-2.5 text-left transition-colors hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                aria-label="Account menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#4F46E5] text-xs font-semibold text-white">
                  {getInitials(userName)}
                </span>
                <span className="hidden md:block leading-tight">
                  <span className="block text-xs font-semibold text-[#0F172A]">
                    {userName}
                  </span>
                  <span className="block text-[11px] text-[#64748B]">Owner</span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>
                <p className="text-xs font-semibold text-[#0F172A]">{userName}</p>
                <p className="text-[11px] font-normal text-[#64748B]">
                  elena.vance@northstarlogistics.com
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <User className="h-4 w-4 text-[#64748B]" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4 text-[#64748B]" />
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
                className="text-[#DC2626] focus:text-[#B91C1C]"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
