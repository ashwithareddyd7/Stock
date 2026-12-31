"use client";

import * as React from "react";
import { AlertCircle, Bell, Building2, Loader2, Server, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { useToast } from "@/components/ui/toast";
import { API_BASE_URL, USE_MOCK_DATA } from "@/lib/constants";
import { operationsService } from "@/services/operations.service";
import { cn } from "@/lib/utils";

type SettingsTab = "organization" | "preferences" | "notifications" | "api";

const TABS: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "organization", label: "Organization", icon: Building2 },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "api", label: "API Connection", icon: Server },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("organization");
  const [name, setName] = React.useState("");
  const [gstin, setGstin] = React.useState("");
  const [currency, setCurrency] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [settingsLoaded, setSettingsLoaded] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const [prefs, setPrefs] = React.useState({
    autoReserveStock: true,
    lowStockDigest: true,
    poApprovalEmail: true,
    invoiceReminders: false,
  });

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const res = await operationsService.getOrganizationSettings();
        if (!cancelled) {
          setName(res.data.name);
          setGstin(res.data.gstin);
          setCurrency(res.data.currency);
          setSettingsLoaded(true);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Could not load organization settings."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (USE_MOCK_DATA) {
      toast({
        title: "Settings previewed (mock mode)",
        description: "Set NEXT_PUBLIC_USE_MOCK_DATA=false to call PATCH /api/v1/settings/organization.",
        variant: "info",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await operationsService.updateOrganizationSettings({ name, gstin });
      setName(res.data.name);
      setGstin(res.data.gstin);
      toast({
        title: "Settings saved",
        description: "Organization settings updated successfully.",
        variant: "success",
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to save organization settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Settings"
        description="Manage organization profile, business preferences, notifications, and API connection details."
        breadcrumbs={[{ label: "Operations" }, { label: "Settings" }]}
      />

      <div className="flex flex-wrap gap-1 border-b border-[#E2E8F0]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "border-[#4F46E5] text-[#4F46E5]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "organization" ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-[16px]">Organization Profile</CardTitle>
            <CardDescription>Displayed on purchase orders and GST invoice previews.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSave}>
              {errorMessage ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-[#DC2626] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <FormField label="Organization name" htmlFor="orgName" required>
                <Input
                  id="orgName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </FormField>
              <FormField label="GSTIN" htmlFor="gstin" required>
                <Input
                  id="gstin"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  disabled={loading}
                  className="font-mono text-xs"
                />
              </FormField>
              <FormField label="Default currency" htmlFor="currency">
                <Input id="currency" value={currency ? `${currency} (₹)` : ""} disabled />
              </FormField>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <Button type="submit" disabled={loading || saving || !settingsLoaded}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === "preferences" ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-[16px]">Business Preferences</CardTitle>
            <CardDescription>Control inventory reservation and default workflow behaviors (preview).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-start justify-between gap-4 rounded-md border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Auto-reserve stock on sales order confirmation</p>
                <p className="text-xs text-[#64748B] mt-0.5">Prevents overselling across multiple warehouses.</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.autoReserveStock}
                onChange={(e) => setPrefs((p) => ({ ...p, autoReserveStock: e.target.checked }))}
                className="mt-1 rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-[#4F46E5]"
              />
            </label>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === "notifications" ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-[16px]">Notification Preferences</CardTitle>
            <CardDescription>Choose which operational alerts you receive (preview).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: "lowStockDigest" as const, title: "Daily low-stock digest", desc: "Summary of SKUs below reorder level." },
              { key: "poApprovalEmail" as const, title: "Purchase order approvals", desc: "Notify when a new PO awaits review." },
              { key: "invoiceReminders" as const, title: "Overdue invoice reminders", desc: "Alerts for unpaid customer invoices." },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 rounded-md border border-[#E2E8F0] p-4 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">{item.title}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                  className="mt-1 rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-[#4F46E5]"
                />
              </label>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {activeTab === "api" ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-[16px]">Backend API Configuration</CardTitle>
            <CardDescription>
              Read-only reference of frontend environment settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="NEXT_PUBLIC_API_BASE_URL" htmlFor="apiBase" hint="Configured via frontend/.env.local">
              <Input id="apiBase" value={API_BASE_URL} readOnly className="font-mono text-xs" />
            </FormField>
            <FormField label="Data mode" htmlFor="mockMode">
              <Input
                id="mockMode"
                value={
                  USE_MOCK_DATA
                    ? "Mock preview mode enabled"
                    : "Connected to backend API"
                }
                readOnly
              />
            </FormField>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
