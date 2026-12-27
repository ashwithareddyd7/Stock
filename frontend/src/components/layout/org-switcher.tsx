"use client";

import * as React from "react";
import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { SAMPLE_ORGANIZATIONS } from "@/lib/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function OrgSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const [selectedId, setSelectedId] = React.useState<string>(SAMPLE_ORGANIZATIONS[0].id);
  const selected =
    SAMPLE_ORGANIZATIONS.find((org) => org.id === selectedId) ?? SAMPLE_ORGANIZATIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-left transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600",
            collapsed && "justify-center px-1.5"
          )}
          aria-label="Switch organization"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1e3a5f] text-white">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-slate-900">
                  {selected.name}
                </span>
                <span className="block truncate text-[11px] text-slate-500">
                  {selected.plan} plan · {selected.role}
                </span>
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>Organizations (Demo)</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {SAMPLE_ORGANIZATIONS.map((org) => (
          <DropdownMenuItem
            key={org.id}
            onClick={() => setSelectedId(org.id)}
            className="flex items-center justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{org.name}</p>
              <p className="text-xs text-slate-500">
                {org.plan} · {org.role}
              </p>
            </div>
            {org.id === selected.id ? (
              <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
