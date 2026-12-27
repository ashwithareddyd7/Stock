"use client";

import * as React from "react";
import { Building2, Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { SAMPLE_ORGANIZATIONS, USE_MOCK_DATA } from "@/lib/constants";
import { operationsService } from "@/services/operations.service";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type OrgItem = (typeof SAMPLE_ORGANIZATIONS)[number];

export function OrgSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { toast } = useToast();
  const [organizations, setOrganizations] = React.useState<readonly OrgItem[]>([]);
  const [selectedId, setSelectedId] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);
  const [switching, setSwitching] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    async function loadOrgs() {
      setLoading(true);
      try {
        const res = await operationsService.listOrganizations();
        if (!cancelled) {
          setOrganizations(res.data);
          setSelectedId((prev) => prev || res.data[0]?.id || "");
        }
      } catch (err) {
        if (!cancelled) {
          setOrganizations([]);
          toast({
            title: "Could not load organizations",
            description:
              err instanceof Error ? err.message : "Backend API unavailable.",
            variant: "error",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadOrgs();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const selected =
    organizations.find((org) => org.id === selectedId) ?? organizations[0];

  const handleSelect = async (orgId: string) => {
    if (orgId === selectedId || switching) return;

    if (USE_MOCK_DATA) {
      setSelectedId(orgId);
      const next = organizations.find((o) => o.id === orgId);
      toast({
        title: `Switched to ${next?.name ?? "organization"} (mock mode)`,
        description:
          "Set NEXT_PUBLIC_USE_MOCK_DATA=false to call POST /api/v1/organizations/switch.",
        variant: "info",
      });
      return;
    }

    setSwitching(true);
    try {
      const res = await operationsService.switchOrganization(orgId);
      setSelectedId(res.data.activeOrganizationId);
      toast({
        title: "Organization switched",
        description: "Active workspace updated.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Organization switch failed",
        description:
          err instanceof Error
            ? err.message
            : "Server did not confirm organization change.",
        variant: "error",
      });
    } finally {
      setSwitching(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={switching}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-left transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60",
            collapsed && "justify-center px-1.5"
          )}
          aria-label="Switch organization"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1e3a5f] text-white">
            {switching || loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Building2 className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-slate-900">
                  {selected?.name ?? (loading ? "Loading..." : "No organization")}
                </span>
                <span className="block truncate text-[11px] text-slate-500">
                  {selected ? `${selected.plan} plan · ${selected.role}` : "—"}
                </span>
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>
          {USE_MOCK_DATA ? "Organizations (Mock)" : "Organizations"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {organizations.length === 0 ? (
          <div className="px-3 py-2 text-xs text-slate-500">
            {loading ? "Loading organizations..." : "No organizations available."}
          </div>
        ) : (
          organizations.map((org) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => void handleSelect(org.id)}
              className="flex items-center justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{org.name}</p>
                <p className="text-xs text-slate-500">
                  {org.plan} · {org.role}
                </p>
              </div>
              {org.id === selected?.id ? (
                <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
              ) : null}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
