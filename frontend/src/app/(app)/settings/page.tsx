"use client";

import * as React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { useToast } from "@/components/ui/toast";
import { API_BASE_URL, USE_MOCK_DATA } from "@/lib/constants";
import { operationsService } from "@/services/operations.service";

export default function SettingsPage() {
  const { toast } = useToast();
  const [name, setName] = React.useState("Meridian Supply Co.");
  const [gstin, setGstin] = React.useState("29AAACM1234F1Z2");
  const [currency, setCurrency] = React.useState("INR");
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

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
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage organization profile, tax metadata, and frontend API connection details."
        breadcrumbs={[{ label: "Operations" }, { label: "Settings" }]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization Profile</CardTitle>
            <CardDescription>Displayed on purchase orders and GST invoice previews.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSave}>
              {errorMessage ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <FormField label="Organization name" htmlFor="orgName">
                <Input
                  id="orgName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </FormField>
              <FormField label="GSTIN" htmlFor="gstin">
                <Input
                  id="gstin"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  disabled={loading}
                />
              </FormField>
              <FormField label="Default currency" htmlFor="currency">
                <Input id="currency" value={`${currency} (₹)`} disabled />
              </FormField>
              <Button type="submit" disabled={loading || saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Backend API Configuration</CardTitle>
            <CardDescription>
              Read-only reference of frontend environment settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="NEXT_PUBLIC_API_BASE_URL" htmlFor="apiBase" hint="Configured via frontend/.env.local">
              <Input id="apiBase" value={API_BASE_URL} readOnly />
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
      </div>
    </div>
  );
}
